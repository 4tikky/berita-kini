import { useId, useState } from 'react';
import type { NewsArticle } from '../../types/news';
import { recommendationPage } from '../../utils/homepage';
import { Pagination } from '../ui/Pagination';
import { SectionHeading } from '../ui/SectionHeading';
import { EmptyState } from '../ui/States';
import { NewsCard } from './NewsCard';

export function Recommendations({ articles }: { articles: readonly NewsArticle[] }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const headingId = useId();
  const results = recommendationPage(articles, query, page);
  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  return (
    <section className="recommendations-section" aria-labelledby={headingId}>
      <div className="recommendations-toolbar">
        <SectionHeading id={headingId}>Rekomendasi Untuk Anda</SectionHeading>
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
