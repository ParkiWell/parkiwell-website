import { readFile } from "node:fs/promises";
import path from "node:path";
import { Marked, type Tokens } from "marked";

export type LegalDocument = {
  title: string;
  /** The date in the document. It took effect the day it was last updated. */
  dates: string;
  html: string;
  /** Second level headings, for the table of contents. */
  sections: { id: string; title: string }[];
};

const CONTENT_DIR = path.join(process.cwd(), "src", "content");

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Schemes a link in a legal document is allowed to point at. */
const SAFE_LINK = /^(?:https?:|mailto:|\/|#)/i;

const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * The page inserts the result with `dangerouslySetInnerHTML`, so the renderer
 * accepts only what these documents need:
 *
 *  - Raw HTML in the source is escaped and shown as text.
 *  - Links and images can point to http, https, and mailto addresses, and to
 *    paths on this site. `javascript:` and `data:` addresses are dropped.
 *
 * The files are part of the repository, and no visitor input reaches them.
 */
const renderer = {
  heading(
    this: { parser: { parseInline: (t: Tokens.Generic[]) => string } },
    { depth, text, tokens }: Tokens.Heading,
  ) {
    const id = depth === 2 ? ` id="${headingId(text)}"` : "";
    return `<h${depth}${id}>${this.parser.parseInline(tokens)}</h${depth}>\n`;
  },
  html({ text }: Tokens.HTML | Tokens.Tag) {
    return escapeHtml(text);
  },
  link(
    this: { parser: { parseInline: (t: Tokens.Generic[]) => string } },
    token: Tokens.Link,
  ) {
    const body = this.parser.parseInline(token.tokens);
    if (!SAFE_LINK.test(token.href)) return body;
    const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
    return `<a href="${escapeHtml(token.href)}"${title}>${body}</a>`;
  },
  image(token: Tokens.Image) {
    const alt = escapeHtml(token.text ?? "");
    if (!SAFE_LINK.test(token.href)) return alt;
    return `<img src="${escapeHtml(token.href)}" alt="${alt}" />`;
  },
};

const markdown = new Marked({ gfm: true, async: true, renderer });

/** Where each document of the app is on this site. */
const ROUTES = {
  PRIVACY_POLICY: "/privacy",
  WASHINGTON_HEALTH_DATA_POLICY: "/privacy/washington",
  NEVADA_HEALTH_DATA_POLICY: "/privacy/nevada",
  TERMS_OF_SERVICE: "/terms",
};

/**
 * Load a legal document and render it at build time.
 *
 * The files are copies of the ones in `legal/` in the app repository. Change
 * them there first and copy them here unchanged, so that the app and the site
 * always show the same text.
 */
export async function loadLegalDocument(
  slug: "privacy" | "privacy-washington" | "privacy-nevada" | "terms",
): Promise<LegalDocument> {
  const raw = await readFile(path.join(CONTENT_DIR, `${slug}.md`), "utf8");

  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, "");
  const lines = withoutComments.split("\n");

  const titleLine = lines.find((line) => line.startsWith("# "));
  const title = titleLine ? titleLine.slice(2).trim() : "";

  // The dates are on a line such as "Effective and last updated: July 1, 2027"
  // or "Effective: July 1, 2027. Last updated: July 8, 2027." The page shows
  // that line under the title.
  const dateLines = lines.filter((line) =>
    /^\**(Effective|Last updated)[\w ]*:/i.test(line),
  );
  const dates = dateLines.join(" ").replace(/\*/g, "").trim();

  const body = lines
    .filter((line) => line !== titleLine && !dateLines.includes(line))
    .join("\n")
    // Links between the files become site routes.
    .replace(/\((\w+)\.md\)/g, (link, file) => {
      const route = ROUTES[file as keyof typeof ROUTES];
      if (!route) throw new Error(`${slug}.md links to ${link}`);
      return `(${route})`;
    });

  const html = await markdown.parse(body);

  const sections = [...body.matchAll(/^## (.+)$/gm)].map(([, heading]) => ({
    id: headingId(heading),
    title: heading.replace(/^\d+\.\s*/, ""),
  }));

  return { title, dates, html, sections };
}
