import type { useNewsCollection } from '../../hooks/useNewsCollection';
import { Button } from '../ui/Button';

export function FeedAvailability({
  providers,
}: Pick<ReturnType<typeof useNewsCollection>, 'providers'>) {
  const hasNotice = (provider: (typeof providers)[number]) =>
    provider.isPending ||
    provider.isError ||
    provider.isFetching ||
    provider.data?.usedFallback ||
    provider.data?.articles.length === 0;
  const hasVisibleNotice = providers.some(
    (provider) =>
      provider.isError || provider.data?.usedFallback || provider.data?.articles.length === 0,
  );
  return (
    <aside
      className={`feed-availability ${hasVisibleNotice ? '' : 'sr-only'}`}
      hidden={!providers.some(hasNotice)}
      aria-label="Ketersediaan sumber berita"
    >
      {providers.map((provider) => {
        const name = provider.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia';
        return (
          <div
            key={provider.publisher}
            className="provider-status"
            data-provider={provider.publisher}
            data-state={provider.isPending ? 'pending' : provider.isError ? 'error' : 'ready'}
            hidden={!hasNotice(provider)}
          >
            <p role="status">
              {name}:{' '}
              {provider.isPending
                ? 'Memuat berita…'
                : provider.isError
                  ? provider.data
                    ? 'Pembaruan gagal; menampilkan data tersimpan.'
                    : 'Sementara tidak tersedia.'
                  : provider.data?.usedFallback
                    ? 'Menggunakan API cadangan.'
                    : provider.data?.articles.length === 0
                      ? 'Belum ada berita.'
                      : 'Tersedia.'}
              {provider.isFetching && !provider.isPending && ' Memperbarui…'}
            </p>
            {provider.isError && (
              <Button
                variant="text"
                disabled={provider.isFetching}
                onClick={() => void provider.refetch()}
                aria-label={`Coba lagi ${name}`}
              >
                Coba lagi {name}
              </Button>
            )}
          </div>
        );
      })}
    </aside>
  );
}
