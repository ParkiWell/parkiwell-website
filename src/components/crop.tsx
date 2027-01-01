import { Art } from "@/components/art";
import type { Picture } from "@/lib/pictures";

/** Capture pixels in one point of a phone's screen. */
const DENSITY = 3;

/**
 * A part of the app, never larger than it is on a phone.
 *
 * Every crop has the same scale, so the app's text has one size throughout the
 * site.
 */
export function Crop({
  picture,
  alt,
  className = "",
}: {
  picture: Picture;
  alt: string;
  className?: string;
}) {
  const width = Math.round(picture.width / DENSITY);
  return (
    <div
      className={`crop ${picture.isPage ? "crop--page" : ""} ${className}`}
      style={{ maxWidth: width, borderRadius: picture.radius }}
    >
      <Art
        picture={picture}
        alt={alt}
        sizes={`(min-width: 28rem) ${width}px, 92vw`}
      />
    </div>
  );
}
