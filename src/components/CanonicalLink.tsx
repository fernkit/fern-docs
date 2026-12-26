import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'https://www.fernkit.in';

// Every route is served the same index.html, so the canonical link is set per page here.
// A fixed one in index.html would mark all the docs pages as copies of the home page.
const CanonicalLink = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = SITE + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''));
  }, [pathname]);

  return null;
};

export default CanonicalLink;
