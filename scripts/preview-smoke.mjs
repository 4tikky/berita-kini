import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const result = { checkedAt: new Date().toISOString(), checks: [] };
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const [route, heading] of [
    ['/', 'Berita Kini'],
    ['/category/gaya-hidup', 'Gaya Hidup'],
    ['/missing', 'Halaman tidak ditemukan'],
  ]) {
    await page.goto(`http://127.0.0.1:4173${route}`);
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    await page.reload();
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.locator('.preview-notice').count(), 0);
    assert.equal(
      await page
        .getByText('Menjelajahi Ruang Publik dan Cerita Kota Lewat Perspektif Baru', {
          exact: true,
        })
        .count(),
      0,
    );
    result.checks.push(`Production direct route, refresh, overflow and no fixtures: ${route}`);
  }
  await page.goto('http://127.0.0.1:4173/?state=ready&count=19');
  await page.getByText('Belum ada headline untuk ditampilkan.').waitFor();
  assert.equal(await page.locator('.news-card').count(), 0);
  result.checks.push(
    'Production ignores dev fixture/state query parameters and honestly shows empty data',
  );
  const denied = await page.request.get('http://127.0.0.1:5173/references/Home.png');
  assert.equal(denied.status(), 403);
  result.checks.push('Development server denies private reference access (HTTP 403)');
  result.browser = browser.version();
} finally {
  await writeFile('.local/phase-c/preview-results.json', JSON.stringify(result, null, 2) + '\n');
  await browser.close();
}
console.log(JSON.stringify(result));
