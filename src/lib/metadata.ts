import type { Metadata } from "next";
import { site } from "@/lib/site";
import { socialImage } from "@/lib/brand";

/**
 * Keep each page's title, search snippet, canonical URL, and share preview
 * together.
 *
 * The root layout adds the brand to `title`, and Next.js copies the result and
 * the description into the share previews. Leave `title` out for the home page,
 * which uses the layout's default.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const url = new URL(path, site.url).href;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: site.name,
      locale: site.locale,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [{ url: socialImage.url, alt: socialImage.alt }],
    },
  };
}
