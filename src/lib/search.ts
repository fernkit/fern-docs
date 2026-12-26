import { createSlugger, docGroups, loadPage, type DocPage } from './docs';

interface Section {
  page: DocPage;
  group: string;
  /** Empty for the start of a page. */
  id: string;
  heading: string;
  body: string;
}

export interface SearchResult {
  href: string;
  title: string;
  /** Where the result is, such as "Widgets, Slider". */
  place: string;
  snippet: string;
}

const plain = (line: string) =>
  line.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*|]/g, '').trim();

/** Splits a page at its headings. */
const splitPage = (markdown: string, page: DocPage, group: string): Section[] => {
  const slug = createSlugger();
  const sections: Section[] = [];
  let inCode = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode;
      continue;
    }
    const heading = !inCode && /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const text = plain(heading[2]);
      const id = slug(text);
      const isTitle = heading[1].length === 1 && !sections.length;
      sections.push({ page, group, id: isTitle ? '' : id, heading: isTitle ? page.title : text, body: '' });
    } else if (sections.length) {
      const text = inCode ? line.trim() : plain(line);
      if (text) sections[sections.length - 1].body += `${text} `;
    }
  }
  if (sections[0]) sections[0].body = `${page.about} ${sections[0].body}`;
  return sections;
};

let index: Promise<Section[]> | undefined;

/** Reads every page the first time it is called, which is when the search opens. */
export const loadIndex = () => {
  index ??= Promise.all(
    docGroups.flatMap((group) =>
      group.pages.map((page) =>
        loadPage(page.path)
          .then((text) => splitPage(text, page, group.title))
          .catch((): Section[] => []),
      ),
    ),
  ).then((pages) => pages.flat());
  return index;
};

const score = (section: Section, query: string, words: string[]) => {
  const title = section.page.title.toLowerCase();
  const heading = section.heading.toLowerCase();
  const body = section.body.toLowerCase();
  let total = 0;
  let own = false;
  for (const word of words) {
    const inHeading = heading.includes(word);
    const inBody = body.includes(word);
    if (!inHeading && !inBody && !title.includes(word)) return 0;
    own ||= inHeading || inBody;
    if (inHeading) total += heading.split(/\W+/).includes(word) ? 40 : 25;
    if (inBody) total += 5 + Math.min(body.split(word).length - 2, 5);
    if (title.includes(word)) total += 10;
  }
  if (!own) return 0;
  if (!section.id) total += title === query ? 200 : title.startsWith(query) ? 100 : title.includes(query) ? 60 : 0;
  if (!section.id && words.some((word) => title === word)) total += 40;
  if (heading === query) total += 30;
  return total;
};

const snippet = (body: string, words: string[]) => {
  const lower = body.toLowerCase();
  const at = Math.min(...words.map((word) => lower.indexOf(word)).filter((i) => i >= 0), body.length);
  const start = at === body.length || at < 50 ? 0 : body.indexOf(' ', at - 40) + 1;
  const text = body.slice(start, start + 130).trim();
  return `${start ? '… ' : ''}${text}${body.length > start + 130 ? ' …' : ''}`;
};

export const search = (sections: Section[], query: string): SearchResult[] => {
  const text = query.trim().toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const perPage = new Map<string, number>();
  return sections
    .map((section) => ({ section, points: score(section, text, words) }))
    .filter((match) => match.points > 0)
    .sort((a, b) => b.points - a.points)
    .filter(({ section }) => {
      const count = perPage.get(section.page.path) ?? 0;
      perPage.set(section.page.path, count + 1);
      return count < 3;
    })
    .slice(0, 12)
    .map(({ section }) => ({
      href: `/docs/${section.page.path}${section.id ? `#${section.id}` : ''}`,
      title: section.heading,
      place: section.id ? `${section.group}, ${section.page.title}` : section.group,
      snippet: snippet(section.body, words),
    }));
};
