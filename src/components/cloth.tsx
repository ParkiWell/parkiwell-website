import { Art } from "@/components/art";
import type { Picture } from "@/lib/pictures";

export type ClothProps = {
  picture: Picture;
  /** Which part stays in view when the picture is cropped, from 0 to 1. */
  align?: readonly [number, number];
};

/**
 * The width to choose a file for. The strands are soft, so a phone gets the
 * smallest one, although the picture is wider than its screen.
 */
export const clothSizes = "(min-width: 64rem) 100vw, 22rem";

/** A picture of cloth that fills its container and stays still. */
export function Cloth({ picture, align = [0.5, 0.5] }: ClothProps) {
  return (
    <div
      className="cloth"
      style={{ objectPosition: `${align[0] * 100}% ${align[1] * 100}%` }}
    >
      <Art picture={picture} alt="" sizes={clothSizes} />
    </div>
  );
}
