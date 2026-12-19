import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:5173';
const results = { base, checkedAt: new Date().toISOString(), checks: [], cors: [], pageErrors: [] };
const browser = await chromium.launch({ channel: 'msedge', headless: true });
await mkdir('.local', { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => results.pageErrors.push(error.message));
  await page.goto(base);
  await page.getByRole('heading', { name: 'Fondasi Berita Kini', exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--primary-500').trim(),
    ),
    '#0099ff',
  );
  assert(await page.evaluate(() => document.fonts.check('16px "Inter Variable"')));
  const nav = await page.getByRole('navigation', { name: 'Navigasi utama' }).allTextContents();
  assert(nav.join(' ').includes('Gaya Hidup'));
  assert.equal(
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link').count(),
    9,
  );
  await page.getByRole('button', { name: 'Tombol utama', exact: true }).click();
  await page.getByText('Tombol dapat digunakan. Tidak ada data yang dikirim.').waitFor();
  await page.getByLabel('Komentar (contoh komponen)').fill('Uji keyboard');
  await page.getByText('12/50 · Tidak disimpan atau dikirim.').waitFor();
  await page.getByRole('button', { name: 'Halaman 3', exact: true }).click();
  await page.getByText('Menampilkan 17–19 dari 19 hasil').waitFor();
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.locator('.site-header.is-scrolled').waitFor();
  assert.deepEqual(
    await page.getByRole('navigation', { name: 'Navigasi utama' }).allTextContents(),
    nav,
  );
  await page.screenshot({ path: '.local/foundation-scrolled.png' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.site-header:not(.is-scrolled)').waitFor();
  await page.screenshot({ path: '.local/foundation-desktop.png', fullPage: true });
  results.checks.push(
    'Desktop 1440 px: tokens, Inter, nine navigation links, controls, pagination, scrolled header',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert(
    await page
      .locator('.site-container')
      .first()
      .evaluate((element) => element.getBoundingClientRect().left >= 16),
  );
  await page.screenshot({ path: '.local/foundation-mobile.png', fullPage: true });
  results.checks.push('Mobile 390 px: no horizontal page overflow');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(
    await page
      .locator('.skeleton')
      .first()
      .evaluate((element) => getComputedStyle(element).animationName),
    'none',
  );
  results.checks.push('Reduced motion disables skeleton animation');
  for (const [route, heading] of [
    ['/category/nasional', 'Nasional'],
    ['/category/unknown', 'Halaman tidak ditemukan'],
    ['/news/not-valid', 'Halaman tidak ditemukan'],
    ['/missing-route', 'Halaman tidak ditemukan'],
  ]) {
    await page.goto(base + route);
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    await page.reload();
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    results.checks.push(`Direct route and refresh: ${route}`);
  }
  await page.goto(base);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Lewati ke konten');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
  results.checks.push('Keyboard skip link focuses main content');

  const endpoints = JSON.parse(await readFile('docs/api-results.json', 'utf8'));
  let firstId;
  for (const endpoint of endpoints.filter((entry) => entry.category !== 'catalog')) {
    const result = await page.evaluate(async ({ url, provider, category }) => {
      const start = performance.now();
      try {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(15000),
          credentials: 'omit',
        });
        const payload = await response.json();
        const items = Array.isArray(payload.data) ? payload.data : (payload.data?.posts ?? []);
        let normalizedCount = null;
        let id = null;
        if (response.ok && !provider.includes('antara')) {
          const { adaptPrimary, adaptBackup } = await import('/src/services/adapters.ts');
          const adapter = provider.startsWith('primary') ? adaptPrimary : adaptBackup;
          const articles = adapter(
            payload,
            provider.includes('cnbc') ? 'cnbc' : 'cnn',
            category === 'gaya-hidup-corrected' ? 'gaya-hidup' : category,
          );
          normalizedCount = articles.length;
          id = articles[0]?.id ?? null;
        }
        return {
          url,
          status: response.status,
          readable: true,
          responseMs: Math.round(performance.now() - start),
          articleCount: items.length,
          normalizedCount,
          id,
        };
      } catch (error) {
        return {
          url,
          readable: false,
          responseMs: Math.round(performance.now() - start),
          error: String(error),
        };
      }
    }, endpoint);
    firstId ??= result.id;
    delete result.id;
    results.cors.push(result);
    console.log('Browser fetch', result.status ?? 'FAILED', result.url);
  }
  if (firstId) {
    await page.goto(`${base}/news/${firstId}`);
    await page.getByRole('heading', { name: 'Fondasi detail berita' }).waitFor();
    await page.reload();
    await page.getByRole('link', { name: /Buka artikel di sumber asli/ }).waitFor();
    results.checks.push('Real article ID resolves source after direct navigation and refresh');
  }
  assert.equal(results.pageErrors.length, 0);
  results.checks.push('No uncaught browser page errors');
  results.browser = browser.version();
} finally {
  await writeFile('docs/browser-results.json', JSON.stringify(results, null, 2) + '\n');
  await browser.close();
}
console.log(
  JSON.stringify({
    checks: results.checks.length,
    cors: results.cors.length,
    failures: results.cors.filter((entry) => !entry.readable).length,
    browser: results.browser,
  }),
);
