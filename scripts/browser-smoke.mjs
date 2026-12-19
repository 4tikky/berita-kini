import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:5173';
const pass = process.env.PHASE_C_PASS ?? 'final';
const folder = '.local/phase-c';
await mkdir(folder, { recursive: true });
const result = {
  checkedAt: new Date().toISOString(),
  pass,
  checks: [],
  widths: [],
  metrics: {},
  api: [],
  errors: [],
};
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => result.errors.push(error.message));
  const open = async (suffix = '/') => {
    const target = new URL(suffix, base);
    target.searchParams.set('fixture', '1');
    await page.goto(target.href);
    await page.locator('.preview-notice').waitFor();
    await page.getByRole('heading', { name: 'Rekomendasi Untuk Anda', exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  const cards = () => page.locator('.news-grid .news-card');
  await open();
  assert.equal(await cards().count(), 8);
  assert.equal(
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link').count(),
    9,
  );
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--primary-500').trim(),
    ),
    '#0099ff',
  );
  await page.getByText('Menampilkan 1–8 dari 19 hasil', { exact: true }).waitFor();
  result.checks.push(
    'Initial desktop: eight cards, accurate 19-result total, approved color and nine navigation categories',
  );
  result.metrics = await page.evaluate(() =>
    Object.fromEntries(
      [
        '.site-header',
        '.site-container.homepage',
        '.headline-slide',
        '.headline-image-link',
        '.headline-controls',
        '.popular-section',
        '.popular-grid',
        '.recommendations-toolbar',
        '.news-grid',
        '.news-card .article-image',
        '.pagination',
        '.editorial-promotion',
        '.site-footer',
      ].map((selector) => {
        const element = document.querySelector(selector);
        const box = element.getBoundingClientRect();
        return [selector, { x: box.x, y: box.y + scrollY, width: box.width, height: box.height }];
      }),
    ),
  );
  await page.screenshot({ path: `${folder}/desktop-${pass}.png`, fullPage: true });
  const initialLinks = await page.locator('.site-nav').allTextContents();
  await page.evaluate(() => window.scrollTo(0, 480));
  await page.locator('.site-header.is-scrolled').waitFor();
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.site-header')).backgroundColor ===
      'rgb(0, 153, 255)',
  );
  assert.deepEqual(await page.locator('.site-nav').allTextContents(), initialLinks);
  await page.screenshot({ path: `${folder}/scrolled-${pass}.png` });
  result.checks.push('Sticky/scrolled header changes appearance while retaining categories');
  await page.locator('.headline-carousel').focus();
  await page.keyboard.press('End');
  await page
    .getByRole('button', { name: 'Headline berikutnya', exact: true })
    .isDisabled()
    .then((value) => assert(value));
  await page.getByRole('group', { name: '5 dari 5', exact: true }).waitFor();
  await page.keyboard.press('ArrowLeft');
  await page.getByRole('group', { name: '4 dari 5', exact: true }).waitFor();
  await page.keyboard.press('Home');
  assert(await page.getByRole('button', { name: 'Headline sebelumnya', exact: true }).isDisabled());
  await page.getByRole('button', { name: 'Headline berikutnya', exact: true }).click();
  await page.getByRole('group', { name: '2 dari 5', exact: true }).waitFor();
  result.checks.push('Headline arrows, Home/End, next/previous and first/last boundaries');
  await page.getByRole('button', { name: 'Halaman 2', exact: true }).click();
  await page.getByText('Menampilkan 9–16 dari 19 hasil', { exact: true }).waitFor();
  const search = page.getByRole('searchbox', { name: 'Cari berita', exact: true });
  await search.fill('TEKNOLOGI');
  await page.getByText('Menampilkan 1–1 dari 1 hasil', { exact: true }).waitFor();
  assert.equal(await cards().count(), 1);
  await page.screenshot({ path: `${folder}/search-${pass}.png`, fullPage: true });
  await search.fill('no-such-title');
  await page.getByText('Tidak ada berita yang cocok dengan pencarian Anda.').waitFor();
  await page.screenshot({ path: `${folder}/empty-search-${pass}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Hapus pencarian', exact: true }).click();
  await page.getByText('Menampilkan 1–8 dari 19 hasil', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Halaman 3', exact: true }).click();
  await page.getByText('Menampilkan 17–19 dari 19 hasil', { exact: true }).waitFor();
  assert.equal(await cards().count(), 3);
  await page.locator('.news-card').first().locator('.image-unavailable').waitFor();
  assert.equal(await cards().nth(1).locator('time').count(), 0);
  await cards().nth(1).getByText('CNN Indonesia', { exact: true }).waitFor();
  await page.screenshot({ path: `${folder}/missing-content-${pass}.png`, fullPage: true });
  result.checks.push(
    'Case-insensitive search, clear, page reset, no matches, eight-item pages, last-page bounds, broken/missing images and missing metadata',
  );
  const articleLink = cards().last().locator('h3 a');
  const articlePath = await articleLink.getAttribute('href');
  await articleLink.click();
  assert(new URL(page.url()).pathname + new URL(page.url()).search === articlePath);
  await page.getByRole('heading', { name: 'Artikel uji antarmuka', exact: true }).waitFor();
  await page.reload();
  await page
    .getByText('Artikel uji antarmuka. Fixture ini tidak mewakili artikel atau sumber berita asli.')
    .waitFor();
  result.checks.push('Development article fixture remains explicitly labeled through cold refresh');
  for (const count of [0, 1, 2]) {
    await open(`/?count=${count}`);
    if (!count) await page.getByText('Belum ada headline untuk ditampilkan.').waitFor();
    assert.equal(
      await page.getByRole('button', { name: 'Headline berikutnya', exact: true }).count(),
      count > 1 ? 1 : 0,
    );
    if (count) await page.getByRole('group', { name: `1 dari ${count}`, exact: true }).waitFor();
  }
  result.checks.push('Zero, one and two headline slides use actual counts and no phantom controls');
  for (const state of ['loading', 'error', 'empty']) {
    await open(`/?state=${state}`);
    if (state === 'loading')
      await page.getByRole('status', { name: 'Memuat berita', exact: true }).first().waitFor();
    if (state === 'error') await page.getByRole('alert').waitFor();
    if (state === 'empty') await page.getByText('Belum ada headline untuk ditampilkan.').waitFor();
  }
  result.checks.push('Reusable loading/error/empty collection states');
  for (const width of [1920, 1440, 1280, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    await open();
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `Overflow at ${width}`,
    );
    assert(
      await page
        .locator('.homepage')
        .evaluate((element) => element.getBoundingClientRect().left >= 16),
    );
    const columns = await page
      .locator('.news-grid')
      .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    assert.equal(columns, width >= 1100 ? 4 : width >= 480 ? 2 : 1);
    await page.screenshot({ path: `${folder}/width-${width}-${pass}.png`, fullPage: true });
    result.widths.push({ width, columns, overflow: false });
  }
  result.checks.push(
    'All requested viewport widths: 1920/1440/1280/1024/768/390/360 with expected grids and no page overflow',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  await page.getByRole('button', { name: 'Buka navigasi', exact: true }).click();
  assert.equal(await page.locator('.site-nav a:visible').count(), 9);
  await page.screenshot({ path: `${folder}/mobile-menu-${pass}.png` });
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.site-nav a:visible').count(), 0);
  assert.equal(
    await page.evaluate(() => document.activeElement?.getAttribute('aria-label')),
    'Buka navigasi',
  );
  await page.getByRole('button', { name: 'Buka navigasi', exact: true }).click();
  await page
    .getByRole('navigation', { name: 'Navigasi utama' })
    .getByRole('link', { name: 'Nasional', exact: true })
    .click();
  await page.getByRole('heading', { name: 'Nasional', exact: true }).waitFor();
  assert.equal(await page.locator('.site-nav a:visible').count(), 0);
  result.checks.push(
    'Mobile disclosure: nine links, Escape returns focus, route selection closes menu',
  );
  await open();
  await page.keyboard.press('Tab');
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent.trim()),
    'Lewati ke konten',
  );
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(
    await page
      .locator('.site-header')
      .evaluate((element) => getComputedStyle(element).transitionDuration),
    '0s',
  );
  result.checks.push('Keyboard skip link and reduced-motion preference');
  const email = page.getByRole('textbox', { name: 'Berlangganan Berita Terbaru', exact: true });
  await email.fill('not-valid');
  await page.getByRole('button', { name: 'Periksa email langganan', exact: true }).click();
  await page.getByText('Masukkan alamat email yang valid.', { exact: true }).waitFor();
  assert.equal(await email.getAttribute('aria-invalid'), 'true');
  await email.fill('person@example.com');
  await page.getByRole('button', { name: 'Periksa email langganan', exact: true }).click();
  await page
    .getByText(
      'Email valid. Ini hanya demonstrasi; tidak ada langganan yang dibuat atau data yang dikirim.',
    )
    .waitFor();
  assert.equal(await page.locator('.social-list a').count(), 0);
  assert.equal(await page.locator('.footer-help a').count(), 0);
  assert.equal(await page.locator('.promotion-indicators button').count(), 0);
  result.checks.push(
    'Newsletter validates honestly; pending social/help URLs and missing promotion slides create no misleading links/controls',
  );
  if (process.env.VERIFY_API === '1') {
    for (const publisher of ['cnn', 'cnbc']) {
      const api = await page.evaluate(async (publisher) => {
        const { fetchNewsFeed } = await import('/src/services/news.ts');
        const feed = await fetchNewsFeed('terbaru', publisher);
        return {
          publisher,
          provider: feed.provider,
          articleCount: feed.articles.length,
          usedFallback: feed.usedFallback,
        };
      }, publisher);
      assert(api.articleCount > 0);
      result.api.push(api);
    }
    result.checks.push(
      'Existing CNN/CNBC service remains browser-fetchable and normalizes real API payloads',
    );
  }
  assert.equal(result.errors.length, 0);
  result.checks.push('No uncaught browser errors');
  result.browser = browser.version();
} finally {
  await writeFile(`${folder}/results-${pass}.json`, JSON.stringify(result, null, 2) + '\n');
  await browser.close();
}
console.log(
  JSON.stringify({
    checks: result.checks.length,
    widths: result.widths,
    browser: result.browser,
    api: result.api,
  }),
);
