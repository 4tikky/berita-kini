import type { useNewsCollection } from '../../hooks/useNewsCollection';
import { Button } from '../ui/Button';

export function FeedAvailability({
  providers,
}: Pick<ReturnType<typeof useNewsCollection>, 'providers'>) {
  return (
    <aside className="feed-availability" aria-label="Ketersediaan sumber berita">
      <p className="source-disclosure">
        Berita dan foto dari{' '}
        {providers
          .map(({ publisher }) => (publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia'))
          .join(' / ')}
        . Hak milik penerbit masing-masing.
      </p>
      {providers.map((provider) => {
        const name = provider.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia';
        return (
          <div key={provider.publisher} className="provider-status">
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
