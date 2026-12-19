import { useSearchParams } from 'react-router';
import { HomepageView } from '../pages/HomepageView';
import { homepageFixtures } from './homepage-fixtures';

export default function DevelopmentHomepage() {
  const [params] = useSearchParams();
  const requestedState = params.get('state');
  const state =
    requestedState === 'loading' || requestedState === 'error' || requestedState === 'empty'
      ? requestedState
      : 'ready';
  const countValue = params.get('count');
  const count =
    countValue === null
      ? homepageFixtures.length
      : Math.max(0, Math.min(homepageFixtures.length, Number(countValue) || 0));
  return (
    <>
      <aside className="preview-notice" aria-label="Pratinjau pengembangan">
        Pratinjau UI · Data & ilustrasi uji, bukan berita langsung.
        <br />
        Atribusi, tanggal, dan URL pada fixture hanya untuk pengujian.
      </aside>
      <HomepageView
        articles={homepageFixtures.slice(0, count)}
        status={state}
        errorMessage="Layanan berita tidak dapat dihubungi."
        onRetry={() => window.location.assign('/')}
      />
    </>
  );
}
