import type { NewsArticle } from '../types/news';
import { canonicalSourceUrl } from './article';
import { aggregateArticles } from './feed';

export function articleAlternatives(
  current: NewsArticle,
  collections: readonly (readonly NewsArticle[])[],
) {
  // Prefer verified topic representations before collapsing duplicate identities.
  const representations = new Map<string, NewsArticle>();
  for (const article of collections.flat()) {
    const previous = representations.get(article.id);
    if (!previous || (!previous.category && article.category))
      representations.set(article.id, article);
  }
  const available = aggregateArticles([[...representations.values()]]).filter(
    (article) =>
      article.id !== current.id &&
      canonicalSourceUrl(article.sourceUrl) !== canonicalSourceUrl(current.sourceUrl),
  );
  const priority = (article: NewsArticle) =>
    current.category && article.category === current.category
      ? 0
      : article.publisher === current.publisher
        ? 1
        : 2;
  return {
    editorial: available.slice(0, 3),
    related: [...available].sort((a, b) => priority(a) - priority(b)).slice(0, 3),
  };
}
