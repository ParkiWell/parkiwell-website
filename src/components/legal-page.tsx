import Link from "next/link";
import type { ReactNode } from "react";
import { LegalContents } from "@/components/legal-contents";
import type { LegalDocument } from "@/lib/legal";
import { footerGroups } from "@/lib/site";

const policies = footerGroups[2].links;

export function LegalPage({
  document,
  path,
  children,
}: {
  document: LegalDocument;
  path: (typeof policies)[number]["href"];
  /** Links to the parts that visitors most often look for. */
  children?: ReactNode;
}) {
  return (
    <article className="wrap legal">
      <header>
        <h1 className="doc-title">{document.title}</h1>
        {document.dates && <p className="legal__dates">{document.dates}</p>}
        {children}
      </header>
      <LegalContents sections={document.sections} />
      <div className="legal__text">
        <div
          className="prose prose--legal"
          dangerouslySetInnerHTML={{ __html: document.html }}
        />
        <nav aria-labelledby="policies-title" className="legal__related">
          <h2 id="policies-title" className="heading">
            Related policies
          </h2>
          <ul>
            {policies
              .filter(({ href }) => href !== path)
              .map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="link">
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}
