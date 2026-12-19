import { Link } from 'react-router';
import { CATEGORIES } from '../../constants/categories';
import type { NewsArticle } from '../../types/news';

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export function ArticleMetadata({
  article,
}: {
  article: Pick<NewsArticle, 'category' | 'publishedAt' | 'publisher'>;
}) {
  const category = CATEGORIES.find(({ slug }) => slug === article.category);
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  return (
    <div className="article-metadata">
      {category && <Link to={`/category/${category.slug}`}>{category.label}</Link>}
      {!category && <span>{article.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia'}</span>}
      {date && !Number.isNaN(date.getTime()) && (
        <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
      )}
    </div>
  );
}
