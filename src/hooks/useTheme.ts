import React from 'react';

type Theme = 'dark' | 'light';

const read = (): Theme => {
  try {
    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

/** Call this before the first render, so the page does not flash in the other theme. */
export const applyTheme = (theme: Theme = read()) => {
  document.documentElement.dataset.theme = theme;
};

export const useTheme = () => {
  const [theme, setTheme] = React.useState(read);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Without storage the choice lasts until the page is closed.
    }
  };
  return { theme, toggle };
};
