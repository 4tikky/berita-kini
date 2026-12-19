import type { NewsCategory, TopicCategory } from '../constants/categories';

export type Publisher = 'cnn' | 'cnbc';
export type ApiProvider = 'primary' | 'backup';

export interface NewsArticle {
  id: string;
  title: string;
  description: string | null;
  sourceUrl: string;
  publisher: Publisher;
  provider: ApiProvider;
  /** Feed topic; null for mixed/latest feeds, not inferred from headlines. */
  category: TopicCategory | null;
  imageUrl: string | null;
  publishedAt: string | null;
  /** Both verified APIs provide summaries only. */
  contentAvailability: 'summary-only';
}

export interface NewsFeed {
  articles: NewsArticle[];
  publisher: Publisher;
  category: NewsCategory;
  provider: ApiProvider;
  usedFallback: boolean;
}
