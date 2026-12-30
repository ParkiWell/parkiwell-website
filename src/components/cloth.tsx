import { Art } from "@/components/art";
import type { Picture } from "@/lib/pictures";

export type ClothProps = {
  picture: Picture;
  sizes: string;
  /** Which part stays in view when the picture is cropped, from 0 to 1. */
  align?: readonly [number, number];
};

/** A picture of cloth that fills its container and stays still. */
export function Cloth({ picture, sizes, align = [0.5, 0.5] }: ClothProps) {
  return (
    <div
      className="cloth"
      style={{ objectPosition: `${align[0] * 100}% ${align[1] * 100}%` }}
    >
      <Art picture={picture} alt="" sizes={sizes} />
    </div>
  );
}
