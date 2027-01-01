import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { features } from "@/content/features";
import { pictures } from "@/lib/pictures";

export default function sitemap(): MetadataRoute.Sitemap {
  // A rebuild is not a content update. Omit lastmod until dates are maintained
  // with the content, rather than claiming every page changed on every deploy.
  return [
    {
      url: `${site.url}/`,
      images: [pictures["app-home"], pictures["exercise-peak"]].map(
        (picture) => `${site.url}${picture.light.src}`,
      ),
    },
    ...[
      "/features",
      "/support",
      "/privacy",
      "/privacy/washington",
      "/privacy/nevada",
      "/terms",
    ].map((route) => ({
      url: `${site.url}${route}`,
    })),
    ...Object.values(features).map(({ path, picture }) => ({
      url: `${site.url}${path}`,
      images: [`${site.url}${picture.light.src}`],
    })),
  ];
}
