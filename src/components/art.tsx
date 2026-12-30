import { preload } from "react-dom";
import type { Picture, PictureFiles } from "@/lib/pictures";

/**
 * A picture from the manifest, in the version for the current theme.
 *
 * The files are encoded ahead of time at fixed widths, so this uses the
 * browser's own `picture` element and not the framework's image optimizer.
 * Every image is lazy, including the first one, because that is what keeps the
 * other theme's version from being downloaded. Use `PreloadArt` for a picture
 * at the top of a page.
 */
export function Art({
  picture,
  alt,
  sizes,
  className = "",
}: {
  picture: Picture;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const { light, dark, width, height, radius } = picture;
  const version = (files: PictureFiles, theme?: "light" | "dark") => (
    <picture className={theme && `art--${theme}`}>
      <source type="image/avif" srcSet={files.avif} sizes={sizes} />
      <source type="image/webp" srcSet={files.webp} sizes={sizes} />
      <img
        src={files.src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );

  return (
    <div
      className={`art ${className}`}
      style={radius ? { borderRadius: radius } : undefined}
      data-themed-art={dark ? "" : undefined}
    >
      {dark ? (
        <>
          {version(light, "light")}
          {version(dark, "dark")}
        </>
      ) : (
        version(light)
      )}
    </div>
  );
}

/**
 * Ask for a picture before the browser has laid out the page.
 *
 * `media` narrows the request to the screens that show the picture. The theme
 * is taken from the system setting, because a stored choice is not known yet.
 */
export function PreloadArt({
  picture,
  sizes,
  media,
}: {
  picture: Picture;
  sizes: string;
  media?: string;
}) {
  const versions = picture.dark
    ? ([
        ["light", picture.light],
        ["dark", picture.dark],
      ] as const)
    : ([[null, picture.light]] as const);

  for (const [theme, files] of versions) {
    const conditions = [
      media,
      theme && `(prefers-color-scheme: ${theme})`,
    ].filter(Boolean);
    preload(files.avif.split(" ")[0], {
      as: "image",
      type: "image/avif",
      imageSrcSet: files.avif,
      imageSizes: sizes,
      fetchPriority: "high",
      media: conditions.length ? conditions.join(" and ") : undefined,
    });
  }
  return null;
}
