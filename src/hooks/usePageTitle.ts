import { useEffect } from 'react';

const siteTitle = 'FernKit – a C++ UI framework that draws every pixel';

/** Sets the browser tab title, or the site title when no page name is given. */
export const usePageTitle = (page?: string) => {
  useEffect(() => {
    document.title = page ? `${page} – FernKit` : siteTitle;
  }, [page]);
};
