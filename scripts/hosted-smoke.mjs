import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = new URL(process.env.SMOKE_BASE_URL ?? 'https://berita-kini-peach.vercel.app').origin;
assert(base.startsWith('https://'), 'Hosted checks require HTTPS');
const folder = '.local/phase-h';
await mkdir(folder, { recursive: true });
const result = {
  checkedAt: new Date().toISOString(),
  base,
  mode: 'real-network',
  checks: [],
  requests: [],
  assets: [],
  privacy: [],
  pageErrors: [],
  consoleErrors: [],
  injectedConsoleErrors: [],
};
const browser = await chromium.launch({ channel: 'msedge', headless: true });
result.browser = browser.version();
// A fresh context has no Vercel account cookies or authentication bypass.
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const watch = (p, injected = false) => {
  p.on('pageerror', (e) => result.pageErrors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error')
      (injected ? result.injectedConsoleErrors : result.consoleErrors).push(m.text());
  });
  p.on('response', (r) => {
    if (/https:\/\/(berita-indo-api-next|api-berita-indonesia-iota)\.vercel\.app\//.test(r.url()))
      result.requests.push({ url: r.url(), status: r.status() });
  });
};
const page = await context.newPage();
watch(page);
const ready = async () => {
  await page.locator('.news-grid h3 a').first().waitFor({ timeout: 60000 });
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.provider-status')].every(
      (el) => el.getAttribute('data-state') === 'ready',
    ),
  );
};
const found = async (p = page) =>
  p.waitForFunction(
    () =>
      document.querySelector('.article-content')?.getAttribute('data-article-id') ===
      decodeURIComponent(location.pathname.slice('/news/'.length)),
    null,
    { timeout: 60000 },
  );
const shot = async (name) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) img.loading = 'eager';
    scrollTo(0, 0);
  });
  await page
    .waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 8000 })
    .catch(() => {});
  await page.screenshot({ path: `${folder}/${name}.png`, fullPage: true });
};
try {
  const response = await page.goto(base + '/?fixture=1&count=0&state=empty');
  assert.equal(response.status(), 200);
  await ready();
  assert.equal(await page.locator('.preview-notice').count(), 0);
  assert.equal(await page.locator('.news-grid .news-card').count(), 8);
  assert.equal(
    await page.locator('.provider-status[data-provider="cnn"][data-state="ready"]').count(),
    1,
  );
  assert.equal(
    await page.locator('.provider-status[data-provider="cnbc"][data-state="ready"]').count(),
    1,
  );
  assert(
    await page.getByText('Proyek nonkomersial untuk asesmen teknis SEAL.', { exact: true }).count(),
  );
  await shot('home-desktop');
  result.images = await page.locator('img').evaluateAll((images) =>
    images.map((i) => ({
      host: new URL(i.src).hostname,
      loaded: i.complete && i.naturalWidth > 0,
    })),
  );
  result.checks.push(
    'Public HTTPS homepage without account cookies; real CNN/CNBC feeds; development fixture parameters ignored; assessment notice present',
  );
  const title = await page.locator('.headline-copy h1').innerText();
  await page.getByRole('button', { name: 'Headline berikutnya', exact: true }).click();
  assert.notEqual(await page.locator('.headline-copy h1').innerText(), title);
  await page.getByRole('button', { name: 'Headline sebelumnya', exact: true }).click();
  assert.equal(await page.locator('.headline-copy h1').innerText(), title);
  const searchTitle = await page.locator('.news-grid h3 a').first().innerText();
  await page.getByRole('searchbox').fill(searchTitle.slice(0, 20));
  await page.waitForFunction(() => new URL(location.href).searchParams.has('q'));
  assert((await page.locator('.news-grid .news-card').count()) > 0);
  await page.getByRole('button', { name: 'Hapus pencarian', exact: true }).click();
  await page.getByRole('button', { name: 'Halaman 2', exact: true }).click();
  await page.waitForFunction(() => new URL(location.href).searchParams.get('page') === '2');
  await page.goBack();
  await page.waitForFunction(() => !new URL(location.href).searchParams.has('page'));
  await page.goForward();
  await page.waitForFunction(() => new URL(location.href).searchParams.get('page') === '2');
  await page.getByRole('button', { name: 'Halaman 1', exact: true }).click();
  result.checks.push(
    'Real headline next/previous, title search/clear, pagination and browser Back/Forward',
  );
  for (const [slug, label] of [
    ['terbaru', 'Terbaru'],
    ['nasional', 'Nasional'],
    ['internasional', 'Internasional'],
    ['ekonomi', 'Ekonomi'],
    ['olahraga', 'Olahraga'],
    ['teknologi', 'Teknologi'],
    ['hiburan', 'Hiburan'],
    ['gaya-hidup', 'Gaya Hidup'],
  ]) {
    await page.locator(`.site-nav a[href="/category/${slug}"]`).click();
    await page.getByRole('heading', { name: label, exact: true }).waitFor();
    await ready();
    assert.equal(await page.locator('.news-grid .news-card').count(), 8);
    if (slug === 'nasional') {
      await shot('category-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await shot('category-mobile');
      await page.setViewportSize({ width: 1440, height: 1000 });
    }
    result.checks.push(`Live category: ${slug}`);
  }
  await page.locator('.site-nav a[href="/category/nasional"]').click();
  await ready();
  await page.reload();
  await ready();
  await page.locator('.news-grid h3 a').first().click();
  await found();
  const detail = page.url();
  assert.equal(
    await page.locator('link[rel="canonical"]').getAttribute('href'),
    base + new URL(detail).pathname,
  );
  const source = await page.locator('.original-article-link').getAttribute('href');
  assert(/^https?:\/\/(www\.)?cnnindonesia\.com\//.test(source));
  assert((await page.locator('.related-grid h3 a').count()) > 0);
  assert.equal(await page.locator('.comment-root').count(), 0);
  await shot('detail-desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('detail-mobile');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page
    .getByRole('textbox', { name: 'Komentar Anda', exact: true })
    .fill('Uji lokal asesmen SEAL');
  await page.getByRole('button', { name: 'Kirim', exact: true }).click();
  await page.getByRole('button', { name: 'Balas', exact: true }).click();
  await page.getByRole('textbox', { name: 'Balasan Anda', exact: true }).fill('Balasan uji lokal');
  await page.getByRole('button', { name: 'Kirim balasan', exact: true }).click();
  await page.reload();
  await found();
  assert.equal(await page.locator('.original-article-link').getAttribute('href'), source);
  assert.equal(await page.locator('.comment-root').count(), 1);
  assert.equal(await page.locator('.comment-replies > li').count(), 1);
  await shot('local-comments-test');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Hapus komentar', exact: true }).click();
  assert.equal(await page.locator('.comment-root').count(), 0);
  await page.locator('.related-grid h3 a').first().click();
  await found();
  assert.notEqual(page.url(), detail);
  await page.goBack();
  await found();
  assert.equal(page.url(), detail);
  result.checks.push(
    'National direct refresh, real article/related navigation and mobile layout; local comment/reply persistence and confirmed cleanup',
  );
  const direct = await context.newPage();
  watch(direct, true);
  await direct.route('**/*', (route) =>
    route.request().resourceType() === 'image' ? route.abort() : route.continue(),
  );
  await direct.goto(detail);
  await found(direct);
  await direct.locator('.featured-article-image .image-unavailable').waitFor();
  assert.equal(await direct.locator('.original-article-link').getAttribute('href'), source);
  await direct.screenshot({ path: `${folder}/injected-image-failure.png` });
  await direct.close();
  result.checks.push(
    'Cold direct article URL on actual host; injected image abort retains article/source and honest reserved fallback (not an upstream outage)',
  );
  await page.locator('.site-header .brand').click();
  await ready();
  await page.getByRole('button', { name: 'Buka navigasi', exact: true }).click();
  await page.locator('.site-nav a[href="/category/teknologi"]').click();
  await ready();
  assert.equal(
    await page
      .getByRole('button', { name: 'Buka navigasi', exact: true })
      .getAttribute('aria-expanded'),
    'false',
  );
  await page.locator('.site-header .brand').click();
  await ready();
  await shot('home-mobile');
  const email = page.getByRole('textbox', { name: 'Berlangganan Berita Terbaru' });
  await email.fill('invalid');
  await page.getByRole('button', { name: 'Periksa email langganan' }).click();
  await page.getByText('Masukkan alamat email yang valid.', { exact: true }).waitFor();
  await email.fill('assessment@example.test');
  await page.getByRole('button', { name: 'Periksa email langganan' }).click();
  await page.locator('.newsletter-feedback').filter({ hasText: 'tidak ada langganan' }).waitFor();
  result.checks.push(
    'Mobile category disclosure closes after navigation; newsletter invalid/valid demo feedback',
  );
  const root = await context.request.get(base + '/');
  const html = await root.text();
  assert.equal(root.status(), 200);
  assert.equal(root.headers()['x-robots-tag'], 'noindex, nofollow');
  assert(html.includes('<meta name="robots" content="noindex, nofollow"'));
  for (const [path, mime] of [
    ['/favicon.svg', 'image/svg+xml'],
    ['/robots.txt', 'text/plain'],
    ['/social-card.png', 'image/png'],
    ['/social-card.svg', 'image/svg+xml'],
    ['/assets/licenses/Inter-OFL.txt', 'text/plain'],
    ['/assets/licenses/Bootstrap-Icons-MIT.txt', 'text/plain'],
    [html.match(/src="([^"]+\.js)"/)[1], 'javascript'],
    [html.match(/href="([^"]+\.css)"/)[1], 'text/css'],
    [html.match(/href="([^"]+\.woff2)"/)[1], 'font/woff2'],
  ]) {
    const r = await context.request.get(base + path);
    assert.equal(r.status(), 200);
    assert(r.headers()['content-type'].includes(mime), `${path} MIME`);
    result.assets.push({ path, status: r.status(), mime: r.headers()['content-type'] });
    if (mime === 'javascript')
      assert(
        !/ui-fixture=|ILUSTRASI UJI|Pemeriksaan antarmuka|Detail network test/.test(await r.text()),
      );
  }
  for (const path of [
    '/references/Home.png',
    '/references/Frontend%20Developer%20Technical%20Test.pdf',
    '/.local/phase-fg/asset-proposal.png',
    '/.local/phase-h/vercel-auth/auth.json',
    '/.env.local',
    '/.git/config',
    '/docs/phase-h-report.md',
    '/src/dev/homepage-fixtures.ts',
  ]) {
    const r = await context.request.get(base + path);
    const text = await r.text();
    assert(
      r.status() === 404 || (r.status() === 200 && text === html),
      `Private content exposure: ${path}`,
    );
    result.privacy.push({
      path,
      status: r.status(),
      result: r.status() === 404 ? 'not-found' : 'public SPA shell only',
    });
  }
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), base + '/');
  assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), base + '/');
  await page.goto(base + '/not-a-real-route');
  await page.getByRole('heading', { name: 'Halaman tidak ditemukan' }).waitFor();
  result.checks.push(
    'HTTPS, noindex header/meta, canonical/OG origin, favicon/robots/PNG/font/JS/CSS MIME, private paths and client 404 verified',
  );
  result.detailUrl = detail;
  assert.equal(result.pageErrors.length, 0);
  assert(result.requests.every((r) => r.status === 200));
} finally {
  await writeFile(`${folder}/hosted-results.json`, JSON.stringify(result, null, 2));
  await browser.close();
}
console.log(
  JSON.stringify({
    base,
    browser: result.browser,
    checks: result.checks,
    requests: result.requests.length,
    pageErrors: result.pageErrors,
    consoleErrors: result.consoleErrors,
    injectedConsoleErrors: result.injectedConsoleErrors,
    assets: result.assets,
    privacy: result.privacy,
  }),
);
