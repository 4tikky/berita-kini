import { describe, expect, it } from 'vitest';
import { articleId, canonicalSourceUrl, decodeArticleId, httpUrl, normalizeDate } from './article';
import { pagination } from './pagination';

describe('durable article identity', () => {
  const source = 'https://www.cnnindonesia.com/nasional/20261219/berita';
  it('round-trips the source URL without navigation state', () => {
    expect(decodeArticleId(articleId('cnn', source))).toEqual({
      publisher: 'cnn',
      sourceUrl: source,
    });
  });
  it('ignores tracking and fragments while preserving meaningful query parameters', () => {
    expect(articleId('cnn', `${source}?utm_source=feed#article`)).toBe(articleId('cnn', source));
    expect(canonicalSourceUrl(`${source}?page=2&gclid=tracking`)).toBe(`${source}?page=2`);
  });
  it('supports Unicode URLs', () => {
    expect(decodeArticleId(articleId('cnn', `${source}/é`))?.sourceUrl).toBe(
      new URL(`${source}/é`).href,
    );
  });
  it.each(['invalid', 'cnn.!!!', 'other.a', 'cnn.a.b'])('rejects malformed identity %s', (id) => {
    expect(decodeArticleId(id)).toBeNull();
  });
  it('rejects an unrelated domain disguised as a publisher', () => {
    expect(
      decodeArticleId(articleId('cnn', 'https://cnnindonesia.com.example.org/article')),
    ).toBeNull();
  });
  it('rejects dangerous protocols, credentials and bad dates', () => {
    expect(httpUrl('javascript:alert(1)')).toBeNull();
    expect(httpUrl('https://user:password@example.org')).toBeNull();
    expect(normalizeDate('not-a-date')).toBeNull();
    expect(normalizeDate(null)).toBeNull();
  });
  it('normalizes the verified ISO timestamp form without inventing a date', () => {
    expect(normalizeDate('2026-12-19T12:45:08.000Z')).toBe('2026-12-19T12:45:08.000Z');
  });
});

describe('eight-item pagination', () => {
  it('reports accurate final-page bounds', () => {
    expect(pagination(19, 3)).toEqual({
      page: 3,
      pageSize: 8,
      totalPages: 3,
      start: 17,
      end: 19,
      total: 19,
    });
  });
  it('handles no results and clamps stale page selection', () => {
    expect(pagination(0, 9)).toMatchObject({ page: 1, start: 0, end: 0, totalPages: 0 });
    expect(pagination(8, 99)).toMatchObject({ page: 1, start: 1, end: 8 });
  });
  it('handles invalid input without NaN output', () => {
    expect(pagination(NaN, Infinity, 0)).toMatchObject({ page: 1, total: 0, pageSize: 1 });
  });
});
