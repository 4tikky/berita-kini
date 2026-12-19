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
          <p className="copyright">
            © {new Date().getFullYear()} Berita Kini. All Rights Reserved.
          </p>
          <h2>Ikuti Kami</h2>
          <ul className="social-list" aria-label="Media sosial — tautan resmi belum tersedia">
            {['youtube', 'instagram', 'facebook'].map((name) => (
              <li key={name}>
                <span
                  className="social-pending"
                  role="img"
                  aria-label={`${name} — tautan resmi belum tersedia`}
                  title="Tautan resmi belum tersedia"
                >
                  <i className={`bi bi-${name}`} aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>
          <p className="footer-pending-note">Tautan media sosial resmi belum tersedia.</p>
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
        <div className="footer-help">
          <h2>Bantuan</h2>
          <ul>
            {['Kontak Kami', 'Laporan Pembajakan', 'Kebijakan'].map((label) => (
              <li key={label}>
                <span>{label}</span>
                <small>Belum tersedia</small>
              </li>
            ))}
          </ul>
        </div>
        <NewsletterForm />
      </Container>
    </footer>
  );
}
