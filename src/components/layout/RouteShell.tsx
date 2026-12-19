import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { CATEGORIES } from '../../constants/categories';
import { Container } from './Container';

export function RouteShell() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (previousPath.current !== pathname) {
      window.scrollTo(0, 0);
      document.getElementById('main-content')?.focus();
      previousPath.current = pathname;
    }
  }, [pathname]);
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <Container>
          <div className="brand-row">
            <NavLink to="/" className="brand-name">
              Berita Kini
            </NavLink>
            <span className="development-label">Phase B · Logo belum tersedia</span>
          </div>
          <nav aria-label="Navigasi utama" className="site-nav">
            <NavLink to="/" end>
              Beranda
            </NavLink>
            {CATEGORIES.map(({ slug, label }) => (
              <NavLink key={slug} to={`/category/${slug}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="foundation-footer">
        <Container>Fondasi pengembangan · Halaman lengkap menunggu persetujuan Phase C.</Container>
      </footer>
    </div>
  );
}
