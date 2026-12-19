import { describe, expect, it } from 'vitest';
import type { NewsArticle, NewsFeed, Publisher } from '../types/news';
import { articleId } from './article';
import { aggregateArticles, collectionState, selectEditorial } from './feed';

function article(index: number, publisher: Publisher = 'cnn'): NewsArticle {
  const sourceUrl = `https://www.${publisher === 'cnn' ? 'cnnindonesia' : 'cnbcindonesia'}.com/test/${index}`;
  return {
    id: articleId(publisher, sourceUrl),
    sourceUrl,
    publisher,
    title: `Test ${index}`,
    description: 'Meaningful summary for testing selection of presentation candidates.',
    imageUrl: 'https://example.org/test.jpg',
    publishedAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
    category: null,
    provider: 'primary',
    contentAvailability: 'summary-only',
  };
}
const snapshot = (articles?: NewsArticle[], isError = false, isPending = false) => ({
  data: articles ? ({ articles } as NewsFeed) : undefined,
  isPending,
  isError,
  isFetching: isPending,
});

describe('deterministic aggregate collection', () => {
  it('deduplicates canonical source links and orders dates without depending on provider arrival order', () => {
    const first = article(1);
    const duplicate = {
      ...first,
      sourceUrl: first.sourceUrl + '?utm_source=test#fragment',
      description: null,
    };
    const second = article(2, 'cnbc');
    const collections = [[first, duplicate], [second]];
    expect(aggregateArticles(collections)).toHaveLength(2);
    expect(aggregateArticles(collections).map((a) => a.id)).toEqual([second.id, first.id]);
    expect(aggregateArticles(collections)).toEqual(aggregateArticles([...collections].reverse()));
  });
  it('places missing/invalid timestamps last and breaks date ties by stable identity', () => {
    const rows = [
      article(1),
      { ...article(2), publishedAt: null },
      { ...article(3), publishedAt: 'invalid' },
      { ...article(4), publishedAt: article(1).publishedAt },
    ];
    const result = aggregateArticles([rows]);
    expect(result.slice(0, 2).map((a) => a.id)).toEqual([rows[0]!.id, rows[3]!.id].sort());
    expect(result).toEqual(aggregateArticles([[...rows].reverse()]));
    expect(result.slice(2).map((a) => a.id)).toEqual([rows[1]!.id, rows[2]!.id].sort());
  });
  it('does not mutate provider collections', () => {
    const rows = [article(1), article(2)];
    aggregateArticles([rows]);
    expect(rows.map((a) => a.title)).toEqual(['Test 1', 'Test 2']);
  });
});

describe('editorial selection without invented popularity', () => {
  it('reserves publisher diversity even when the second publisher is outside the recent candidate window', () => {
    const rows = Array.from({ length: 21 }, (_, i) => article(30 - i));
    rows.push(article(1, 'cnbc'));
    expect(selectEditorial(rows).headline.at(-1)?.publisher).toBe('cnbc');
  });
  it('prefers image/summary completeness within recent candidates and includes publisher diversity', () => {
    const rows = Array.from({ length: 25 }, (_, i) => article(25 - i));
    rows[0] = { ...rows[0]!, imageUrl: null, description: null };
    rows[10] = article(15, 'cnbc');
    const result = selectEditorial(rows);
    expect(result.headline).toHaveLength(5);
    expect(result.headline[0]?.id).toBe(rows[1]?.id);
    expect(new Set(result.headline.map((a) => a.publisher)).size).toBe(2);
    expect(result.headline.every((a) => rows.slice(0, 20).includes(a))).toBe(true);
    expect(result.editorial).toHaveLength(3);
    expect(result.editorial.some((a) => result.headline.includes(a))).toBe(false);
    expect(result).toEqual(selectEditorial(rows));
  });
  it.each([0, 1, 2, 3, 5, 6, 7])(
    'handles %i articles without duplicate items in a section',
    (count) => {
      const result = selectEditorial(Array.from({ length: count }, (_, i) => article(i)));
      expect(result.headline).toHaveLength(Math.min(5, count));
      expect(result.editorial).toHaveLength(Math.min(3, count));
      expect(new Set(result.editorial.map((a) => a.id)).size).toBe(result.editorial.length);
    },
  );
});

describe('independent availability', () => {
  it('shows successful content while the other provider loads or fails', () => {
    expect(
      collectionState([snapshot([article(1)]), snapshot(undefined, false, true)]),
    ).toMatchObject({ status: 'ready' });
    expect(
      collectionState([snapshot(undefined, true), snapshot([article(2, 'cnbc')])]).articles,
    ).toHaveLength(1);
  });
  it('distinguishes initial loading, total failure and valid emptiness', () => {
    expect(
      collectionState([snapshot(undefined, true), snapshot(undefined, false, true)]).status,
    ).toBe('loading');
    expect(collectionState([snapshot(undefined, true), snapshot(undefined, true)]).status).toBe(
      'error',
    );
    expect(collectionState([snapshot([]), snapshot(undefined, true)]).status).toBe('empty');
  });
  it('keeps cached content visible after a failed background refresh', () => {
    expect(collectionState([snapshot([article(1)], true)]).status).toBe('ready');
  });
});
