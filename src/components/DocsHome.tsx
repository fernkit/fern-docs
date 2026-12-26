import React from 'react';
import { Link } from 'react-router-dom';
import { SearchButton } from './DocsSearch';
import { docGroups } from '@/lib/docs';
import { examples } from '@/lib/examples';

const [startHere, ...groups] = docGroups;

const DocsHome = () => (
  <div className="docs-home">
    <h1 className="site-title">Documentation</h1>
    <p className="mb-6 mt-4 max-w-xl text-lg leading-relaxed">
      A guide to Fern 0.1.0. The pictures below are small Fern programs, and each one runs on its page with its code.
    </p>
    <SearchButton large />

    <h2>Start here</h2>
    <ul className="docs-start">
      <li>
        <Link to="/quick-start">
          <strong>Quick Start</strong>
          <span>Install Fern on Linux and run a first app.</span>
        </Link>
      </li>
      {startHere.pages.map((page) => (
        <li key={page.path}>
          <Link to={`/docs/${page.path}`}>
            <strong>{page.title}</strong>
            <span>{page.about}</span>
          </Link>
        </li>
      ))}
    </ul>

    {groups.map(({ title, pages }) => {
      const pictures = pages.filter((page) => examples.has(page.path));
      const rest = pages.filter((page) => !examples.has(page.path));
      return (
        <section key={title}>
          <h2>{title}</h2>
          {pictures.length > 0 && (
            <ul className="docs-cards">
              {pictures.map((page) => (
                <li key={page.path}>
                  <Link to={`/docs/${page.path}`}>
                    <img src={`/demo/pictures/${page.path.replace('/', '-')}.png`} alt="" width={320} height={examples.get(page.path)!.height} loading="lazy" />
                    <strong>{page.title}</strong>
                    <span>{page.about}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {rest.length > 0 && (
            <ul className="docs-list">
              {rest.map((page) => (
                <li key={page.path}>
                  <Link to={`/docs/${page.path}`}>{page.title}</Link>
                  <span>{page.about}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    })}
  </div>
);

export default DocsHome;
