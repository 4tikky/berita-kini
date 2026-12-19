import { useQueries } from '@tanstack/react-query';
import type { NewsCategory } from '../constants/categories';
import type { Publisher } from '../types/news';
import { newsFeedOptions } from '../services/news';
import { collectionState } from '../utils/feed';

export function useNewsCollection(category: NewsCategory = 'terbaru') {
  const publishers: Publisher[] = category === 'terbaru' ? ['cnn', 'cnbc'] : ['cnn'];
  const queries = useQueries({
    queries: publishers.map((publisher) => newsFeedOptions(category, publisher)),
  });
  return {
    ...collectionState(queries),
    providers: queries.map((query, index) => ({
      publisher: publishers[index]!,
      ...query,
    })),
  };
}
