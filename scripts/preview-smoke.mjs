import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const result = { checkedAt: new Date().toISOString(), checks: [], images: [] };
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const [route, heading] of [
    ['/', 'Fondasi Berita Kini'],
    ['/category/gaya-hidup', 'Gaya Hidup'],
    ['/missing', 'Halaman tidak ditemukan'],
  ]) {
    await page.goto(`http://127.0.0.1:4173${route}`);
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    await page.reload();
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    result.checks.push(`Production preview direct route/refresh/overflow: ${route}`);
  }
  const denied = await page.request.get('http://127.0.0.1:5173/references/Home.png');
  assert.equal(denied.status(), 403);
  result.checks.push('Development server denies private reference access (HTTP 403)');
  const endpoints = JSON.parse(await readFile('docs/api-results.json', 'utf8'));
  for (const provider of ['primary', 'primary-cnbc']) {
    const image = endpoints.find(
      (entry) => entry.provider === provider && entry.category === 'terbaru',
    )?.sampleImage?.large;
    assert(image);
    const loaded = await page.evaluate(async (url) => {
      return await new Promise((resolve) => {
        const image = new Image();
        const timeout = setTimeout(() => resolve(false), 10000);
        image.onload = () => {
          clearTimeout(timeout);
          resolve(image.naturalWidth > 0);
        };
        image.onerror = () => {
          clearTimeout(timeout);
          resolve(false);
        };
        image.src = url;
      });
    }, image);
    result.images.push({ provider, url: image, loaded });
  }
  result.browser = browser.version();
} finally {
  await writeFile('docs/preview-results.json', JSON.stringify(result, null, 2) + '\n');
  await browser.close();
}
console.log(JSON.stringify(result));
