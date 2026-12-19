process.env.SMOKE_BASE_URL = 'http://127.0.0.1:4173';
await import('./live-smoke.mjs');

await import('./detail-smoke.mjs');
