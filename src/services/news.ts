import { queryOptions } from '@tanstack/react-query';
import { BACKUP_CNN_PATHS, PRIMARY_CNN_PATHS } from '../constants/categories';
import type { NewsCategory } from '../constants/categories';
import type { NewsFeed, Publisher } from '../types/news';
import { adaptBackup, adaptPrimary } from './adapters';
import { ApiError, requestJson } from './http';

export const API_BASES = {
  primary: 'https://berita-indo-api-next.vercel.app',
  backup: 'https://api-berita-indonesia-iota.vercel.app',
} as const;

export const newsKeys = {
  all: ['news'] as const,
  feed: (publisher: Publisher, category: NewsCategory) =>
    ['news', 'feed', publisher, category] as const,
  article: (id: string) => ['news', 'article', id] as const,
};

export async function fetchNewsFeed(
  category: NewsCategory,
  publisher: Publisher = 'cnn',
  signal?: AbortSignal,
): Promise<NewsFeed> {
  if (publisher === 'cnbc' && category !== 'terbaru') {
    throw new ApiError('unsupported', 'Kategori CNBC ini belum diverifikasi.');
  }
  const primaryPath = publisher === 'cnn' ? PRIMARY_CNN_PATHS[category] : '/api/cnbc-news';
  try {
    const payload = await requestJson(API_BASES.primary + primaryPath, { signal });
    return {
      articles: adaptPrimary(payload, publisher, category),
      category,
      publisher,
      provider: 'primary',
      usedFallback: false,
    };
  } catch (error) {
    if (
      publisher !== 'cnn' ||
      signal?.aborted ||
      !(error instanceof ApiError) ||
      error.kind === 'aborted' ||
      (error.kind === 'http' && error.status !== undefined && error.status < 500)
    ) {
      throw error;
    }
    const payload = await requestJson(API_BASES.backup + BACKUP_CNN_PATHS[category], { signal });
    return {
      articles: adaptBackup(payload, publisher, category),
      category,
      publisher,
      provider: 'backup',
      usedFallback: true,
    };
  }
}

export function newsFeedOptions(category: NewsCategory, publisher: Publisher = 'cnn') {
  return queryOptions({
    queryKey: newsKeys.feed(publisher, category),
    queryFn: ({ signal }) => fetchNewsFeed(category, publisher, signal),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
