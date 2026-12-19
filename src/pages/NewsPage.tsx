import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { Container } from '../components/layout/Container';
import { ArticleImage } from '../components/news/ArticleImage';
import { ArticleMetadata } from '../components/news/ArticleMetadata';
import { LocalComments } from '../components/news/LocalComments';
import { RankedNewsItem } from '../components/news/RankedNewsItem';
import { RelatedNews } from '../components/news/RelatedNews';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/ui/States';
import { CATEGORIES } from '../constants/categories';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { articleOptions, findCachedArticle } from '../services/articleLookup';
import { newsFeedOptions, newsKeys } from '../services/news';
import type { NewsArticle, NewsFeed } from '../types/news';
import { decodeArticleId } from '../utils/article';
import { articleAlternatives } from '../utils/related';
import { NotFoundPage } from './RoutePlaceholders';

function SourceLink({ url }: { url: string }) {
  return (
    <a
      className="button button--primary original-article-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      Baca Artikel Lengkap <i className="bi bi-arrow-up-right" aria-hidden="true" />
      <span className="sr-only"> di situs penerbit, tab baru</span>
    </a>
  );
}

function Breadcrumb({ category }: { category: NewsArticle['category'] }) {
  const label = CATEGORIES.find((item) => item.slug === category)?.label ?? 'Terbaru';
  return (
    <nav className="breadcrumb detail-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link to="/">
            <i className="bi bi-house" aria-hidden="true" /> Beranda
          </Link>
        </li>
        <li>
          <Link to={`/category/${category ?? 'terbaru'}`}>{label}</Link>
        </li>
        <li aria-current="page">Detail Berita</li>
      </ol>
    </nav>
  );
}

function FoundArticle({ article }: { article: NewsArticle }) {
  const client = useQueryClient();
  const feed = useQuery(newsFeedOptions(article.category ?? 'terbaru', article.publisher));
  const collections = client
    .getQueriesData<NewsFeed>({ queryKey: [...newsKeys.all, 'feed'] })
    .map(([, data]) => data?.articles ?? []);
  const { editorial, related } = articleAlternatives(article, collections);
  const publisher = article.publisher === 'cnn' ? 'CNN Indonesia' : 'CNBC Indonesia';
  return (
    <div className="detail-columns">
      <div className="detail-main-column">
        <article className="article-content" data-article-id={article.id}>
          <h1>{article.title}</h1>
          <ArticleMetadata article={article} />
          <div className="featured-article-image">
            <ArticleImage src={article.imageUrl} alt={`Foto berita: ${article.title}`} priority />
          </div>
          <p className="article-source-note">
            Sumber berita: {publisher}. Hak atas berita dan foto tetap pada pemiliknya.
          </p>
          <section className="article-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Ringkasan Berita</h2>
            <p className="summary-disclosure">
              Ringkasan dari {publisher}. API menyediakan ringkasan, bukan teks artikel lengkap.
            </p>
            {article.description ? (
              <p className="summary-text">{article.description}</p>
            ) : (
              <EmptyState>Ringkasan tidak tersedia untuk artikel ini.</EmptyState>
            )}
            <SourceLink url={article.sourceUrl} />
          </section>
        </article>
        <LocalComments key={article.id} articleId={article.id} />
        <RelatedNews
          articles={related}
          category={article.category}
          loading={feed.isPending}
          error={feed.isError}
          onRetry={() => void feed.refetch()}
        />
      </div>
      <aside className="detail-sidebar" aria-labelledby="detail-popular-heading">
        <SectionHeading id="detail-popular-heading">Berita Terpopuler</SectionHeading>
        <p className="editorial-note">Pilihan editorial · Bukan peringkat pembaca</p>
        {editorial.length ? (
          <div className="detail-popular-list">
            {editorial.map((item, index) => (
              <RankedNewsItem key={item.id} article={item} rank={index + 1} layout="sidebar" />
            ))}
          </div>
        ) : feed.isPending ? (
          <LoadingSkeleton label="Memuat pilihan editorial" />
        ) : feed.isError ? (
          <ErrorState
            message="Pilihan editorial belum dapat dimuat."
            onRetry={() => void feed.refetch()}
          />
        ) : (
          <EmptyState>Belum ada pilihan editorial lain.</EmptyState>
        )}
        {feed.data?.usedFallback && (
          <p className="editorial-note" role="status">
            CNN menggunakan API cadangan.
          </p>
        )}
      </aside>
    </div>
  );
}

function ResolvedNewsPage({ id }: { id: string }) {
  const [params] = useSearchParams();
  const client = useQueryClient();
  const query = useQuery(articleOptions(client, id, params.get('category')));
  const identity = decodeArticleId(id)!;
  const article =
    findCachedArticle(client, id) ??
    (query.data?.status === 'found' ? query.data.article : undefined);
  useDocumentTitle(
    article?.title ??
      (query.isPending
        ? 'Memuat artikel'
        : query.isError
          ? 'Artikel belum dapat dimuat'
          : 'Artikel tidak tersedia'),
  );
  return (
    <Container className="article-detail">
      <Breadcrumb category={article?.category ?? null} />
      {article ? (
        <>
          {query.isError && (
            <ErrorState
              message="Pembaruan artikel gagal. Menampilkan artikel tersimpan."
              onRetry={() => void query.refetch()}
            />
          )}
          <FoundArticle key={id} article={article} />
        </>
      ) : (
        <div className="article-resolution-state">
          <h1>
            {query.isPending
              ? 'Memuat artikel'
              : query.isError
                ? 'Artikel belum dapat dimuat'
                : 'Artikel tidak tersedia di feed'}
          </h1>
          {query.isPending ? (
            <LoadingSkeleton label="Memuat artikel" />
          ) : query.isError ? (
            <ErrorState
              message="Layanan berita belum dapat dihubungi. Coba lagi untuk artikel ini."
              onRetry={() => void query.refetch()}
            />
          ) : (
            <EmptyState>
              Artikel tidak ditemukan dalam feed yang diperiksa. Artikel lama mungkin sudah keluar
              dari RSS.
            </EmptyState>
          )}
          <p>Identitas sumber tervalidasi. Anda tetap dapat membuka artikel di situs penerbit.</p>
          <SourceLink url={identity.sourceUrl} />
        </div>
      )}
    </Container>
  );
}

export function NewsPage() {
  const { id } = useParams();
  const identity = id ? decodeArticleId(id) : null;
  if (!id || !identity) return <NotFoundPage />;
  if (import.meta.env.DEV && identity.sourceUrl.includes('ui-fixture='))
    return (
      <Container className="foundation-page">
        <h1>Artikel uji antarmuka</h1>
        <p role="status">
          Artikel uji antarmuka. Fixture ini tidak mewakili artikel atau sumber berita asli.
        </p>
        <Link to="/?fixture=1">Kembali ke pratinjau</Link>
      </Container>
    );
  return <ResolvedNewsPage key={id} id={id} />;
}
