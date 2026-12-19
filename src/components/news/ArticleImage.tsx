import { useState } from 'react';

export function ArticleImage({
  src,
  alt,
  priority = false,
  className = '',
}: {
  src: string | null;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  return (
    <div className={`article-image ${className}`}>
      {src && failedSource !== src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailedSource(src)}
        />
      ) : (
        <div
          className="image-unavailable"
          role="img"
          aria-label={alt ? `${alt} — gambar tidak tersedia` : 'Gambar tidak tersedia'}
        >
          <i className="bi bi-image" aria-hidden="true" />
          <span>Gambar tidak tersedia</span>
        </div>
      )}
    </div>
  );
}
