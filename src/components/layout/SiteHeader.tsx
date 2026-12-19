import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { CATEGORIES } from '../../constants/categories';
import { Container } from './Container';
import { Brand } from './Brand';

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const location = useLocation();
  const routeKey = location.key;
  const menuOpen = menuPath === routeKey;
  const menuButton = useRef<HTMLButtonElement>(null);
  const scrollMarker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const marker = scrollMarker.current;
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <span ref={scrollMarker} className="header-scroll-marker" aria-hidden="true" />
      <header
        className={`site-header ${scrolled ? 'is-scrolled' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuPath(null);
            menuButton.current?.focus();
          }
        }}
      >
        <Container className="header-inner">
          <Brand />
          <button
            ref={menuButton}
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuPath(menuOpen ? null : routeKey)}
          >
            <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
          </button>
          <nav
            id="primary-navigation"
            aria-label="Navigasi utama"
            className={`site-nav ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setMenuPath(null)}
          >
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
    </>
  );
}
