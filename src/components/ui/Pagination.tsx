import { pagination } from '../../utils/pagination';
import { Button } from './Button';

export function Pagination({
  total,
  page,
  pageSize = 8,
  onPageChange,
}: {
  total: number;
  page: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}) {
  const state = pagination(total, page, pageSize);
  if (!state.total) return <p className="muted">Tidak ada hasil.</p>;
  const pages = [...new Set([1, state.page - 1, state.page, state.page + 1, state.totalPages])]
    .filter((item) => item >= 1 && item <= state.totalPages)
    .sort((a, b) => a - b);
  return (
    <nav aria-label="Halaman hasil" className="pagination">
      <p aria-live="polite">
        Menampilkan {state.start}–{state.end} dari {state.total} hasil
      </p>
      <div className="pagination-controls">
        <Button
          variant="text"
          aria-label="Halaman sebelumnya"
          disabled={state.page <= 1}
          onClick={() => onPageChange(state.page - 1)}
        >
          <i className="bi bi-chevron-left" aria-hidden="true" />
          <span className="pagination-direction">Sebelumnya</span>
        </Button>
        {pages.map((item, index) => (
          <span key={item} className="inline-flex items-center gap-1">
            {index > 0 && item - (pages[index - 1] ?? item) > 1 && (
              <span aria-hidden="true">…</span>
            )}
            <Button
              variant={state.page === item ? 'primary' : 'text'}
              aria-current={state.page === item ? 'page' : undefined}
              aria-label={`Halaman ${item}`}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          </span>
        ))}
        <Button
          variant="text"
          aria-label="Halaman berikutnya"
          disabled={state.page >= state.totalPages}
          onClick={() => onPageChange(state.page + 1)}
        >
          <span className="pagination-direction">Berikutnya</span>
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
