import { Link } from 'react-router';

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${footer ? 'brand--footer' : ''}`}
      aria-label="Berita Kini — Beranda"
    >
      <span>
        Berita <span className="brand-accent">Kini</span>
      </span>
    </Link>
  );
}
