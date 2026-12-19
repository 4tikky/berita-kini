import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const fullTitle = `${title} | Berita Kini`;
    document.title = fullTitle;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', fullTitle);
    return () => {
      document.title = 'Berita Kini';
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', 'Berita Kini');
    };
  }, [title]);
}
