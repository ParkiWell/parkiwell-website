import type { MetadataRoute } from "next";
import { icons } from "@/lib/brand";
import { site, themeColor } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    // The site is a website, so a saved shortcut opens in the browser.
    display: "browser",
    background_color: themeColor.light,
    theme_color: themeColor.light,
    icons: [{ src: icons.large, sizes: "512x512", type: "image/png" }],
  };
}
