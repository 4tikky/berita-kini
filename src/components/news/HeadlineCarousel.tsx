import { Link } from 'react-router';
import type { NewsArticle } from '../../types/news';
import { useCarousel } from '../../hooks/useCarousel';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/States';
import { ArticleImage } from './ArticleImage';
import { articlePath } from '../../services/articleLookup';

const fullDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export function HeadlineCarousel({ articles }: { articles: readonly NewsArticle[] }) {
  const slides = articles.slice(0, 5);
  const { index, select, onKeyDown } = useCarousel(slides.length);
  const article = slides[index];
  if (!article)
    return (
      <div className="headline-empty">
        <h1>Berita Kini</h1>
        <EmptyState>Belum ada headline untuk ditampilkan.</EmptyState>
      </div>
    );
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  return (
    <section
      className="headline-carousel"
      aria-label="Headline"
      aria-roledescription="karusel"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div
        className="headline-slide"
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} dari ${slides.length}`}
      >
        <div className="headline-copy">
          <p className="headline-label">Headline</p>
          <p className="headline-publisher">
            {article.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia'}
          </p>
          <h1>
            <Link to={articlePath(article)}>{article.title}</Link>
          </h1>
          {article.description && <p className="headline-summary">{article.description}</p>}
          {date && !Number.isNaN(date.getTime()) && (
            <p className="headline-date">
              <i className="bi bi-calendar4" aria-hidden="true" />
              <time dateTime={date.toISOString()}>{fullDate.format(date)}</time>
            </p>
          )}
          <Link className="read-more" to={articlePath(article)}>
            Baca Selengkapnya <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </Link>
        </div>
        <Link className="headline-image-link" to={articlePath(article)} aria-label={article.title}>
          <ArticleImage src={article.imageUrl} alt="" priority />
        </Link>
      </div>
      <div className="headline-controls">
        {slides.length > 1 && (
          <Button
            variant="text"
            aria-label="Headline sebelumnya"
            disabled={index === 0}
            onClick={() => select(index - 1)}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </Button>
        )}
        <p aria-live="polite" aria-atomic="true">
          <span>{index + 1}</span>
          <span>dari</span>
          <span>{slides.length}</span>
        </p>
        {slides.length > 1 && (
          <Button
            variant="text"
            aria-label="Headline berikutnya"
            disabled={index === slides.length - 1}
            onClick={() => select(index + 1)}
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </Button>
        )}
      </div>
    </section>
  );
}
