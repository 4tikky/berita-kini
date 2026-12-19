import { Link } from 'react-router';
import type { NewsArticle } from '../../types/news';
import { NewsCard } from './NewsCard';
import { SectionHeading } from '../ui/SectionHeading';
import { EmptyState, ErrorState, LoadingSkeleton } from '../ui/States';

export function RelatedNews({
  articles,
  category,
  loading,
  error,
  onRetry,
}: {
  articles: readonly NewsArticle[];
  category: NewsArticle['category'];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  return (
    <section className="related-news" aria-labelledby="related-heading">
      <div className="related-heading-row">
        <SectionHeading id="related-heading">Berita Terkait</SectionHeading>
        <Link className="button button--secondary" to={`/category/${category ?? 'terbaru'}`}>
          Lihat Semua
        </Link>
      </div>
      {articles.length ? (
        <div className="related-grid">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : loading ? (
        <LoadingSkeleton label="Memuat berita terkait" />
      ) : error ? (
        <ErrorState message="Berita terkait belum dapat dimuat." onRetry={onRetry} />
      ) : (
        <EmptyState>Belum ada berita terkait yang tersedia.</EmptyState>
      )}
      {articles.length > 0 && error && (
        <p role="status">Pembaruan berita terkait gagal. Pilihan tersimpan tetap ditampilkan.</p>
      )}
    </section>
  );
}
