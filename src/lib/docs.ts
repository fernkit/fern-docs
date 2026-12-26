import { Marked } from 'marked';
import { highlight } from './highlight';

export interface DocPage {
  title: string;
  path: string;
  about: string;
}

export interface DocGroup {
  title: string;
  pages: DocPage[];
}

/** The order here is the order in the sidebar and of the previous and next links. */
export const docGroups: DocGroup[] = [
  {
    title: 'Start here',
    pages: [
      { title: 'Getting Started', path: 'getting-started', about: 'Install Fern, build a first program and learn the main ideas.' },
      { title: 'Basic Examples', path: 'examples/basic', about: 'Small programs for text, shapes, input and layout.' },
      { title: 'Interactive Examples', path: 'examples/interactive', about: 'A dashboard, a drawing app and a small game.' },
      { title: 'Best Practices', path: 'examples/best-practices', about: 'Ways to keep a larger app fast and easy to change.' },
      { title: 'Project Structure', path: 'project-structure', about: 'Where to find things in the Fern source code.' },
    ],
  },
  {
    title: 'Widgets',
    pages: [
      { title: 'Text', path: 'widgets/text', about: 'A line of text.' },
      { title: 'Button', path: 'widgets/button', about: 'Runs your code when it is clicked.' },
      { title: 'Text Input', path: 'widgets/text-input', about: 'A field to type in.' },
      { title: 'Slider', path: 'widgets/slider', about: 'Picks a number by dragging.' },
      { title: 'Dropdown', path: 'widgets/dropdown', about: 'Picks one item from a list.' },
      { title: 'Radio Button', path: 'widgets/radio-button', about: 'Picks one of a few options.' },
      { title: 'Progress Bar', path: 'widgets/progress-bar', about: 'Shows how far a task has come.' },
      { title: 'Circular Indicator', path: 'widgets/circular-indicator', about: 'Shows progress as a ring.' },
      { title: 'Circle', path: 'widgets/circle', about: 'A circle that can be clicked.' },
      { title: 'Line', path: 'widgets/line', about: 'A line between two points.' },
    ],
  },
  {
    title: 'Layout',
    pages: [
      { title: 'Overview', path: 'layout/overview', about: 'Combine rows, columns and boxes into a page.' },
      { title: 'Layout Engine', path: 'layout/layout-system', about: 'How Fern works out positions and sizes.' },
      { title: 'Row', path: 'layout/row', about: 'Places widgets side by side.' },
      { title: 'Column', path: 'layout/column', about: 'Places widgets under each other.' },
      { title: 'Center', path: 'layout/center', about: 'Places a widget in the middle.' },
      { title: 'Expanded', path: 'layout/expanded', about: 'Shares out the space that is left.' },
      { title: 'Padding', path: 'layout/padding', about: 'Keeps space around a widget.' },
      { title: 'Spacing', path: 'layout/spacing', about: 'A gap of a fixed size.' },
    ],
  },
  {
    title: 'Graphics',
    pages: [
      { title: 'Drawing Primitives', path: 'graphics/primitives', about: 'Rectangles, circles and lines.' },
      { title: 'Colors', path: 'graphics/colors', about: 'The named colors, and how to mix your own.' },
      { title: 'Fonts', path: 'graphics/fonts', about: 'The built-in pixel font and TrueType fonts.' },
    ],
  },
  {
    title: 'Input',
    pages: [
      { title: 'Events', path: 'input/events', about: 'The two ways to respond to the user.' },
      { title: 'Input Handling', path: 'input/input-handling', about: 'Follow the mouse, keys and typed text.' },
      { title: 'Signals and Slots', path: 'input/signals', about: 'Tell other parts of a program that something happened.' },
    ],
  },
  {
    title: 'Core',
    pages: [
      { title: 'Widget System', path: 'core/widget-system', about: 'What a widget does, and how to write your own.' },
      { title: 'Canvas System', path: 'core/canvas-system', about: 'Coordinates, colors and drawing single pixels.' },
      { title: 'Scene Manager', path: 'core/scene-manager', about: 'Split an app into screens and move between them.' },
      { title: 'Input System', path: 'core/input-system', about: 'Read the mouse and keyboard on every frame.' },
    ],
  },
  {
    title: 'Reference',
    pages: [
      { title: 'API Reference', path: 'api-reference', about: 'Every public function and class in Fern 0.1.0.' },
      { title: 'C API (legacy)', path: 'c-docs', about: 'The older C library that came before Fern.' },
    ],
  },
];

export const docPages = docGroups.flatMap((group) => group.pages);

export interface Heading {
  id: string;
  text: string;
  children: Heading[];
}

export interface ParsedDoc {
  html: string;
  title: string;
  headings: Heading[];
}

const copyIcon =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/></svg>';

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

/** Makes the ids of headings. A repeated heading gets a number. */
export const createSlugger = () => {
  const used = new Map<string, number>();
  return (text: string) => {
    const base = text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count ? `${base}-${count}` : base;
  };
};

const loaded = new Map<string, Promise<string>>();

/** Fetches the markdown of a page, once. */
export const loadPage = (path: string) => {
  let page = loaded.get(path);
  if (!page) {
    page = fetch(`/content/${path}.md`).then(async (response) => {
      const text = await response.text();
      // The dev server answers a missing file with the site's own HTML page.
      if (!response.ok || text.startsWith('<!')) throw new Error('missing');
      return text;
    });
    page.catch(() => loaded.delete(path));
    loaded.set(path, page);
  }
  return page;
};

/** Turns a link such as "../input/events.md" on the given page into "/docs/input/events". */
const resolveLink = (href: string, page: string) => {
  if (/^(https?:|mailto:|#|\/)/.test(href)) return href;
  const url = new URL(href, `https://docs/${page}`);
  return `/docs${url.pathname.replace(/\.md$/, '')}${url.hash}`;
};

export const parseDoc = (markdown: string, page: string): ParsedDoc => {
  const headings: Heading[] = [];
  const slug = createSlugger();
  let title = '';

  const marked = new Marked({
    renderer: {
      code({ text, lang }) {
        return `<div class="code-block"><pre tabindex="0"><code>${highlight(text, lang)}</code></pre><button type="button" class="code-block-copy" data-copy aria-label="Copy code">${copyIcon}<span aria-live="polite">Copy</span></button></div>`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const text = plainText(html);
        if (depth === 1 && !title) title = text;
        const id = slug(text);
        if (depth === 2) headings.push({ id, text, children: [] });
        if (depth === 3) headings[headings.length - 1]?.children.push({ id, text, children: [] });
        const anchor = depth === 1 ? '' : `<a class="docs-anchor" href="#${id}" aria-label="Link to ${text.replace(/"/g, '&quot;')}">#</a>`;
        return `<h${depth} id="${id}">${html}${anchor}</h${depth}>`;
      },
      link({ href, title: tooltip, tokens }) {
        const label = this.parser.parseInline(tokens);
        return `<a href="${resolveLink(href, page)}"${tooltip ? ` title="${tooltip}"` : ''}>${label}</a>`;
      },
    },
  });

  const html = marked.parse(markdown, { async: false }) as string;
  return {
    html: html.replace(/<table>/g, '<div class="docs-table"><table>').replace(/<\/table>/g, '</table></div>'),
    title,
    headings,
  };
};
