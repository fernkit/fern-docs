import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { loadIndex, search, type SearchResult } from '@/lib/search';

/** Opens the search from anywhere on the page. */
export const openSearch = () => window.dispatchEvent(new Event('open-search'));

export const SearchButton = ({ large = false }: { large?: boolean }) => (
  <button type="button" className={`search-button ${large ? 'search-button-large' : ''}`} onClick={openSearch}>
    <Search size={large ? 18 : 16} aria-hidden />
    <span>Search<span className={large ? '' : 'sr-only'}> the documentation</span></span>
    <kbd aria-hidden className="hidden lg:block">/</kbd>
  </button>
);

const Highlighted = ({ text, query }: { text: string; query: string }) => {
  const words = query.trim().split(/\s+/).filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'));
  return <>{parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
};

const DocsSearch = () => {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<SearchResult[]>();
  const [selected, setSelected] = React.useState(0);

  React.useEffect(() => {
    const open = () => {
      if (dialog.current?.open) return;
      loadIndex();
      dialog.current?.showModal();
      dialog.current?.querySelector('input')?.select();
    };
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
      const slash = event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey;
      const commandK = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);
      if (!slash && !commandK) return;
      event.preventDefault();
      open();
    };
    window.addEventListener('open-search', open);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('open-search', open);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  React.useEffect(() => {
    let current = true;
    if (!query.trim()) {
      setResults(undefined);
      return;
    }
    loadIndex().then((index) => {
      if (!current) return;
      setResults(search(index, query));
      setSelected(0);
    });
    return () => {
      current = false;
    };
  }, [query]);

  React.useEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: 'nearest' });
  }, [selected, results]);

  const close = () => dialog.current?.close();
  const visit = (result?: SearchResult) => {
    if (!result) return;
    close();
    navigate(result.href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!results?.length) return;
    if (event.key === 'ArrowDown') setSelected((selected + 1) % results.length);
    else if (event.key === 'ArrowUp') setSelected((selected + results.length - 1) % results.length);
    else if (event.key === 'Enter') visit(results[selected]);
    else return;
    event.preventDefault();
  };

  return (
    <dialog
      ref={dialog}
      className="search"
      aria-label="Search the documentation"
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="search-field">
        <Search size={18} aria-hidden />
        <input
          type="text"
          role="combobox"
          aria-label="Search the documentation"
          aria-expanded={!!results?.length}
          aria-controls="search-results"
          aria-activedescendant={results?.length ? `search-result-${selected}` : undefined}
          placeholder="Try slider, center or onClick"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="button" onClick={close}>Close</button>
      </div>
      <p className="sr-only" role="status">{results ? `${results.length} results` : ''}</p>
      {results?.length === 0 && <p className="search-note">Nothing found for “{query.trim()}”.</p>}
      <ul id="search-results" ref={list} role="listbox" aria-label="Results" className="search-results" hidden={!results?.length}>
        {results?.map((result, i) => (
          <li
            key={result.href}
            id={`search-result-${i}`}
            role="option"
            aria-selected={i === selected}
            onMouseMove={() => setSelected(i)}
            onClick={() => visit(result)}
          >
            <strong><Highlighted text={result.title} query={query} /></strong>
            <small>{result.place}</small>
            <p><Highlighted text={result.snippet} query={query} /></p>
          </li>
        ))}
      </ul>
    </dialog>
  );
};

export default DocsSearch;
