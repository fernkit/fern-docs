import React from 'react';
import { Link } from 'react-router-dom';

const Footer = ({ dark = false }: { dark?: boolean }) => (
  <footer className={`border-t ${dark ? 'border-[#3d2a1f] text-[#c3b3a2]' : 'border-[var(--line)] text-[var(--quiet)]'}`}>
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
      <p>
        Built by{' '}
        <a href="https://rishia.in" className={`font-medium underline underline-offset-2 ${dark ? 'text-[#9ccb5e]' : 'text-[var(--link)]'}`}>
          Rishi Ahuja
        </a>
        . Version 0.1.0, beta. Fern is MIT licensed.
      </p>
      <nav className="flex gap-6" aria-label="Footer">
        <Link to="/docs" className="hover:underline">Documentation</Link>
        <Link to="/quick-start" className="hover:underline">Quick Start</Link>
        <a href="https://github.com/fernkit" className="hover:underline">GitHub</a>
      </nav>
    </div>
  </footer>
);

export default Footer;
