import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:5173';
const production = base.includes(':4173');
const live = process.env.LIVE_API === '1';
const pass = process.env.PHASE_E_PASS ?? 'final';
const folder = '.local/phase-e';
await mkdir(folder, { recursive: true });
const result = {
  checkedAt: new Date().toISOString(),
  base,
  mode: live ? 'real-network' : 'intercepted-deterministic',
  checks: [],
  widths: [],
  requests: [],
  errors: [],
};
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const api = /https:\/\/(berita-indo-api-next|api-berita-indonesia-iota)\.vercel\.app\//;
const source = (index) => `https://www.cnnindonesia.com/nasional/detail-test-${index}`;
const id = (index) => 'cnn.' + Buffer.from(source(index)).toString('base64url');
const routeFor = (index, category = 'nasional') => `/news/${id(index)}?category=${category}`;
const title =
  'Detail network test: Pelayanan Publik dan Evaluasi Program di Berbagai Wilayah untuk Pengujian Antarmuka';
const data = () =>
  Array.from({ length: 12 }, (_, index) => ({
    title:
      index === 0 ? title : `Detail network test ${index}: Informasi Pelayanan untuk Pengujian`,
    link: source(index),
    contentSnippet:
      'Ringkasan uji jaringan untuk pemeriksaan antarmuka. <script>alert(1)</script> ditampilkan sebagai teks, bukan HTML.',
    isoDate: new Date(Date.UTC(2026, 11, 20, 0, index)).toISOString(),
    image: {
      large:
        index === 3
          ? 'https://detail-images.example.test/broken.jpg'
          : 'https://detail-images.example.test/photo.svg',
    },
  }));
let scenario = 'success',
  gate,
  release;
if (!live) {
  await context.route('https://detail-images.example.test/**', (route) =>
    route.request().url().includes('broken')
      ? route.abort()
      : route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="855" height="536"><rect width="855" height="536" fill="#bbdfff"/><circle cx="420" cy="270" r="160" fill="#93cbfc"/></svg>',
        }),
  );
  await context.route(api, async (route) => {
    const url = route.request().url();
    result.requests.push({ url, intercepted: true });
    if (scenario === 'loading' || (scenario === 'race' && url.endsWith('/teknologi'))) await gate;
    if (scenario === 'error') return route.fulfill({ status: 429, json: {} });
    const rows = data();
    if (scenario === 'missing') {
      rows[0].image = null;
      rows[0].contentSnippet = null;
      rows[0].isoDate = null;
    }
    return route.fulfill({ json: { data: scenario === 'unavailable' ? [] : rows } });
  });
}
const watch = (page) => {
  page.on('pageerror', (error) => result.errors.push(error.message));
  if (live)
    page.on('response', (response) => {
      if (api.test(response.url()))
        result.requests.push({ url: response.url(), status: response.status() });
    });
};
const found = async (page) => {
  await page.waitForFunction(
    () =>
      document.querySelector('.article-content')?.getAttribute('data-article-id') ===
      decodeURIComponent(location.pathname.slice('/news/'.length)),
  );
  await page.locator('.article-content h1').waitFor();
};
const shot = async (page, name) => {
  const last = page.locator('.related-grid img').last();
  if (await last.count()) await last.scrollIntoViewIfNeeded();
  await page
    .waitForFunction(
      () => [...document.querySelectorAll('.related-grid img')].every((img) => img.complete),
      null,
      { timeout: 8000 },
    )
    .catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await page.screenshot({
    path: `${folder}/${production ? 'production-' : ''}${name}.png`,
    fullPage: true,
  });
};
try {
  const page = await context.newPage();
  watch(page);
  if (live) {
    await page.goto(base);
    await page
      .locator('.provider-status[data-provider="cnn"][data-state="ready"]')
      .waitFor({ state: 'attached' });
    await page
      .locator('.provider-status[data-provider="cnbc"][data-state="ready"]')
      .waitFor({ state: 'attached' });
    const card = page.locator('.news-grid .news-card').first();
    const heading = await card.locator('h3 a').innerText();
    await card.locator('h3 a').click();
    await found(page);
    assert.equal(await page.locator('.article-content h1').innerText(), heading);
    const original = await page.locator('.original-article-link').getAttribute('href');
    assert(/^https?:\/\/(www\.)?(cnnindonesia|cnbcindonesia)\.com\//.test(original));
    await shot(page, 'detail-live-1440');
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await shot(page, 'detail-live-390');
    await page.reload();
    await found(page);
    assert.equal(await page.locator('.original-article-link').getAttribute('href'), original);
    assert.equal(await page.locator('.comment-root').count(), 0);
    result.checks.push({
      check: 'Live cached click and publisher-latest cold refresh',
      publisherHost: new URL(original).hostname,
      comments: 0,
    });
    await page.goto(base + '/category/nasional');
    await page.locator('.news-grid .news-card').first().waitFor();
    const topicLink = page.locator('.news-grid .news-card h3 a').first();
    assert((await topicLink.getAttribute('href')).includes('category=nasional'));
    await topicLink.click();
    await found(page);
    await page.reload();
    await found(page);
    assert.equal(
      await page.locator('.detail-breadcrumb [aria-current="page"]').innerText(),
      'Detail Berita',
    );
    await page.locator('.detail-breadcrumb a[href="/category/nasional"]').waitFor();
    result.checks.push('Live verified-topic navigation and hinted cold refresh');
  } else {
    await page.goto(base + routeFor(0));
    await found(page);
    assert.equal(await page.locator('.article-content h1').innerText(), title);
    assert.equal(await page.locator('.original-article-link').getAttribute('href'), source(0));
    assert((await page.title()).includes(title));
    assert.equal(await page.locator('.comment-root').count(), 0);
    for (const selector of ['.related-grid', '.detail-popular-list']) {
      const hrefs = await page
        .locator(selector + ' a[href^="/news/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert(hrefs.length > 0 && hrefs.every((href) => !href.includes(id(0))));
    }
    assert.equal(await page.locator('.summary-text script').count(), 0);
    assert((await page.locator('.summary-text').innerText()).includes('<script>'));
    const meaningful = result.requests.filter((request) => request.url.includes('cnn-news'));
    assert(meaningful.length <= (production ? 1 : 2));
    assert(meaningful.every((request) => request.url.endsWith('/nasional')));
    result.checks.push(
      'Cold hinted lookup is bounded; actual metadata, source, summary text, title, current exclusion and zero seeded comments',
    );
    await shot(page, `detail-structural-${pass}`);
    result.metrics = await page.evaluate(() =>
      Object.fromEntries(
        [
          '.detail-breadcrumb',
          '.detail-columns',
          '.article-content h1',
          '.featured-article-image',
          '.detail-sidebar',
          '.comment-composer textarea',
          '.related-grid',
          '.site-footer',
        ].map((selector) => {
          const box = document.querySelector(selector).getBoundingClientRect();
          return [selector, { x: box.x, y: box.y + scrollY, width: box.width, height: box.height }];
        }),
      ),
    );
    const comment = page.getByRole('textbox', { name: 'Komentar Anda', exact: true });
    await page.getByRole('button', { name: 'Kirim', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Tulis 1' }).waitFor();
    await comment.fill('x'.repeat(51));
    assert((await comment.inputValue()).length <= 50);
    const text = '<img src=x onerror=alert(1)>';
    const start = Date.now();
    await comment.fill('  ' + text + '  ');
    await page.getByRole('button', { name: 'Kirim', exact: true }).click();
    await page.getByText('1 komentar', { exact: false }).waitFor();
    assert.equal(await page.locator('.comment-text').first().innerText(), text);
    assert.equal(await page.locator('.comment-text img').count(), 0);
    const timestamp = Date.parse(
      await page.locator('.comment-byline time').first().getAttribute('datetime'),
    );
    assert(timestamp >= start && timestamp <= Date.now());
    await shot(page, 'comment-submitted-mocked');
    await page.getByRole('button', { name: 'Balas', exact: true }).click();
    assert.equal(
      await page
        .getByRole('textbox', { name: 'Balasan Anda' })
        .evaluate((el) => el === document.activeElement),
      true,
    );
    await page.getByRole('textbox', { name: 'Balasan Anda' }).fill('Cancelled reply');
    await page.getByRole('button', { name: 'Batal membalas', exact: true }).click();
    assert.equal(await page.locator('.comment-replies li').count(), 0);
    await page.getByRole('button', { name: 'Balas', exact: true }).click();
    await page.getByRole('textbox', { name: 'Balasan Anda' }).fill('Local reply test');
    await page.getByRole('button', { name: 'Kirim balasan', exact: true }).click();
    await page.getByText('Local reply test', { exact: true }).waitFor();
    await shot(page, 'comment-reply-mocked');
    await page.reload();
    await found(page);
    await page.getByText('Local reply test', { exact: true }).waitFor();
    await shot(page, 'comment-persistence-mocked');
    result.checks.push(
      '50-character validation, trim, safe text, actual timestamps, reply/cancel/focus and persistence',
    );
    await page.locator('.related-grid h3 a').first().click();
    await found(page);
    assert.equal(await page.locator('.comment-root').count(), 0);
    await page.goBack();
    await found(page);
    await page.getByText('Local reply test', { exact: true }).waitFor();
    await page.goForward();
    await found(page);
    assert.equal(await page.locator('.comment-root').count(), 0);
    await page.goBack();
    await found(page);
    result.checks.push(
      'Comments isolated by stable article ID; Back/Forward restores each article and comments',
    );
    for (let index = 0; index < 5; index++) {
      await page
        .getByRole('textbox', { name: 'Komentar Anda', exact: true })
        .fill('Pagination comment ' + index);
      await page.getByRole('button', { name: 'Kirim', exact: true }).click();
    }
    await page
      .locator('.comment-pagination')
      .getByRole('button', { name: 'Halaman 2', exact: true })
      .click();
    await page.getByText('Local reply test', { exact: true }).waitFor();
    await page.getByRole('combobox', { name: 'Item per halaman' }).selectOption('10');
    assert.equal(await page.locator('.comment-root').count(), 6);
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'Hapus balasan', exact: true }).click();
    assert.equal(await page.locator('.comment-replies li').count(), 1);
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Hapus balasan', exact: true }).click();
    assert.equal(await page.locator('.comment-replies li').count(), 0);
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Hapus komentar', exact: true }).first().click();
    assert.equal(await page.locator('.comment-root').count(), 5);
    result.checks.push(
      'Actual comment counts, five-item pages, selector, deliberate delete confirmation/cancellation and reply deletion',
    );
    for (const width of [1920, 1440, 1280, 1024, 768, 390, 360]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `Detail overflow ${width}`,
      );
      const columns = await page
        .locator('.detail-columns')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width >= 1100 ? 2 : 1);
      result.widths.push({ width, columns, overflow: false });
      await shot(page, `detail-${width}-${pass}`);
    }
    result.checks.push('Seven responsive widths with comments/reply controls and expected columns');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(
      (key) => localStorage.setItem(key, '{broken'),
      'berita-kini:comments:v1:' + id(0),
    );
    await page.goto(base + routeFor(0));
    await found(page);
    await page.getByText(/Data komentar lokal rusak/).waitFor();
    assert(await page.getByRole('button', { name: 'Kirim', exact: true }).isDisabled());
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Hapus data komentar rusak', exact: true }).click();
    assert.equal(await page.locator('.comment-root').count(), 0);
    for (const mode of ['unavailable', 'quota']) {
      const isolated = await context.newPage();
      watch(isolated);
      await isolated.addInitScript((mode) => {
        const originalGet = Storage.prototype.getItem,
          originalSet = Storage.prototype.setItem;
        Storage.prototype.getItem = function (key) {
          if (mode === 'unavailable' && key.startsWith('berita-kini:comments:'))
            throw new DOMException('Test storage denied', 'SecurityError');
          return originalGet.call(this, key);
        };
        Storage.prototype.setItem = function (key, value) {
          if (key.startsWith('berita-kini:comments:'))
            throw new DOMException('Test quota', 'QuotaExceededError');
          return originalSet.call(this, key, value);
        };
      }, mode);
      await isolated.goto(base + routeFor(0));
      await found(isolated);
      await isolated
        .getByRole('textbox', { name: 'Komentar Anda', exact: true })
        .fill('Memory only test');
      await isolated.getByRole('button', { name: 'Kirim', exact: true }).click();
      await isolated.getByText('Memory only test', { exact: true }).waitFor();
      await isolated
        .getByRole('alert')
        .filter({ hasText: /halaman ini terbuka/ })
        .waitFor();
      await isolated.reload();
      await found(isolated);
      assert.equal(await isolated.locator('.comment-root').count(), 0);
      await isolated.close();
    }
    result.checks.push(
      'Corrupt schema requires confirmed reset; denied storage/quota use disclosed memory-only mode',
    );
    scenario = 'loading';
    gate = new Promise((resolve) => {
      release = resolve;
    });
    await page.goto(base + routeFor(4));
    await page.getByRole('heading', { name: 'Memuat artikel', exact: true }).waitFor();
    assert.equal(await page.locator('.original-article-link').getAttribute('href'), source(4));
    await shot(page, 'article-loading-mocked');
    scenario = 'success';
    release();
    await found(page);
    scenario = 'unavailable';
    await page.reload();
    await page
      .getByRole('heading', { name: 'Artikel tidak tersedia di feed', exact: true })
      .waitFor();
    await shot(page, 'article-unavailable-mocked');
    assert.equal(await page.locator('.original-article-link').getAttribute('href'), source(4));
    scenario = 'success';
    await page.locator('.site-nav a[href="/category/teknologi"]').click();
    await page.locator('.news-grid h3 a').first().waitFor();
    await page.goBack();
    await found(page);
    assert((await page.locator('.article-content h1').innerText()).includes('test 4:'));
    result.checks.push(
      'A newly cached feed article overrides an earlier cached unavailable result',
    );
    scenario = 'error';
    await page.reload();
    await page.getByRole('heading', { name: 'Artikel belum dapat dimuat', exact: true }).waitFor();
    await shot(page, 'article-error-mocked');
    scenario = 'success';
    await page.getByRole('button', { name: 'Coba lagi', exact: true }).click();
    await found(page);
    await shot(page, 'article-retry-mocked');
    result.checks.push(
      'Distinct loading/expired/service-error states retain validated source; article-specific retry recovers',
    );
    scenario = 'missing';
    await page.goto(base + routeFor(0));
    await found(page);
    await page.getByText('Ringkasan tidak tersedia untuk artikel ini.', { exact: true }).waitFor();
    assert.equal(await page.locator('.article-content time').count(), 0);
    await page.locator('.featured-article-image .image-unavailable').waitFor();
    await shot(page, 'missing-image-mocked');
    scenario = 'success';
    await page.goto(base + routeFor(0));
    await found(page);
    scenario = 'race';
    gate = new Promise((resolve) => {
      release = resolve;
    });
    const navigate = async (path) =>
      page.evaluate((path) => {
        history.pushState({}, '', path);
        dispatchEvent(new PopStateEvent('popstate'));
      }, path);
    await navigate(routeFor(99, 'teknologi'));
    await page.getByRole('heading', { name: 'Memuat artikel', exact: true }).waitFor();
    assert.equal(await page.locator('.article-content').count(), 0);
    await navigate(routeFor(2));
    await found(page);
    assert((await page.locator('.article-content h1').innerText()).includes('test 2:'));
    release();
    scenario = 'success';
    await page.waitForTimeout(100);
    assert((await page.locator('.article-content h1').innerText()).includes('test 2:'));
    result.checks.push(
      'Missing summary/image/date; navigation race never displays outgoing article or stale completion',
    );
    const beforeInvalid = result.requests.length;
    await page.goto(base + '/news/invalid');
    await page.getByRole('heading', { name: 'Halaman tidak ditemukan', exact: true }).waitFor();
    assert.equal(result.requests.length, beforeInvalid);
    await page.goto(base);
    await page.locator('.headline-carousel h1').waitFor();
    assert.equal(await page.title(), 'Berita Terbaru | Berita Kini');
    result.checks.push('Invalid ID makes no request; document title restores on homepage');
  }
  assert.equal(result.errors.length, 0);
  result.browser = browser.version();
} catch (error) {
  const page = context.pages()[0];
  result.failure = {
    message: error.message,
    url: page?.url(),
    text: await page?.locator('main').innerText(),
  };
  await page?.screenshot({
    path: `${folder}/${production ? 'production-' : ''}failure.png`,
    fullPage: true,
  });
  throw error;
} finally {
  await writeFile(
    `${folder}/${live ? 'live' : production ? 'preview' : 'mocked'}-results-${pass}.json`,
    JSON.stringify(result, null, 2) + '\n',
  );
  await browser.close();
}
console.log(
  JSON.stringify({
    base,
    mode: result.mode,
    checks: result.checks,
    widths: result.widths,
    browser: result.browser,
    requests: result.requests.length,
  }),
);
