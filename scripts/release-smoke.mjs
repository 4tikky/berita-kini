import assert from 'node:assert/strict';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

// Intercepted data stays in this test process, never in the application build.
const base = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:4173';
const folder = '.local/phase-fg';
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ reducedMotion: 'reduce' });
const source = 'https://www.cnnindonesia.com/nasional/release-check-0';
const articleId = 'cnn.' + Buffer.from(source).toString('base64url');
const detail = `/news/${articleId}?category=nasional`;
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
let scenario = 'ready';
const api = /https:\/\/(berita-indo-api-next|api-berita-indonesia-iota)\.vercel\.app\//;
await context.route('https://release-images.example.test/**', (route) =>
  route.request().url().endsWith('broken')
    ? route.abort()
    : route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="855" height="536"><rect width="855" height="536" fill="#bbdfff"/><circle cx="430" cy="270" r="160" fill="#93cbfc"/></svg>',
      }),
);
await context.route(api, async (route) => {
  if (scenario === 'error') return route.fulfill({ status: 429, json: {} });
  const data =
    scenario === 'empty'
      ? []
      : Array.from({ length: 19 }, (_, i) => ({
          title: `Pemeriksaan antarmuka ${i}: Pelayanan Publik dan Evaluasi Program Berkelanjutan di Berbagai Wilayah Indonesia untuk Masyarakat`,
          link: source
            .replace(/0$/, String(i))
            .replace(
              'www.cnnindonesia.com',
              route.request().url().includes('cnbc')
                ? 'www.cnbcindonesia.com'
                : 'www.cnnindonesia.com',
            ),
          contentSnippet:
            scenario === 'missing'
              ? null
              : 'Ringkasan deterministik untuk pemeriksaan antarmuka, bukan berita produksi.',
          isoDate: scenario === 'missing' ? null : '2026-12-20T00:00:00.000Z',
          image:
            scenario === 'missing'
              ? null
              : { large: `https://release-images.example.test/${i === 3 ? 'broken' : 'photo'}` },
        }));
  return route.fulfill({ json: { data } });
});
const result = {
  checkedAt: new Date().toISOString(),
  base,
  mode: 'intercepted-deterministic',
  browser: browser.version(),
  matrix: [],
  accessibility: [],
  checks: [],
  errors: [],
};
const page = await context.newPage();
page.on('pageerror', (e) => result.errors.push(e.message));
const axePath = process.env.AXE_PATH;
if (axePath) await access(axePath);
const shot = async (name, fullPage = true) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) img.loading = 'eager';
  });
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${folder}/${name}.png`, fullPage });
};
const nearLimitEnvelope = (target) => {
  const comments = Array.from({ length: 100 }, (_, i) => ({
    id: `root-${i}`,
    text: 'Stored thread',
    createdAt: '2026-12-20T00:00:00.000Z',
    replies: [],
  }));
  const envelope = { version: 1, articleId, comments };
  let length = JSON.stringify(envelope).length;
  const replies = [];
  outer: for (let j = 0; j < 100; j++) {
    for (let i = 5; i < comments.length; i++) {
      const reply = { id: `reply-${i}-${j}`, text: 'x', createdAt: '2026-12-20T00:00:00.000Z' };
      const addition = JSON.stringify(reply).length + (comments[i].replies.length ? 1 : 0);
      if (length + addition > target - 90) break outer;
      comments[i].replies.push(reply);
      replies.push(reply);
      length += addition;
    }
  }
  for (const reply of replies) {
    const addition = Math.min(49, target - length);
    reply.text += 'x'.repeat(addition);
    length += addition;
    if (length === target) break;
  }
  const raw = JSON.stringify(envelope);
  assert.equal(raw.length, target);
  return raw;
};
try {
  const cases = [
    ['home', '/', '.news-grid h3'],
    ...categories.map((c) => [`category-${c}`, `/category/${c}`, '.news-grid h3']),
    ['detail', detail, '.article-content h1'],
    ['404', '/not-a-route', '.foundation-page h1'],
    ['missing', detail, '.article-content h1', 'missing'],
    ['unavailable', detail, '.article-resolution-state h1', 'empty'],
    ['detail-error', detail, '.article-resolution-state h1', 'error'],
    ['home-error', '/', '.feed-availability', 'error'],
    ['home-empty', '/', '.feed-availability', 'empty'],
  ];
  for (const width of [1920, 1440, 1280, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    for (const [name, path, selector, state = 'ready'] of cases) {
      scenario = state;
      await page.goto(base + path);
      await page.locator(selector).first().waitFor();
      if (name === 'unavailable')
        await page
          .getByRole('heading', { name: 'Artikel tidak tersedia di feed', exact: true })
          .waitFor();
      if (name === 'detail-error')
        await page
          .getByRole('heading', { name: 'Artikel belum dapat dimuat', exact: true })
          .waitFor();
      await page.waitForFunction(
        () => !document.querySelector('.provider-status[data-state="pending"]'),
      );
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${name} overflow ${width}`,
      );
      assert.equal(await page.locator('main').count(), 1);
      assert.equal(await page.locator('main h1').count(), 1);
      if (name === 'home')
        assert.equal(await page.locator('.feed-availability').isVisible(), false);
      result.matrix.push({ name, width, overflow: false });
      if (
        [1440, 390].includes(width) &&
        [
          'home',
          'category-nasional',
          'detail',
          'unavailable',
          'detail-error',
          'home-error',
          'missing',
          '404',
        ].includes(name)
      ) {
        await shot(`${name}-${width}`);
        if (axePath) {
          await page.addScriptTag({ path: axePath });
          const a = await page.evaluate(async () => {
            const r = await window.axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
            });
            return { violations: r.violations, passes: r.passes.length, incomplete: r.incomplete };
          });
          result.accessibility.push({ name, width, ...a });
        }
        if (name === 'home' && width === 1440) {
          await page.evaluate(() => scrollTo(0, 480));
          await page.locator('.site-header.is-scrolled').waitFor();
          await page.waitForFunction(
            () =>
              getComputedStyle(document.querySelector('.site-header')).backgroundColor ===
              'rgb(0, 153, 255)',
          );
          await shot('home-scrolled-1440', false);
          if (axePath) {
            const a = await page.evaluate(async () => {
              const r = await window.axe.run(document, {
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
              });
              return {
                violations: r.violations,
                passes: r.passes.length,
                incomplete: r.incomplete,
              };
            });
            result.accessibility.push({ name: 'home-scrolled', width, ...a });
          }
        }
      }
    }
  }
  scenario = 'ready';
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.locator('.news-grid h3').first().waitFor();
  await page.keyboard.press('Tab');
  assert((await page.evaluate(() => document.activeElement.className)).includes('skip-link'));
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  const toggle = page.getByRole('button', { name: 'Buka navigasi', exact: true });
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(
    await page.getByRole('button', { name: 'Tutup navigasi' }).getAttribute('aria-expanded'),
    'true',
  );
  await page.keyboard.press('Escape');
  assert(await toggle.evaluate((el) => el === document.activeElement));
  assert(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
  await page.locator('.editorial-promotion-link').click();
  await page.waitForURL('**/category/terbaru');
  await page.waitForFunction(() => document.activeElement?.id === 'main-content' && scrollY === 0);
  await page.reload();
  await page.locator('.news-grid h3').first().waitFor();
  const favicon = await context.request.get(base + '/favicon.svg');
  assert.equal(favicon.status(), 200);
  assert(favicon.headers()['content-type'].includes('image/svg+xml'));
  assert.equal(await page.locator('html').getAttribute('lang'), 'id');
  assert.equal(
    await page.locator('meta[property="og:title"]').getAttribute('content'),
    await page.title(),
  );
  result.checks.push(
    'Skip link, mobile keyboard menu/Escape/focus return, reduced-motion preference, approved banner link/direct refresh, favicon MIME and route OG title',
  );
  for (const memory of [false, true]) {
    const limitPage = await context.newPage();
    limitPage.on('pageerror', (e) => result.errors.push(e.message));
    const raw = nearLimitEnvelope(memory ? 499800 : 499990);
    const key = `berita-kini:comments:v1:${articleId}`;
    await limitPage.addInitScript(
      ({ key, raw, memory }) => {
        localStorage.setItem(key, raw);
        if (memory)
          Storage.prototype.setItem = () => {
            throw new DOMException('Quota', 'QuotaExceededError');
          };
      },
      { key, raw, memory },
    );
    await limitPage.goto(base + detail);
    await limitPage.locator('.article-content h1').waitFor();
    const composer = limitPage.getByRole('textbox', { name: 'Komentar Anda', exact: true });
    const submit = async () => {
      await composer.fill('x'.repeat(50));
      await limitPage.getByRole('button', { name: 'Kirim', exact: true }).click();
    };
    if (memory) {
      await submit();
      await limitPage
        .locator('.comment-storage-message')
        .filter({ hasText: 'hanya berlaku' })
        .waitFor();
      assert((await limitPage.locator('.comment-count').innerText()).startsWith('101 '));
    }
    const previousCount = await limitPage.locator('.comment-count').innerText();
    await submit();
    await limitPage
      .locator('.comment-storage-message')
      .filter({ hasText: 'Perubahan tidak disimpan' })
      .waitFor();
    assert.equal(await limitPage.locator('.comment-count').innerText(), previousCount);
    assert.equal(await composer.inputValue(), 'x'.repeat(50));
    assert.equal(await limitPage.evaluate((key) => localStorage.getItem(key), key), raw);
    await limitPage.screenshot({
      path: `${folder}/comment-limit-${memory ? 'memory' : 'persistent'}.png`,
    });
    result.checks.push(
      `Serialized-size rejection preserves comments, draft and stored data in ${memory ? 'memory' : 'persistent'} mode`,
    );
    await limitPage.close();
  }
  assert.equal(result.errors.length, 0);
} finally {
  await writeFile(`${folder}/release-results.json`, JSON.stringify(result, null, 2));
  await browser.close();
}
const violations = result.accessibility.flatMap((x) =>
  x.violations.map((v) => ({
    name: x.name,
    width: x.width,
    id: v.id,
    nodes: v.nodes.map((n) => n.target),
  })),
);
console.log(
  JSON.stringify({
    matrix: result.matrix.length,
    accessibilityScans: result.accessibility.length,
    violations,
    checks: result.checks,
    errors: result.errors,
  }),
);
assert.equal(violations.length, 0, 'Confirmed accessibility violations require review');
