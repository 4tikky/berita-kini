import { Link } from 'react-router';

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${footer ? 'brand--footer' : ''}`}
      aria-label="Berita Kini — Beranda"
    >
      <span className="brand-placeholder" title="Simbol logo resmi belum tersedia">
        <i className="bi bi-image" aria-hidden="true" />
        <span className="sr-only">Simbol logo menunggu aset resmi.</span>
      </span>
      <span>Berita Kini</span>
    </Link>
  );
}
