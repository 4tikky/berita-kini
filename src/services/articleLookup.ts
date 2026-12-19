import type { QueryClient } from '@tanstack/react-query';
import type { NewsFeed } from '../types/news';
import { decodeArticleId } from '../utils/article';
import { newsFeedOptions, newsKeys } from './news';

export function findCachedArticle(client: QueryClient, id: string) {
  if (!decodeArticleId(id)) return undefined;
  for (const [, feed] of client.getQueriesData<NewsFeed>({ queryKey: [...newsKeys.all, 'feed'] })) {
    const article = feed?.articles.find((article) => article.id === id);
    if (article) return article;
  }
  return undefined;
}

/** Prepared for Phase E: cached feeds first, at most one publisher-latest query on a miss. */
export async function lookupArticle(client: QueryClient, id: string) {
  const identity = decodeArticleId(id);
  if (!identity) return { status: 'invalid' } as const;
  const cached = findCachedArticle(client, id);
  if (cached) return { status: 'found', article: cached } as const;
  try {
    const feed = await client.fetchQuery(newsFeedOptions('terbaru', identity.publisher));
    const article = feed.articles.find((article) => article.id === id);
    return article
      ? ({ status: 'found', article } as const)
      : ({ status: 'unavailable', identity } as const);
  } catch {
    return { status: 'unavailable', identity } as const;
  }
}
