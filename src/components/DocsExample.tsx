import React from 'react';
import { ChevronDown } from 'lucide-react';
import CodeBlock from './CodeBlock';
import { examples } from '@/lib/examples';

/** A Fern program running in the page, with its code. */
const DocsExample = ({ page, title }: { page: string; title: string }) => {
  const [open, setOpen] = React.useState(false);
  const example = examples.get(page);
  if (!example) return null;

  return (
    <figure className="docs-example">
      <iframe
        src={`/demo/examples.html?page=${page}`}
        title={`${title}, running in Fern`}
        style={{ '--height': example.height } as React.CSSProperties}
      />
      <figcaption>
        <span>Running in Fern</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide the code' : 'Show the code'}
          <ChevronDown size={16} aria-hidden className={open ? 'rotate-180' : ''} />
        </button>
      </figcaption>
      {open && <CodeBlock code={example.code} />}
    </figure>
  );
};

export default DocsExample;
