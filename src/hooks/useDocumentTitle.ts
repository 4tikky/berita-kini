import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const fullTitle = `${title} | Berita Kini`;
    document.title = fullTitle;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', fullTitle);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const routeUrl = new URL(window.location.pathname, canonical.href).href;
      canonical.href = routeUrl;
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', routeUrl);
    }
    return () => {
      document.title = 'Berita Kini';
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', 'Berita Kini');
    };
  }, [title]);
}
