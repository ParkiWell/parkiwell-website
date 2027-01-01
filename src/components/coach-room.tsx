import type { ReactNode } from "react";
import { PreloadArt } from "@/components/art";
import { Cloth } from "@/components/cloth";
import { phoneWidth } from "@/components/phone";
import { session } from "@/content/session";
import { pictures } from "@/lib/pictures";

/** The blue room around the Motion Coach demonstration. */
export function CoachRoom({
  id,
  labelledBy,
  isTop = false,
  children,
}: {
  id?: string;
  labelledBy: string;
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
        <PreloadArt picture={session.exercise.poster} sizes={phoneWidth} />
      )}
      <div className="coach__cloth" aria-hidden="true">
        <Cloth picture={pictures["coach-cloth"]} align={[1, 0.3]} />
      </div>
      <div className="wrap">{children}</div>
    </section>
  );
}
