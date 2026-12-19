import { Link, useParams } from 'react-router';
import { Container } from '../components/layout/Container';
import { CATEGORIES, isNewsCategory } from '../constants/categories';
import { decodeArticleId } from '../utils/article';

export function CategoryPage() {
  const { category } = useParams();
  if (!isNewsCategory(category)) return <NotFoundPage />;
  const label = CATEGORIES.find(({ slug }) => slug === category)?.label;
  return (
    <Container className="foundation-page space-y-6">
      <p className="eyebrow">Rute kategori · Phase B</p>
      <h1>{label}</h1>
      <p>Daftar berita akan diimplementasikan pada fase berikutnya.</p>
      <Link to="/">Kembali ke fondasi</Link>
    </Container>
  );
}

export function NewsPage() {
  const { id } = useParams();
  const identity = id ? decodeArticleId(id) : null;
  if (!identity) return <NotFoundPage />;
  const isFixture = import.meta.env.DEV && identity.sourceUrl.includes('ui-fixture=');
  return (
    <Container className="foundation-page space-y-6">
      <p className="eyebrow">Rute artikel · Phase B</p>
      <h1>Fondasi detail berita</h1>
      <p>
        Identitas sumber tersedia langsung dari URL. Pengambilan artikel dan halaman detail menunggu
        fase berikutnya.
      </p>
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
