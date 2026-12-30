import type { LegalDocument } from "@/lib/legal";

export function LegalPage({ document }: { document: LegalDocument }) {
  const contents = (
    <ol>
      {document.sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`}>{section.title}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <article>
      <header className="page-top page-top--quiet">
        <div className="wrap">
          <h1 className="title-large max-w-[16ch]">{document.title}</h1>
          {document.effective && (
            <p className="body mt-6">
              Effective and last updated {document.effective}
            </p>
          )}
        </div>
      </header>
      <div className="wrap legal">
        <nav aria-label="On this page" className="legal__contents">
          <h2>On this page</h2>
          {contents}
        </nav>
        <details className="legal__menu">
          <summary>On this page</summary>
          <nav aria-label="On this page">{contents}</nav>
        </details>
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: document.html }}
        />
      </div>
    </article>
  );
}
