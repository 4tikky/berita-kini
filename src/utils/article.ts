import type { NewsArticle, Publisher } from '../types/news';

const PUBLISHER_DOMAINS: Record<Publisher, string> = {
  cnn: 'cnnindonesia.com',
  cnbc: 'cnbcindonesia.com',
};

export function httpUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function canonicalSourceUrl(value: string): string {
  const url = new URL(value);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key) || ['fbclid', 'gclid'].includes(key.toLowerCase())) {
      url.searchParams.delete(key);
    }
  }
  url.searchParams.sort();
  return url.href;
}

export function isPublisherUrl(value: string, publisher: Publisher): boolean {
  const hostname = new URL(value).hostname;
  const domain = PUBLISHER_DOMAINS[publisher];
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

/** Reversible identity, not a hash. Includes the source URL for cold article routes. */
export function articleId(publisher: Publisher, sourceUrl: string): string {
  const bytes = new TextEncoder().encode(canonicalSourceUrl(sourceUrl));
  const encoded = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
  return `${publisher}.${encoded}`;
}

export function decodeArticleId(id: string): { publisher: Publisher; sourceUrl: string } | null {
  if (id.length > 4096) return null;
  const [publisher, encoded, extra] = id.split('.');
  if ((publisher !== 'cnn' && publisher !== 'cnbc') || !encoded || extra !== undefined) return null;
  try {
    const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
    const sourceUrl = new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(binary, (char) => char.charCodeAt(0)),
    );
    if (!httpUrl(sourceUrl) || !isPublisherUrl(sourceUrl, publisher)) return null;
    if (articleId(publisher, sourceUrl) !== id) return null;
    return { publisher, sourceUrl: canonicalSourceUrl(sourceUrl) };
  } catch {
    return null;
  }
}

export function normalizeDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

export function deduplicateArticles(articles: NewsArticle[]): NewsArticle[] {
  return [...new Map(articles.map((article) => [article.id, article])).values()];
}
