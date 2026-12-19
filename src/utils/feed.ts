import type { NewsArticle, NewsFeed } from '../types/news';
import { canonicalSourceUrl } from './article';

const compareText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const timestamp = (value: string | null) => {
  const parsed = value ? Date.parse(value) : NaN;
  return Number.isFinite(parsed) ? parsed : -Infinity;
};

/** Newest valid dates first; canonical identity breaks ties, including undated rows. */
export function aggregateArticles(collections: readonly (readonly NewsArticle[])[]): NewsArticle[] {
  const ordered = collections.flat().sort((a, b) => {
    const dateOrder = timestamp(b.publishedAt) - timestamp(a.publishedAt);
    return (
      (Number.isNaN(dateOrder) ? 0 : dateOrder) ||
      compareText(a.id, b.id) ||
      compareText(JSON.stringify(a), JSON.stringify(b))
    );
  });
  const seen = new Set<string>();
  return ordered.filter((article) => {
    const identity = canonicalSourceUrl(article.sourceUrl);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

export function selectEditorial(articles: readonly NewsArticle[]) {
  // Prefer complete presentation within the latest 20; preserve recency within each tier.
  const candidates = articles.slice(0, 20).map((article, index) => ({ article, index }));
  const score = (article: NewsArticle) =>
    Number(Boolean(article.imageUrl)) + Number((article.description?.trim().length ?? 0) >= 40);
  candidates.sort((a, b) => score(b.article) - score(a.article) || a.index - b.index);
  const headline = candidates.slice(0, 5).map(({ article }) => article);
  if (headline.length > 1 && new Set(headline.map((a) => a.publisher)).size === 1) {
    const alternative =
      candidates.find(({ article }) => article.publisher !== headline[0]?.publisher)?.article ??
      articles.find((article) => article.publisher !== headline[0]?.publisher);
    if (alternative) headline[headline.length - 1] = alternative;
  }
  const selected = new Set(headline.map(({ id }) => id));
  const alternatives = articles.filter(({ id }) => !selected.has(id));
  const editorial = [...alternatives, ...headline].slice(0, Math.min(3, articles.length));
  return { headline, editorial };
}

export interface FeedSnapshot {
  data: NewsFeed | undefined;
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
}

export function collectionState(snapshots: readonly FeedSnapshot[]) {
  const articles = aggregateArticles(snapshots.map(({ data }) => data?.articles ?? []));
  const hasSuccess = snapshots.some(({ data }) => data !== undefined);
  const pending = snapshots.some(({ isPending }) => isPending);
  const status = articles.length ? 'ready' : pending ? 'loading' : hasSuccess ? 'empty' : 'error';
  return { articles, status } as const;
}
