import type { NewsArticle } from '../types/news';
import type { ReactNode } from 'react';
import { Container } from '../components/layout/Container';
import { HeadlineCarousel } from '../components/news/HeadlineCarousel';
import { RankedNewsItem } from '../components/news/RankedNewsItem';
import { Recommendations } from '../components/news/Recommendations';
import { PromotionCarousel } from '../components/news/PromotionCarousel';
import type { PromotionSlide } from '../components/news/PromotionCarousel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/ui/States';

export interface HomepageViewProps {
  articles: readonly NewsArticle[];
  headlineArticles?: readonly NewsArticle[];
  editorialArticles?: readonly NewsArticle[];
  availability?: ReactNode;
  status?: 'ready' | 'empty' | 'loading' | 'error';
  errorMessage?: string;
  onRetry?: () => void;
  promotions?: readonly PromotionSlide[];
}

export function HomepageView({
  articles,
  headlineArticles = articles,
  editorialArticles = articles.slice(0, 3),
  availability,
  status = 'ready',
  errorMessage = 'Layanan berita tidak dapat dihubungi.',
  onRetry,
  promotions,
}: HomepageViewProps) {
  const visible = status === 'ready' ? articles : [];
  return (
    <Container className="homepage">
      {availability}
      <div className="headline-section">
        {status === 'loading' ? (
          <>
            <h1 className="sr-only">Berita Kini</h1>
            <div className="headline-loading">
              <LoadingSkeleton />
            </div>
          </>
        ) : status === 'error' ? (
          <>
            <h1>Berita Kini</h1>
            <ErrorState message={errorMessage} onRetry={onRetry} />
          </>
        ) : (
          <HeadlineCarousel articles={status === 'ready' ? headlineArticles : []} />
        )}
      </div>
      <section className="popular-section" aria-labelledby="popular-heading">
        <div className="popular-heading-row">
          <SectionHeading id="popular-heading">Berita Terpopuler</SectionHeading>
          <p className="editorial-note">Pilihan editorial · Bukan peringkat pembaca</p>
        </div>
        {status === 'loading' ? (
          <div className="popular-grid">
            {[1, 2, 3].map((key) => (
              <LoadingSkeleton key={key} />
            ))}
          </div>
        ) : visible.length ? (
          <div className="popular-grid">
            {editorialArticles.map((article, index) => (
              <RankedNewsItem key={article.id} article={article} rank={index + 1} />
            ))}
          </div>
        ) : (
          <EmptyState>Belum ada pilihan editorial.</EmptyState>
        )}
      </section>
      {status === 'loading' ? (
        <section className="recommendations-section" aria-label="Rekomendasi Untuk Anda">
          <SectionHeading>Rekomendasi Untuk Anda</SectionHeading>
          <div className="news-grid loading-grid">
            {Array.from({ length: 8 }, (_, index) => (
              <LoadingSkeleton key={index} />
            ))}
          </div>
        </section>
      ) : (
        <Recommendations articles={visible} />
      )}
      <PromotionCarousel slides={promotions} />
    </Container>
  );
}
