import { Link } from 'react-router';
import type { NewsArticle } from '../../types/news';
import { ArticleImage } from './ArticleImage';
import { ArticleMetadata } from './ArticleMetadata';
import { articlePath } from '../../services/articleLookup';

export function RankedNewsItem({
  article,
  rank,
  layout = 'horizontal',
}: {
  article: NewsArticle;
  rank: number;
  layout?: 'horizontal' | 'sidebar';
}) {
  return (
    <article className={`ranked-news ranked-news--${layout}`}>
      <div className="ranked-news-image">
        <Link to={articlePath(article)} aria-label={article.title}>
          <ArticleImage src={article.imageUrl} alt="" />
        </Link>
        <span className="rank-marker" aria-label={`Pilihan editorial ${rank}`}>
          {rank}
        </span>
      </div>
      <div className="ranked-news-copy">
        <h3>
          <Link to={articlePath(article)}>{article.title}</Link>
        </h3>
        <ArticleMetadata article={article} />
      </div>
    </article>
  );
}
