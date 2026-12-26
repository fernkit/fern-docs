import React from 'react';
import type { ParsedDoc } from '@/lib/docs';

/** Returns the id of the heading of the part that is being read. */
export const useCurrentHeading = (doc?: ParsedDoc) => {
  const [current, setCurrent] = React.useState<string>();

  React.useEffect(() => {
    if (!doc) return;
    const headings = [...document.querySelectorAll<HTMLElement>('.docs h2[id], .docs h3[id]')];
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top < 120);
      const last = atEnd && passed.length ? headings.filter((heading) => heading.getBoundingClientRect().top < window.innerHeight) : passed;
      setCurrent(last[last.length - 1]?.id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [doc]);

  return current;
};
