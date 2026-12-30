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
      images: [pictures["hero-small"], pictures["coach-phones"]].map(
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
    ...features.map((feature) => ({
      url: `${site.url}/features/${feature.slug}`,
      images: [`${site.url}${feature.picture.light.src}`],
    })),
  ];
}
