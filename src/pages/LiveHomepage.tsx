import { useNewsCollection } from '../hooks/useNewsCollection';
import { selectEditorial } from '../utils/feed';
import { FeedAvailability } from '../components/news/FeedAvailability';
import { HomepageView } from './HomepageView';

export function LiveHomepage() {
  const collection = useNewsCollection();
  const { headline, editorial } = selectEditorial(collection.articles);
  return (
    <HomepageView
      articles={collection.articles}
      headlineArticles={headline}
      editorialArticles={editorial}
      status={collection.status}
      availability={<FeedAvailability providers={collection.providers} />}
    />
  );
}
