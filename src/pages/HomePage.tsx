import { lazy, Suspense } from 'react';
import { HomepageView } from './HomepageView';

// Vite removes this import and all fixture content from the production graph.
const DevelopmentHomepage = import.meta.env.DEV
  ? lazy(() => import('../dev/DevelopmentHomepage'))
  : null;

export function HomePage() {
  if (DevelopmentHomepage)
    return (
      <Suspense fallback={<HomepageView articles={[]} status="loading" />}>
        <DevelopmentHomepage />
      </Suspense>
    );
  // Phase D owns production query orchestration; no fixtures or invented fallback news.
  return <HomepageView articles={[]} status="empty" />;
}
