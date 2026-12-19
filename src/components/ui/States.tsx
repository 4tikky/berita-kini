import type { ReactNode } from 'react';
import { Button } from './Button';

export function LoadingSkeleton({ label = 'Memuat berita' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="skeleton h-28" />
      <div aria-hidden="true" className="skeleton h-4 w-3/4" />
      <div aria-hidden="true" className="skeleton h-4 w-1/2" />
    </div>
  );
}

export function EmptyState({
  children = 'Belum ada berita untuk ditampilkan.',
}: {
  children?: ReactNode;
}) {
  return (
    <div role="status" className="feedback">
      <i className="bi bi-inbox" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="feedback feedback--error">
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
