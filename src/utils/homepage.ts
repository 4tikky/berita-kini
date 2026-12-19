import type { NewsArticle } from '../types/news';
import { RECOMMENDATIONS_PER_PAGE } from '../constants/categories';
import { pagination } from './pagination';

export function filterArticles(articles: readonly NewsArticle[], query: string) {
  const needle = query.trim().toLocaleLowerCase('id-ID');
  return needle
    ? articles.filter(({ title }) => title.toLocaleLowerCase('id-ID').includes(needle))
    : [...articles];
}

export function recommendationPage(articles: readonly NewsArticle[], query: string, page: number) {
  const filtered = filterArticles(articles, query);
  const bounds = pagination(filtered.length, page, RECOMMENDATIONS_PER_PAGE);
  return { ...bounds, articles: filtered.slice(bounds.start ? bounds.start - 1 : 0, bounds.end) };
}

export function carouselIndex(index: number, count: number) {
  return Math.max(0, Math.min(index, Math.max(0, count - 1)));
}

export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
