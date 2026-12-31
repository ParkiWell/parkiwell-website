import type { ReactNode } from "react";
import { PreloadArt } from "@/components/art";
import { Cloth } from "@/components/cloth";
import { CoachStage } from "@/components/coach-stage";
import { clips, pictures } from "@/lib/pictures";

/** The width of the phone, from coach.css. */
const phoneSizes = "(min-width: 76rem) min(36vh, 20rem), 17rem";

/** The blue room around the Motion Coach demonstration. */
export function CoachRoom({
  id,
  labelledBy,
  heading,
  isTop = false,
  children,
}: {
  id?: string;
  labelledBy: string;
  heading: "h2" | "h3";
  /** Whether the room is the first thing on its page. */
  isTop?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`sky coach ${isTop ? "coach--top" : ""}`}
      aria-labelledby={labelledBy}
    >
      {isTop && (
        <PreloadArt picture={clips["arm-raises"].poster} sizes={phoneSizes} />
      )}
      <div className="coach__cloth" aria-hidden="true">
        <Cloth
          picture={pictures["coach-cloth"]}
          align={[1, 0.3]}
        />
      </div>
      <div className="wrap">
        <CoachStage heading={heading} sizes={phoneSizes}>{children}</CoachStage>
      </div>
    </section>
  );
}
