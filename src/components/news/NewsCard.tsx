import { Link } from 'react-router';
import type { NewsArticle } from '../../types/news';
import { ArticleImage } from './ArticleImage';
import { ArticleMetadata } from './ArticleMetadata';
import { articlePath } from '../../services/articleLookup';

export function NewsCard({ article }: { article: NewsArticle }) {
  const destination = articlePath(article);
  return (
    <article className="news-card">
      <Link to={destination} className="news-image-link" aria-label={article.title}>
        <ArticleImage src={article.imageUrl} alt="" />
      </Link>
      <h3>
        <Link to={destination}>{article.title}</Link>
      </h3>
      <ArticleMetadata article={article} />
    </article>
  );
}
