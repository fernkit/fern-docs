import React from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DocsExample from '@/components/DocsExample';
import DocsHome from '@/components/DocsHome';
import { useCurrentHeading } from '@/hooks/useCurrentHeading';
import { usePageTitle } from '@/hooks/usePageTitle';
import { examples } from '@/lib/examples';
import { docGroups, docPages, loadPage, parseDoc, type Heading, type ParsedDoc } from '@/lib/docs';
import '../code.css';
import '../docs.css';

const DocsNav = ({ current }: { current: string }) => (
  <nav aria-label="Documentation" className="docs-nav">
    <Link to="/docs" aria-current={current ? undefined : 'page'}>All pages</Link>
    {docGroups.map((group) => (
      <div key={group.title}>
        <p>{group.title}</p>
        <ul>
          {group.pages.map((page) => (
            <li key={page.path}>
              <Link to={`/docs/${page.path}`} aria-current={page.path === current ? 'page' : undefined}>
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);

/** The parts of the page. The part being read also shows its smaller headings. */
const OnThisPage = ({ headings, reading }: { headings: Heading[]; reading?: string }) => (
  <ul>
    {headings.map((heading) => {
      const open = heading.id === reading || heading.children.some((child) => child.id === reading);
      return (
        <li key={heading.id}>
          <a href={`#${heading.id}`} aria-current={heading.id === reading ? 'location' : undefined}>
            {heading.text}
          </a>
          {open && heading.children.length > 0 && <OnThisPage headings={heading.children} reading={reading} />}
        </li>
      );
    })}
  </ul>
);

type State = { status: 'loading' | 'missing' } | { status: 'ready'; path: string; doc: ParsedDoc };

const DocsRenderer = () => {
  const { '*': param } = useParams();
  const current = param?.replace(/\/$/, '') ?? '';
  const { hash } = useLocation();
  const navigate = useNavigate();
  const sidebar = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<State>({ status: 'loading' });
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setMenuOpen(false);
    if (!current) {
      setState({ status: 'loading' });
      window.scrollTo(0, 0);
      return;
    }
    loadPage(current)
      .then((text) => !cancelled && setState({ status: 'ready', path: current, doc: parseDoc(text, current) }))
      .catch(() => !cancelled && setState({ status: 'missing' }));
    return () => {
      cancelled = true;
    };
  }, [current]);

  // Go to the linked heading, or back to the top, once the page is in place.
  React.useEffect(() => {
    if (state.status !== 'ready') return;
    setMenuOpen(false);
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [state, hash]);

  // Keep the current page in view in the sidebar.
  React.useEffect(() => {
    const link = sidebar.current?.querySelector<HTMLElement>('[aria-current]');
    if (!sidebar.current || !link) return;
    const top = link.offsetTop;
    const { scrollTop, clientHeight } = sidebar.current;
    if (top < scrollTop + 40 || top > scrollTop + clientHeight - 80) sidebar.current.scrollTop = top - clientHeight / 3;
  }, [current]);

  // While the next page loads, the one before stays in place.
  const shown = current && state.status === 'ready' ? state.path : current;
  const index = docPages.findIndex((page) => page.path === shown);
  const page = docPages[index];
  const group = docGroups.find((item) => item.pages.includes(page));
  const previous = index > 0 ? docPages[index - 1] : undefined;
  const next = index >= 0 ? docPages[index + 1] : undefined;
  const doc = current && state.status === 'ready' ? state.doc : undefined;
  const reading = useCurrentHeading(doc);
  usePageTitle(doc?.title ?? page?.title ?? 'Documentation');

  // A live example goes after the introduction, before the first heading.
  const split = doc && examples.has(shown) ? doc.html.search(/<h[23]/) : 0;

  // The page body is plain HTML, so handle its copy buttons and internal links here.
  const onContentClick = async (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    const copy = target.closest('[data-copy]');
    if (copy) {
      const label = copy.querySelector('span')!;
      await navigator.clipboard.writeText(copy.parentElement!.querySelector('code')!.textContent ?? '');
      label.textContent = 'Copied';
      window.setTimeout(() => (label.textContent = 'Copy'), 2000);
      return;
    }
    const href = target.closest('a')?.getAttribute('href');
    if (href?.startsWith('/') && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      navigate(href);
    }
  };

  return (
    <div className="site">
      <Navbar />

      <div className="mx-auto flex max-w-7xl lg:px-8">
        <aside ref={sidebar} className="docs-sidebar">
          <DocsNav current={current} />
        </aside>

        <main className="min-w-0 flex-1">
          <div className="docs-bar">
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
              <span>{page?.title ?? 'All pages'}</span>
              <ChevronDown size={18} aria-hidden className={menuOpen ? 'rotate-180' : ''} />
            </button>
            {menuOpen && (
              <div className="docs-bar-menu">
                {doc && doc.headings.length > 2 && (
                  <nav aria-label="On this page" className="docs-contents" onClick={() => setMenuOpen(false)}>
                    <p>On this page</p>
                    <OnThisPage headings={doc.headings} reading={reading} />
                  </nav>
                )}
                <DocsNav current={current} />
              </div>
            )}
          </div>

          {!current && <DocsHome />}

          {current && (
            <div className="flex justify-center px-4 py-10 sm:px-6 lg:px-12">
              <div className="w-full min-w-0 max-w-3xl">
                {state.status === 'missing' && (
                  <div className="docs">
                    <h1>Page not found</h1>
                    <p>There is no documentation page at this address. <Link to="/docs">All pages</Link> has everything that is available.</p>
                  </div>
                )}
                {doc && (
                  <article className="docs" onClick={onContentClick}>
                    {group && <p className="docs-group">{group.title}</p>}
                    {split > 0 && (
                      <>
                        <div dangerouslySetInnerHTML={{ __html: doc.html.slice(0, split) }} />
                        <DocsExample key={shown} page={shown} title={page.title} />
                      </>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: doc.html.slice(split) }} />
                  </article>
                )}

                {doc && (
                  <p className="mt-14 text-[15px]">
                    <a
                      href={`https://github.com/fernkit/fern-docs/edit/main/public/content/${shown}.md`}
                      className="text-[var(--quiet)] underline underline-offset-2 hover:text-[var(--ink)]"
                    >
                      Edit this page on GitHub
                    </a>
                  </p>
                )}
                {state.status !== 'loading' && (previous || next) && (
                  <nav aria-label="More pages" className="docs-more">
                    {previous && (
                      <Link to={`/docs/${previous.path}`}>
                        <small><ArrowLeft size={14} aria-hidden /> Previous</small>
                        {previous.title}
                      </Link>
                    )}
                    {next && (
                      <Link to={`/docs/${next.path}`} className="docs-next">
                        <small>Next <ArrowRight size={14} aria-hidden /></small>
                        {next.title}
                      </Link>
                    )}
                  </nav>
                )}
              </div>

              {doc && doc.headings.length > 2 && (
                <nav aria-label="On this page" className="docs-contents docs-contents-side">
                  <p>On this page</p>
                  <OnThisPage headings={doc.headings} reading={reading} />
                </nav>
              )}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default DocsRenderer;
