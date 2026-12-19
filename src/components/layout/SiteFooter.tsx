import { Link } from 'react-router';
import { CATEGORIES } from '../../constants/categories';
import { Brand } from './Brand';
import { Container } from './Container';
import { NewsletterForm } from './NewsletterForm';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Container className="footer-grid">
        <div className="footer-about">
          <Brand footer />
          <p className="copyright">© {new Date().getFullYear()} Berita Kini.</p>
          <p className="footer-description">
            Ringkasan berita dari berbagai sumber. Baca artikel lengkap di situs penerbit.
          </p>
          <p className="footer-source-note">Proyek nonkomersial untuk asesmen teknis SEAL.</p>
        </div>
        <nav aria-label="Telusuri" className="footer-navigation">
          <h2>Telusuri</h2>
          <ul>
            <li>
              <Link to="/">Beranda</Link>
            </li>
            {CATEGORIES.map(({ slug, label }) => (
              <li key={slug}>
                <Link to={`/category/${slug}`}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-sources">
          <h2>Sumber Berita</h2>
          <ul>
            <li>
              <a href="https://www.cnnindonesia.com/" target="_blank" rel="noopener noreferrer">
                CNN Indonesia<span className="sr-only">, tab baru</span>
              </a>
            </li>
            <li>
              <a href="https://www.cnbcindonesia.com/" target="_blank" rel="noopener noreferrer">
                CNBC Indonesia<span className="sr-only">, tab baru</span>
              </a>
            </li>
          </ul>
          <p className="footer-source-note">
            Hak berita dan foto tetap pada penerbit masing-masing.
          </p>
        </div>
        <NewsletterForm />
      </Container>
    </footer>
  );
}
