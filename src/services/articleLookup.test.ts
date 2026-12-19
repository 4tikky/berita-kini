import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { homepageFixtures } from '../dev/homepage-fixtures';
import type { NewsFeed } from '../types/news';
import { newsKeys } from './news';
import {
  articleOptions,
  articlePath,
  findCachedArticle,
  lookupArticle,
  validatedCategoryHint,
} from './articleLookup';
import { ApiError, requestJson } from './http';

vi.mock('./http', async (original) => ({
  ...(await original<typeof import('./http')>()),
  requestJson: vi.fn(),
}));
afterEach(() => vi.resetAllMocks());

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
    vi.mocked(requestJson).mockResolvedValueOnce({ data: [] });
    expect(await lookupArticle(client, 'invalid')).toEqual({ status: 'invalid' });
    expect(requestJson).not.toHaveBeenCalled();
    expect(await lookupArticle(client, article.id)).toMatchObject({
      status: 'unavailable',
      identity: { publisher: 'cnn', sourceUrl: article.sourceUrl },
    });
    expect(requestJson).toHaveBeenCalledTimes(1);
    expect(vi.mocked(requestJson).mock.calls[0]?.[0]).toMatch(/\/api\/cnn-news$/);
    client.clear();
    vi.mocked(requestJson).mockRejectedValueOnce(new ApiError('http', 'Unavailable', 429));
    await expect(lookupArticle(client, article.id)).rejects.toMatchObject({
      kind: 'http',
      status: 429,
    });
    client.clear();
  });
  it('prefers topic metadata over an earlier cached latest representation', () => {
    const client = new QueryClient();
    const article = homepageFixtures[0]!;
    client.setQueryData(newsKeys.feed('cnn', 'terbaru'), {
      articles: [{ ...article, category: null }],
    } as NewsFeed);
    client.setQueryData(newsKeys.feed('cnn', 'nasional'), {
      articles: [{ ...article, category: 'nasional' }],
    } as NewsFeed);
    expect(findCachedArticle(client, article.id)?.category).toBe('nasional');
    client.clear();
  });
  it('uses one validated CNN category hint on a cold route and retains stable identity', async () => {
    const client = new QueryClient();
    const article = homepageFixtures[0]!;
    vi.mocked(requestJson).mockResolvedValueOnce({
      data: [{ title: article.title, link: article.sourceUrl }],
    });
    const found = await lookupArticle(client, article.id, 'nasional');
    expect(found).toMatchObject({
      status: 'found',
      article: { id: article.id, category: 'nasional' },
    });
    expect(vi.mocked(requestJson).mock.calls[0]?.[0]).toMatch(/\/cnn-news\/nasional$/);
    expect(requestJson).toHaveBeenCalledTimes(1);
    expect(articlePath({ ...article, category: 'nasional' })).toBe(
      `/news/${article.id}?category=nasional`,
    );
    client.clear();
  });
  it('rejects unsupported/malformed hints and does not enable CNBC topic feeds', () => {
    expect(validatedCategoryHint('gaya-hidup', 'cnn')).toBe('gaya-hidup');
    for (const hint of ['gayahidup', 'not-real', '../nasional', '', null, undefined])
      expect(validatedCategoryHint(hint, 'cnn')).toBe('terbaru');
    expect(validatedCategoryHint('nasional', 'cnbc')).toBe('terbaru');
  });
  it('cancels a sole cold lookup on navigation without a fallback request', async () => {
    const client = new QueryClient();
    const controller = new AbortController();
    let feedSignal: AbortSignal | undefined;
    vi.mocked(requestJson).mockImplementation(
      (_url, options) =>
        new Promise((_resolve, reject) => {
          feedSignal = options?.signal;
          feedSignal?.addEventListener(
            'abort',
            () => reject(new ApiError('aborted', 'Cancelled')),
            { once: true },
          );
        }),
    );
    const pending = lookupArticle(client, homepageFixtures[0]!.id, 'nasional', controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ kind: 'aborted' });
    expect(feedSignal?.aborted).toBe(true);
    expect(requestJson).toHaveBeenCalledTimes(1);
    client.clear();
  });
  it('keeps a shared feed alive when only one of two article lookups cancels', async () => {
    const client = new QueryClient();
    const controller = new AbortController();
    let complete: ((value: unknown) => void) | undefined;
    let feedSignal: AbortSignal | undefined;
    vi.mocked(requestJson).mockImplementation(
      (_url, options) =>
        new Promise((resolve) => {
          complete = resolve;
          feedSignal = options?.signal;
        }),
    );
    const first = lookupArticle(client, homepageFixtures[0]!.id, null, controller.signal);
    const second = lookupArticle(client, homepageFixtures[1]!.id);
    controller.abort();
    await expect(first).rejects.toMatchObject({ kind: 'aborted' });
    expect(feedSignal?.aborted).toBe(false);
    complete?.({ data: [] });
    expect(await second).toMatchObject({ status: 'unavailable' });
    expect(requestJson).toHaveBeenCalledTimes(1);
    client.clear();
  });
  it('separates bounded article query variants while preserving the identity prefix and explicit retry', () => {
    const client = new QueryClient();
    const id = homepageFixtures[0]!.id;
    expect(articleOptions(client, id, 'nasional').queryKey.slice(0, 3)).toEqual(
      newsKeys.article(id),
    );
    expect(articleOptions(client, id, 'nasional').queryKey).not.toEqual(
      articleOptions(client, id).queryKey,
    );
    expect(articleOptions(client, id).retry).toBe(false);
    client.clear();
  });
});
