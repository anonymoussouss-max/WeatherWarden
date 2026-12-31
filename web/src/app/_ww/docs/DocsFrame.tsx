import Link from "next/link";
import type { ReactNode } from "react";
import { DOCS, type DocSlug } from "@/lib/ww/docs";
import "./docs.css";

/**
 * The frame every docs page sits in: the page header, a small list of the docs pages with the current one marked, the body, and previous and
 * next links at the bottom, all built from DOCS (the one list of docs pages, in reading order). The hub passes no `current` and gets no links.
 */
export default function DocsFrame({ header, current, children }: { header: ReactNode; current?: DocSlug; children: ReactNode }) {
  const at = current ? DOCS.findIndex((d) => d.slug === current) : -1;
  const prev = at > 0 ? DOCS[at - 1] : null;
  const next = at >= 0 && at < DOCS.length - 1 ? DOCS[at + 1] : null;
  return (
    <div className="ww-docs">
      {header}
      {at >= 0 ? (
        <nav className="ww-docsnav" aria-label="Docs pages" data-testid="docs-nav">
          <ul>
            {DOCS.map((d) => (
              <li key={d.slug}>
                {d.slug === current ? (
                  <span className="ww-docsnav__item ww-docsnav__item--current" aria-current="page">
                    {d.title}
                  </span>
                ) : (
                  <Link className="ww-docsnav__item" href={`/docs/${d.slug}`}>
                    {d.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {children}
      {prev || next ? (
        <nav className="ww-docspager" aria-label="Previous and next docs page" data-testid="docs-pager">
          {prev ? (
            <Link href={`/docs/${prev.slug}`} rel="prev" className="ww-docspager__link ww-docspager__link--prev">
              <span className="ww-docspager__dir">previous</span>
              <span className="ww-docspager__title">{prev.title}</span>
            </Link>
          ) : null}
          {next ? (
            <Link href={`/docs/${next.slug}`} rel="next" className="ww-docspager__link ww-docspager__link--next">
              <span className="ww-docspager__dir">next</span>
              <span className="ww-docspager__title">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
