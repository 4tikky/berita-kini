import { Link } from 'react-router';
import { Container } from '../components/layout/Container';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Halaman tidak ditemukan');
  return (
    <Container className="foundation-page space-y-6">
      <p className="eyebrow">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <Link to="/">Kembali ke beranda</Link>
    </Container>
  );
}
