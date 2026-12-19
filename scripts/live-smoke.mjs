import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:5173';
const live = process.env.LIVE_API === '1';
const production = base.includes(':4173');
const folder = '.local/phase-d';
await mkdir(folder, { recursive: true });
const result = {
  checkedAt: new Date().toISOString(),
  mode: live ? 'real-network' : 'intercepted-deterministic',
  base,
  checks: [],
  requests: [],
  errors: [],
};
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const apiPattern = /https:\/\/(berita-indo-api-next|api-berita-indonesia-iota)\.vercel\.app\//;
const categories = [
  'terbaru',
  'nasional',
  'internasional',
  'ekonomi',
  'olahraga',
  'teknologi',
  'hiburan',
  'gaya-hidup',
];
const item = (publisher, index, category = 'terbaru') => ({
  title: `Network test ${publisher} ${category} ${index} ${index === 1 ? '<script>alert(1)</script>' : ''}`,
  link: `https://www.${publisher === 'cnn' ? 'cnnindonesia' : 'cnbcindonesia'}.com/${category}/test-${index}`,
  contentSnippet: 'Deterministic intercepted summary. Test content, never a real API result.',
  isoDate: index === 2 ? 'invalid' : new Date(Date.UTC(2026, 0, 1, index)).toISOString(),
  image:
    index === 3
      ? null
      : {
          large:
            index === 4
              ? 'https://images.example.test/broken.jpg'
              : 'https://images.example.test/photo.svg',
        },
});
const payload = (publisher, category = 'terbaru') => {
  const data = Array.from({ length: publisher === 'cnn' ? 12 : 10 }, (_, index) =>
    item(publisher, index + 1, category),
  );
  if (publisher === 'cnn') data.push({ ...data[0], link: data[0].link + '?utm_source=test' });
  return { data };
};
const cards = (page) => page.locator('.news-grid .news-card');
const ready = async (page) => {
  await cards(page).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
};
const shot = async (page, name) => {
  if (live && (await cards(page).count())) {
    await cards(page).last().scrollIntoViewIfNeeded();
    await page
      .waitForFunction(
        () => [...document.querySelectorAll('.news-card img')].every((img) => img.complete),
        null,
        { timeout: 8000 },
      )
      .catch(() => {});
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  return page.screenshot({
    path: `${folder}/${production ? 'production-' : ''}${name}.png`,
    fullPage: true,
  });
};
let scenario = 'success',
  release,
  gate;
const requests = [];
if (!live) {
  await context.route('https://images.example.test/**', (route) =>
    route.request().url().includes('broken')
      ? route.abort()
      : route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e3f2ff"/></svg>',
        }),
  );
  await context.route(apiPattern, async (route) => {
    const url = route.request().url();
    requests.push(url);
    if (scenario === 'loading' || (scenario === 'pending' && url.includes('cnn-news'))) await gate;
    if (scenario === 'cancel' && url.endsWith('/nasional')) await gate;
    if (scenario === 'failure' || (scenario === 'partial' && !url.includes('cnbc-news')))
      return route.fulfill({ status: 503, json: {} });
    if (scenario === 'partial-cnbc' && url.includes('cnbc-news'))
      return route.fulfill({ status: 503, json: {} });
    if (scenario === 'rate-limit') return route.fulfill({ status: 429, json: {} });
    if (scenario === 'fallback' && url.includes('cnn-news'))
      return route.fulfill({ status: 503, json: {} });
    if (url.includes('api-berita-indonesia-iota')) {
      const data = payload('cnn').data.map((row) => ({
        title: row.title,
        link: row.link,
        description: row.contentSnippet,
        pubDate: row.isoDate,
        thumbnail: row.image?.large,
      }));
      return route.fulfill({ json: { success: true, data: { posts: data } } });
    }
    const publisher = url.includes('cnbc-news') ? 'cnbc' : 'cnn';
    const category =
      categories.find((cat) => cat !== 'terbaru' && url.endsWith('/' + cat)) ?? 'terbaru';
    return route.fulfill({
      json: scenario === 'empty' ? { data: [] } : payload(publisher, category),
    });
  });
}
try {
  const page = await context.newPage();
  page.on('pageerror', (error) => result.errors.push(error.message));
  page.on('requestfailed', (request) => {
    if (apiPattern.test(request.url()))
      result.requests.push({ url: request.url(), failure: request.failure()?.errorText });
  });
  if (live) {
    page.on('response', (response) => {
      if (apiPattern.test(response.url()))
        result.requests.push({ url: response.url(), status: response.status() });
    });
    await page.goto(base);
    await ready(page);
    await page
      .locator('.provider-status[data-provider="cnn"][data-state="ready"]')
      .waitFor({ state: 'attached' });
    await page
      .locator('.provider-status[data-provider="cnbc"][data-state="ready"]')
      .waitFor({ state: 'attached' });
    result.checks.push({
      check: 'Live homepage, both providers',
      count: await page.locator('.pagination p').innerText(),
    });
    assert.equal(await cards(page).count(), 8);
    await shot(page, 'homepage-live-1440');
    result.imageSamples = await page
      .locator('.headline-image-link img, .news-card img')
      .evaluateAll((images) =>
        images.map((img) => ({
          loaded: img.complete && img.naturalWidth > 0,
          host: new URL(img.src).hostname,
        })),
      );
    const title = await cards(page).first().locator('h3').innerText();
    await page.getByRole('searchbox').fill(title.slice(0, 20));
    await shot(page, 'search-live');
    assert((await cards(page).count()) > 0);
    await page.getByRole('button', { name: 'Hapus pencarian', exact: true }).click();
    await page.getByRole('button', { name: 'Halaman 2', exact: true }).click();
    await shot(page, 'pagination-live');
    await page.getByRole('button', { name: 'Halaman 1', exact: true }).click();
    for (const width of [1920, 1440, 1280, 1024, 768, 390, 360]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `Live overflow ${width}`,
      );
      if (width === 390) await shot(page, 'homepage-live-390');
    }
    result.checks.push('Live homepage seven widths: no horizontal overflow');
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const category of categories) {
      const link = page.locator(`.site-nav a[href="/category/${category}"]`);
      const label = await link.innerText();
      await link.click();
      await page.getByRole('heading', { name: label, exact: true }).waitFor();
      await ready(page);
      await page
        .locator('.provider-status[data-state="ready"]')
        .last()
        .waitFor({ state: 'attached' });
      assert.equal(await cards(page).count(), 8);
      result.checks.push({ category, results: await page.locator('.pagination p').innerText() });
      if (category === 'nasional') {
        await shot(page, 'category-live-1440');
        await page.setViewportSize({ width: 390, height: 844 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await shot(page, 'category-live-390');
        await page.setViewportSize({ width: 1440, height: 1000 });
      }
    }
    const backup = await page.evaluate(async () => {
      const response = await fetch('https://api-berita-indonesia-iota.vercel.app/cnn/gayaHidup', {
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json();
      return { status: response.status, count: data.data?.posts?.length ?? 0 };
    });
    result.checks.push({ check: 'Separate real backup lifestyle request', ...backup });
    assert.equal(backup.status, 200);
    assert(backup.count > 0);
  } else {
    await page.goto(base + (production ? '/?fixture=1&count=0&state=empty' : '/'));
    await ready(page);
    assert.equal(await page.locator('.preview-notice').count(), 0);
    await page.getByText('Menampilkan 1–8 dari 22 hasil', { exact: true }).waitFor();
    assert.equal(new Set(requests).size, 2);
    assert(requests.length <= (production ? 2 : 4));
    result.checks.push('Only two latest requests, canonical deduplication, no silent fixtures');
    await page.getByRole('button', { name: 'Halaman 2', exact: true }).click();
    await page.reload();
    await ready(page);
    await page.getByText('Menampilkan 9–16 dari 22 hasil', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Halaman 3', exact: true }).click();
    await page.goBack();
    await page.getByText('Menampilkan 9–16 dari 22 hasil', { exact: true }).waitFor();
    await page.goForward();
    await page.getByText('Menampilkan 17–22 dari 22 hasil', { exact: true }).waitFor();
    await page.getByRole('searchbox').fill('  CNN TERBARU 12  ');
    await page.getByText('Menampilkan 1–1 dari 1 hasil', { exact: true }).waitFor();
    assert(!new URL(page.url()).searchParams.has('page'));
    await page.reload();
    await ready(page);
    assert.equal(await cards(page).count(), 1);
    await page.getByRole('searchbox').fill('no-match');
    await page.getByText('Tidak ada berita yang cocok dengan pencarian Anda.').waitFor();
    await page.getByRole('button', { name: 'Hapus pencarian', exact: true }).click();
    result.checks.push(
      'Trimmed case-insensitive search, URL refresh, reset, page Back/Forward, no matches',
    );
    const href = await cards(page).first().locator('h3 a').getAttribute('href');
    const articleTitle = await cards(page).first().locator('h3 a').innerText();
    await cards(page).first().locator('h3 a').click();
    await page
      .locator('.article-content')
      .getByRole('heading', { name: articleTitle, exact: true, level: 1 })
      .waitFor();
    assert.equal(new URL(page.url()).pathname, href);
    await page.reload();
    await page
      .locator('.article-content')
      .getByRole('heading', { name: articleTitle, exact: true, level: 1 })
      .waitFor();
    assert(
      (
        await page.getByRole('link', { name: /Baca Artikel Lengkap/ }).getAttribute('href')
      ).startsWith('https://www.cnnindonesia.com/'),
    );
    result.checks.push(
      'Stable article links, cached record and canonical source after cold refresh',
    );
    for (const category of categories) {
      await page.goto(`${base}/category/${category}?page=999`);
      await ready(page);
      const expected = category === 'terbaru' ? 22 : 12;
      await page
        .getByText(`Menampilkan ${expected === 22 ? '17–22' : '9–12'} dari ${expected} hasil`, {
          exact: true,
        })
        .waitFor();
      if (category !== 'terbaru')
        assert((await cards(page).first().innerText()).includes(category));
      await page.reload();
      await ready(page);
    }
    result.checks.push('All eight category mappings, direct navigation, refresh and clamping');
    await page.goto(base + '/category/not-real');
    await page.getByRole('heading', { name: 'Halaman tidak ditemukan' }).waitFor();
    scenario = 'loading';
    gate = new Promise((resolve) => {
      release = resolve;
    });
    await page.goto(base);
    await page.getByRole('status', { name: 'Memuat berita', exact: true }).first().waitFor();
    await shot(page, 'loading-mocked');
    scenario = 'success';
    release();
    await ready(page);
    scenario = 'pending';
    gate = new Promise((resolve) => {
      release = resolve;
    });
    await page.reload();
    await ready(page);
    await page.getByText('CNN Indonesia: Memuat berita…', { exact: true }).waitFor();
    await page.getByText('Menampilkan 1–8 dari 10 hasil', { exact: true }).waitFor();
    scenario = 'success';
    release();
    await page.getByText('Menampilkan 1–8 dari 22 hasil', { exact: true }).waitFor();
    result.checks.push('Initial loading; concurrent CNBC usable while CNN pending');
    scenario = 'partial';
    await page.reload();
    await ready(page);
    await page.getByRole('button', { name: 'Coba lagi CNN Indonesia', exact: true }).waitFor();
    await page.getByText('Menampilkan 1–8 dari 10 hasil', { exact: true }).waitFor();
    await shot(page, 'partial-failure-mocked');
    const before = requests.filter((url) => url.includes('cnbc-news')).length;
    scenario = 'success';
    await page.getByRole('button', { name: 'Coba lagi CNN Indonesia', exact: true }).click();
    await page.getByText('Menampilkan 1–8 dari 22 hasil', { exact: true }).waitFor();
    assert.equal(requests.filter((url) => url.includes('cnbc-news')).length, before);
    result.checks.push('Partial failure and targeted retry do not re-fetch healthy CNBC');
    scenario = 'partial-cnbc';
    await page.reload();
    await ready(page);
    await page.getByRole('button', { name: 'Coba lagi CNBC Indonesia', exact: true }).waitFor();
    await page.getByText('Menampilkan 1\u20138 dari 12 hasil', { exact: true }).waitFor();
    const cnnBefore = requests.filter((url) => url.includes('cnn-news')).length;
    scenario = 'success';
    await page.getByRole('button', { name: 'Coba lagi CNBC Indonesia', exact: true }).click();
    await page.getByText('Menampilkan 1\u20138 dari 22 hasil', { exact: true }).waitFor();
    assert.equal(requests.filter((url) => url.includes('cnn-news')).length, cnnBefore);
    result.checks.push('Symmetric CNBC failure/retry preserves healthy CNN');
    scenario = 'fallback';
    await page.reload();
    await ready(page);
    await page.getByText('CNN Indonesia: Menggunakan API cadangan.', { exact: true }).waitFor();
    scenario = 'failure';
    await page.reload();
    await page.getByRole('alert').waitFor();
    assert.equal(await cards(page).count(), 0);
    await shot(page, 'complete-failure-mocked');
    scenario = 'rate-limit';
    const start = requests.length;
    await page.reload();
    await page.getByRole('alert').waitFor();
    await page.waitForTimeout(700);
    assert.equal(new Set(requests.slice(start)).size, 2);
    assert(requests.length - start <= (production ? 2 : 4));
    result.checks.push('Backup disclosed, total failure honest, 429 no fallback/automatic retries');
    scenario = 'empty';
    await page.reload();
    await page.getByText('Belum ada headline untuk ditampilkan.').waitFor();
    await page.getByText('CNN Indonesia: Belum ada berita.', { exact: true }).waitFor();
    scenario = 'cancel';
    gate = new Promise((resolve) => {
      release = resolve;
    });
    const aborted = [];
    page.on('requestfailed', (request) => {
      if (request.url().endsWith('/nasional')) aborted.push(request.failure()?.errorText);
    });
    await page.goto(base + '/category/nasional');
    await page.getByRole('status', { name: 'Memuat berita', exact: true }).first().waitFor();
    await page.locator('.site-nav a[href="/category/ekonomi"]').click();
    await ready(page);
    assert((await cards(page).first().innerText()).includes('ekonomi'));
    assert.equal(await page.getByRole('searchbox').inputValue(), '');
    assert.equal(new URL(page.url()).search, '');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
    await page.waitForTimeout(200);
    assert(aborted.length > 0, 'Old category request cancelled');
    release();
    scenario = 'success';
    result.checks.push(
      'Empty feed; rapid navigation cancels previous category, resets state, moves route focus',
    );
    await page.goto(base + '/?page=3');
    await ready(page);
    await page.locator('.news-card .image-unavailable').first().waitFor();
    await shot(page, 'missing-image-mocked');
    assert.equal(await page.locator('script').filter({ hasText: 'alert(1)' }).count(), 0);
    result.checks.push('Missing/broken images, invalid dates and safe text');
    if (production) {
      const denied = await page.request.get('http://127.0.0.1:5173/references/Home.png');
      assert.equal(denied.status(), 403);
      result.checks.push('Production ignores fixture switch; private references denied HTTP 403');
    }
  }
  assert.equal(result.errors.length, 0);
  result.browser = browser.version();
} catch (error) {
  const last = context.pages().at(-1);
  result.failure = {
    message: error.message,
    url: last?.url(),
    text: await last?.locator('main').innerText(),
  };
  await last?.screenshot({
    path: `${folder}/${live ? 'live' : production ? 'preview' : 'mocked'}-failure.png`,
    fullPage: true,
  });
  throw error;
} finally {
  if (!live) result.requestCount = requests.length;
  await writeFile(
    `${folder}/${live ? 'live' : production ? 'preview' : 'mocked'}-results.json`,
    JSON.stringify(result, null, 2) + '\n',
  );
  await browser.close();
}
console.log(JSON.stringify(result));
