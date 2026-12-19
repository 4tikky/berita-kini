import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { homepageFixtures } from '../dev/homepage-fixtures';
import type { NewsFeed } from '../types/news';
import { newsKeys } from './news';
import { findCachedArticle, lookupArticle } from './articleLookup';

describe('bounded article lookup foundation', () => {
  it('uses existing topic caches without any request', async () => {
    const client = new QueryClient();
    const article = homepageFixtures[0]!;
    client.setQueryData(newsKeys.feed('cnn', 'nasional'), { articles: [article] } as NewsFeed);
    const fetch = vi.spyOn(client, 'fetchQuery');
    expect(findCachedArticle(client, article.id)).toEqual(article);
    expect(await lookupArticle(client, article.id)).toEqual({ status: 'found', article });
    expect(fetch).not.toHaveBeenCalled();
    client.clear();
  });
  it('validates cold identity and makes at most one latest query on a cache miss', async () => {
    const client = new QueryClient();
    const article = homepageFixtures[0]!;
    const fetch = vi.spyOn(client, 'fetchQuery').mockResolvedValue({ articles: [] });
    expect(await lookupArticle(client, 'invalid')).toEqual({ status: 'invalid' });
    expect(fetch).not.toHaveBeenCalled();
    expect(await lookupArticle(client, article.id)).toMatchObject({
      status: 'unavailable',
      identity: { publisher: 'cnn', sourceUrl: article.sourceUrl },
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]?.[0].queryKey).toEqual(newsKeys.feed('cnn', 'terbaru'));
    fetch.mockRejectedValueOnce(new Error('Offline'));
    expect(await lookupArticle(client, article.id)).toMatchObject({ status: 'unavailable' });
    client.clear();
  });
});
