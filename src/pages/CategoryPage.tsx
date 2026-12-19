import { Link, useParams } from 'react-router';
import { CATEGORIES, isNewsCategory } from '../constants/categories';
import type { NewsCategory } from '../constants/categories';
import { Container } from '../components/layout/Container';
import { Recommendations } from '../components/news/Recommendations';
import { FeedAvailability } from '../components/news/FeedAvailability';
import { ErrorState, LoadingSkeleton } from '../components/ui/States';
import { useNewsCollection } from '../hooks/useNewsCollection';
import { NotFoundPage } from './RoutePlaceholders';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function CategoryCollection({ category }: { category: NewsCategory }) {
  const collection = useNewsCollection(category);
  const label = CATEGORIES.find(({ slug }) => slug === category)!.label;
  useDocumentTitle(`Berita ${label}`);
  return (
    <Container className="category-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{label}</span>
      </nav>
      <h1>{label}</h1>
      <FeedAvailability providers={collection.providers} />
      {collection.status === 'loading' ? (
        <div className="news-grid loading-grid">
          {Array.from({ length: 8 }, (_, index) => (
            <LoadingSkeleton key={index} />
          ))}
        </div>
      ) : collection.status === 'error' ? (
        <ErrorState message="Layanan berita tidak dapat dihubungi. Coba kembali sumber di atas." />
      ) : (
        <Recommendations articles={collection.articles} title={`Berita ${label}`} />
      )}
    </Container>
  );
}

export function CategoryPage() {
  const { category } = useParams();
  return isNewsCategory(category) ? (
    <CategoryCollection key={category} category={category} />
  ) : (
    <NotFoundPage />
  );
}
