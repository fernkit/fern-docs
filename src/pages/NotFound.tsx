import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { usePageTitle } from '@/hooks/usePageTitle';

const link = 'font-medium text-[var(--link)] underline underline-offset-2';

const NotFound = () => {
  usePageTitle('Page not found');

  return (
    <div className="site flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-grow px-4 py-20 sm:px-6">
        <img src="/logo/gleeb.png" alt="" className="pixelated mb-8 h-28 w-28 rounded bg-[radial-gradient(#f4ebdd_18%,transparent_18%)]" />
        <h1 className="site-title">This page is lost in the pixel forest</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Go back to the <Link to="/" className={link}>home page</Link>, or look in the{' '}
          <Link to="/docs" className={link}>documentation</Link>.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
