import { useId } from 'react';
import { useSearchParams } from 'react-router';
import type { NewsArticle } from '../../types/news';
import { recommendationPage } from '../../utils/homepage';
import { Pagination } from '../ui/Pagination';
import { SectionHeading } from '../ui/SectionHeading';
import { EmptyState } from '../ui/States';
import { NewsCard } from './NewsCard';

export function Recommendations({
  articles,
  title = 'Rekomendasi Untuk Anda',
}: {
  articles: readonly NewsArticle[];
  title?: string;
}) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const headingId = useId();
  const results = recommendationPage(articles, query, page);
  const changeQuery = (value: string) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set('q', value);
        else next.delete('q');
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };
  const setPage = (value: number) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value > 1) next.set('page', String(value));
      else next.delete('page');
      return next;
    });
  return (
    <section className="recommendations-section" aria-labelledby={headingId}>
      <div className="recommendations-toolbar">
        <SectionHeading id={headingId}>{title}</SectionHeading>
        <div className="news-search">
          <label htmlFor={`${headingId}-search`} className="sr-only">
            Cari berita
          </label>
          <input
            id={`${headingId}-search`}
            type="search"
            placeholder="Cari di sini..."
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
          />
          {query ? (
            <button type="button" aria-label="Hapus pencarian" onClick={() => changeQuery('')}>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          ) : (
            <i className="bi bi-search" aria-hidden="true" />
          )}
        </div>
      </div>
      <div className="recommendations-results">
        {results.articles.length ? (
          <div className="news-grid">
            {results.articles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <EmptyState>
            {query.trim()
              ? 'Tidak ada berita yang cocok dengan pencarian Anda.'
              : 'Belum ada berita untuk ditampilkan.'}
          </EmptyState>
        )}
      </div>
      <Pagination total={results.total} page={results.page} onPageChange={setPage} />
    </section>
  );
}
