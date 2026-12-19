import type { NewsCategory } from '../constants/categories';
import type { ApiProvider, NewsArticle, Publisher } from '../types/news';
import {
  articleId,
  canonicalSourceUrl,
  deduplicateArticles,
  httpUrl,
  isPublisherUrl,
  normalizeDate,
} from '../utils/article';
import { ApiError } from './http';

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function normalizeArticle(
  raw: unknown,
  provider: ApiProvider,
  publisher: Publisher,
  category: NewsCategory,
): NewsArticle | null {
  const item = record(raw);
  if (!item) return null;
  const title = text(item.title);
  const link = httpUrl(item.link);
  if (!title || !link || !isPublisherUrl(link, publisher)) return null;
  const sourceUrl = canonicalSourceUrl(link);
  const image = record(item.image);
  return {
    id: articleId(publisher, sourceUrl),
    title,
    sourceUrl,
    publisher,
    provider,
    category: category === 'terbaru' ? null : category,
    description: text(provider === 'primary' ? item.contentSnippet : item.description),
    publishedAt: normalizeDate(provider === 'primary' ? item.isoDate : item.pubDate),
    imageUrl:
      provider === 'primary'
        ? (httpUrl(image?.large) ?? httpUrl(image?.small))
        : httpUrl(item.thumbnail),
    contentAvailability: 'summary-only',
  };
}

function normalizeItems(
  items: unknown[],
  provider: ApiProvider,
  publisher: Publisher,
  category: NewsCategory,
) {
  const articles = items
    .map((item) => normalizeArticle(item, provider, publisher, category))
    .filter((item): item is NewsArticle => item !== null);
  if (items.length > 0 && articles.length === 0) {
    throw new ApiError('schema', 'Tidak ada artikel valid dalam respons layanan.');
  }
  return deduplicateArticles(articles);
}

export function adaptPrimary(payload: unknown, publisher: Publisher, category: NewsCategory) {
  const root = record(payload);
  if (!Array.isArray(root?.data)) {
    throw new ApiError('schema', 'Struktur respons API utama tidak sesuai.');
  }
  return normalizeItems(root.data, 'primary', publisher, category);
}

export function adaptBackup(payload: unknown, publisher: Publisher, category: NewsCategory) {
  const root = record(payload);
  const data = record(root?.data);
  if (root?.success !== true || !Array.isArray(data?.posts)) {
    throw new ApiError('schema', 'Struktur respons API cadangan tidak sesuai.');
  }
  return normalizeItems(data.posts, 'backup', publisher, category);
}
