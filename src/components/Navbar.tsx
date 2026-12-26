import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Github, Menu, Moon, Sun, X } from 'lucide-react';
import DocsSearch, { SearchButton } from './DocsSearch';
import { useTheme } from '@/hooks/useTheme';
import '../theme.css';

const links = [
  { to: '/docs', label: 'Documentation' },
  { to: '/quick-start', label: 'Quick Start' },
];

/** On the landing page the bar is see-through, lies over the forest and has no search. */
const Navbar = ({ dark = false }: { dark?: boolean }) => {
  const [open, setOpen] = React.useState(false);
  const { theme, toggle } = useTheme();
  const night = dark || theme === 'dark';
  const linkClass = `whitespace-nowrap py-2 text-[15px] font-medium ${dark ? 'text-[#d9d6cb] hover:text-white' : ''}`;

  return (
    <header className={dark ? 'absolute inset-x-0 top-0 z-50' : 'site-header'}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/logo/fern.png" alt="" className={`pixelated h-8 w-8 ${night ? 'brightness-150' : ''}`} />
          <span className={`font-pixel text-base ${night ? 'text-[#f4ebdd]' : 'text-[#2a1c13]'}`}>
            <span className={night ? 'text-[#9ccb5e]' : 'text-[#37682d]'}>Fern</span>Kit
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-8">
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
            <a href="https://github.com/fernkit/fern" className={`flex items-center gap-2 ${linkClass}`}>
              <Github size={18} aria-hidden />
              GitHub
            </a>
          </nav>

          {!dark && (
            <div className="flex items-center gap-1">
              <SearchButton />
              <button type="button" className="p-2" onClick={toggle} aria-label={theme === 'dark' ? 'Use light colors' : 'Use dark colors'}>
                {theme === 'dark' ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
              </button>
            </div>
          )}

          <button
            type="button"
            className={`-mr-2 p-2 md:hidden ${dark ? 'text-[#f4ebdd]' : ''}`}
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav className={`flex flex-col px-4 pb-4 sm:px-6 md:hidden ${dark ? 'bg-[#140f0c]' : ''}`} aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <a href="https://github.com/fernkit/fern" className={linkClass}>GitHub</a>
        </nav>
      )}
      {!dark && <DocsSearch />}
    </header>
  );
};

export default Navbar;
