import { lazy, Suspense } from 'react';
import { HomepageView } from './HomepageView';
import { useSearchParams } from 'react-router';
import { LiveHomepage } from './LiveHomepage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Vite removes this import and all fixture content from the production graph.
const DevelopmentHomepage = import.meta.env.DEV
  ? lazy(() => import('../dev/DevelopmentHomepage'))
  : null;

export function HomePage() {
  useDocumentTitle('Berita Terbaru');
  const [params] = useSearchParams();
  if (DevelopmentHomepage && params.get('fixture') === '1')
    return (
      <Suspense fallback={<HomepageView articles={[]} status="loading" />}>
        <DevelopmentHomepage />
      </Suspense>
    );
  return <LiveHomepage />;
}
