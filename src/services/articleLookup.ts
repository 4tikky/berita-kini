import { QueryObserver, queryOptions } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import type { NewsArticle, NewsFeed, Publisher } from '../types/news';
import { isNewsCategory } from '../constants/categories';
import type { NewsCategory } from '../constants/categories';
import { decodeArticleId } from '../utils/article';
import { newsFeedOptions, newsKeys } from './news';
import { ApiError } from './http';

export function validatedCategoryHint(
  value: string | null | undefined,
  publisher: Publisher,
): NewsCategory {
  return publisher === 'cnn' && isNewsCategory(value ?? undefined)
    ? (value as NewsCategory)
    : 'terbaru';
}

export function articlePath(article: Pick<NewsArticle, 'id' | 'category'>) {
  return `/news/${article.id}${article.category ? `?category=${article.category}` : ''}`;
}

export function findCachedArticle(client: QueryClient, id: string) {
  if (!decodeArticleId(id)) return undefined;
  return client
    .getQueriesData<NewsFeed>({ queryKey: [...newsKeys.all, 'feed'] })
    .flatMap(([, feed]) => feed?.articles.filter((article) => article.id === id) ?? [])
    .sort((a, b) => Number(Boolean(b.category)) - Number(Boolean(a.category)))[0];
}

/** Observer ownership shares feed requests and aborts only when the last consumer leaves. */
function observeFeed(
  client: QueryClient,
  category: NewsCategory,
  publisher: Publisher,
  signal?: AbortSignal,
): Promise<NewsFeed> {
  if (signal?.aborted) return Promise.reject(new ApiError('aborted', 'Permintaan dibatalkan.'));
  const observer = new QueryObserver(client, newsFeedOptions(category, publisher));
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error?: unknown, data?: NewsFeed) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', abort);
      unsubscribe();
      if (error) reject(error);
      else if (data) resolve(data);
    };
    const abort = () => finish(new ApiError('aborted', 'Permintaan dibatalkan.'));
    const consume = () => {
      const result = observer.getCurrentResult();
      if (result.isFetching || result.isPending) return;
      if (result.isError) finish(result.error);
      else if (result.data) finish(undefined, result.data);
    };
    const unsubscribe = observer.subscribe(() => queueMicrotask(consume));
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) abort();
    else consume();
  });
}

/** One verified feed on a cold miss; network errors propagate separately from RSS expiry. */
export async function lookupArticle(
  client: QueryClient,
  id: string,
  hint?: string | null,
  signal?: AbortSignal,
) {
  const identity = decodeArticleId(id);
  if (!identity) return { status: 'invalid' } as const;
  if (signal?.aborted) throw new ApiError('aborted', 'Permintaan dibatalkan.');
  const cached = findCachedArticle(client, id);
  if (cached) return { status: 'found', article: cached } as const;
  const feed = await observeFeed(
    client,
    validatedCategoryHint(hint, identity.publisher),
    identity.publisher,
    signal,
  );
  const article = feed.articles.find((article) => article.id === id);
  return article
    ? ({ status: 'found', article } as const)
    : ({ status: 'unavailable', identity } as const);
}

export function articleOptions(client: QueryClient, id: string, hint?: string | null) {
  const identity = decodeArticleId(id);
  const category = identity ? validatedCategoryHint(hint, identity.publisher) : 'terbaru';
  const cached = findCachedArticle(client, id);
  return queryOptions({
    queryKey: [...newsKeys.article(id), category],
    queryFn: ({ signal }) => lookupArticle(client, id, category, signal),
    initialData: cached ? { status: 'found' as const, article: cached } : undefined,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
