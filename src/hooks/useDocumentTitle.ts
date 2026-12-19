import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Berita Kini`;
    return () => {
      document.title = 'Berita Kini';
    };
  }, [title]);
}
