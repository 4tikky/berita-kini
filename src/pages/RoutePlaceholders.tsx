import { Link, useParams } from 'react-router';
import { Container } from '../components/layout/Container';
import { decodeArticleId } from '../utils/article';
import { useQueryClient } from '@tanstack/react-query';
import { findCachedArticle } from '../services/articleLookup';

export function NewsPage() {
  const { id } = useParams();
  const client = useQueryClient();
  const cached = id ? findCachedArticle(client, id) : undefined;
  const identity = id ? decodeArticleId(id) : null;
  if (!identity) return <NotFoundPage />;
  const isFixture = import.meta.env.DEV && identity.sourceUrl.includes('ui-fixture=');
  return (
    <Container className="foundation-page space-y-6">
      <p className="eyebrow">Rute artikel · Detail menyusul</p>
      <h1>Fondasi detail berita</h1>
      <p>
        Identitas sumber tersedia langsung dari URL. Pengambilan artikel dan halaman detail menunggu
        fase berikutnya.
      </p>
      {cached && (
        <p>
          Artikel tersedia dalam cache: {cached.title} (
          {cached.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia'}).
        </p>
      )}
      {!cached && !isFixture && (
        <p>
          Artikel belum tersedia dalam cache. Identitas sumber tervalidasi; artikel mungkin sudah
          keluar dari feed RSS.
        </p>
      )}
      {isFixture ? (
        <p role="status">
          Artikel uji antarmuka. Fixture ini tidak mewakili artikel atau sumber berita asli.
        </p>
      ) : (
        <a href={identity.sourceUrl} target="_blank" rel="noopener noreferrer">
          Buka artikel di sumber asli <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </a>
      )}
      <p className="muted">Tidak ada isi artikel yang dibuat atau ditambahkan.</p>
    </Container>
  );
}

export function NotFoundPage() {
  return (
    <Container className="foundation-page space-y-6">
      <p className="eyebrow">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <Link to="/">Kembali ke beranda</Link>
    </Container>
  );
}
