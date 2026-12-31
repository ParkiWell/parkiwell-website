import { useEffect, type RefObject } from "react";
import { animateInView, isStill, subscribeToMotion } from "@/lib/motion";

/** How far the phone turns toward the pointer, in degrees. */
const LEAN = { turn: 9, tilt: 4 };
/** How far a visitor can turn it by dragging. */
const REACH = { turn: 26, tilt: 10 };
/** The phone stands upright again after the pointer has rested this long. */
const IDLE = 1400;
/** Movement below this many pixels is a press and not a drag. */
const SLOP = 10;

const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

/**
 * Turn a phone toward the pointer and with a drag. It always comes back to
 * standing upright.
 *
 * The rotation follows its target like a damped spring, so every movement
 * starts and ends softly. While the pointer is over the phone it stands still,
 * because the buttons on its screen have to stay where they are. A finger
 * turns it only by dragging, and with reduced motion only a drag turns it.
 */
export function useTurn(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    const frame = element?.querySelector<HTMLElement>(".phone__frame");
    const face = element?.querySelector<HTMLElement>(".phone__face");
    const shadow = element?.querySelector<HTMLElement>(".phone__shadow");
    const glass = element?.querySelector<HTMLElement>(".phone__glass");
    const area = element?.closest("section");
    if (!element || !frame || !face || !shadow || !glass || !area) return;
    const at = { turn: 0, tilt: 0, turnSpeed: 0, tiltSpeed: 0 };
    const to = { turn: 0, tilt: 0 };
    const drag = { x: 0, y: 0, id: -1, moved: false };
    let idle = 0;

    /**
     * Only transforms and opacity change. The browser applies those to finished
     * layers, so nothing on the phone is painted again while it turns.
     */
    const pose = () => {
      const isUpright = at.turn === 0 && at.tilt === 0;
      // The phone turns around its middle, which is half its depth behind the
      // front. The front is drawn after the sides and always covers them.
      const turned = `var(--view) translateZ(calc(var(--phone) * var(--depth) / -2)) rotateX(${at.tilt.toFixed(2)}deg) rotateY(${at.turn.toFixed(2)}deg)`;
      frame.style.transform = isUpright ? "" : turned;
      face.style.transform = isUpright
        ? ""
        : `${turned} translateZ(calc(var(--phone) * var(--depth) / 2))`;
      shadow.style.transform = isUpright
        ? ""
        : `translateX(${(-0.35 * at.turn).toFixed(2)}%)`;
      glass.style.opacity = isUpright
        ? ""
        : (1 - clamp(at.turn / 40, 0.6)).toFixed(3);
    };

    const loop = animateInView(element, (_, elapsed) => {
      const isHeld = drag.id >= 0;
      const stiffness = isHeld ? 420 : 46;
      const damping = isHeld ? 40 : 12;
      let isMoving = false;
      if (!isStill()) {
        for (const [axis, speed] of [
          ["turn", "turnSpeed"],
          ["tilt", "tiltSpeed"],
        ] as const) {
          at[speed] +=
            ((to[axis] - at[axis]) * stiffness - at[speed] * damping) * elapsed;
          at[axis] += at[speed] * elapsed;
          isMoving ||=
            Math.abs(to[axis] - at[axis]) > 0.03 || Math.abs(at[speed]) > 0.1;
        }
      }
      // The last step lands exactly on the target.
      if (!isMoving) Object.assign(at, to, { turnSpeed: 0, tiltSpeed: 0 });
      pose();
      return isMoving;
    });

    const aim = (turn: number, tilt: number) => {
      Object.assign(to, { turn, tilt });
      loop.wake();
    };
    const rest = () => {
      window.clearTimeout(idle);
      if (drag.id < 0) aim(0, 0);
    };

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || drag.id >= 0 || isStill()) return;
      if (element.contains(event.target as Node)) return rest();
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) / window.innerWidth;
      const y = (event.clientY - box.top - box.height / 2) / window.innerHeight;
      aim(clamp(x * 20, LEAN.turn), clamp(y * -8, LEAN.tilt));
      window.clearTimeout(idle);
      idle = window.setTimeout(rest, IDLE);
    };

    const press = (event: PointerEvent) => {
      // A swipe ends without a click, so its state is still here.
      drag.moved = false;
      // A press on a button never becomes a drag. A finger that shakes moves
      // several pixels, and the press still has to count.
      const onControl = (event.target as Element).closest("button, a");
      if (event.button !== 0 || onControl) return;
      Object.assign(drag, {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId,
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      // The button was released where the page could not see it.
      if (event.buttons === 0) return release(event);
      const x = event.clientX - drag.x;
      const y = event.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(x, y) < SLOP) return;
        drag.moved = true;
        element.setPointerCapture(event.pointerId);
        element.toggleAttribute("data-held", true);
      }
      aim(clamp(x * 0.2, REACH.turn), clamp(y * -0.08, REACH.tilt));
    };
    const release = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      drag.id = -1;
      element.removeAttribute("data-held");
      rest();
    };
    // The end of a drag is not a press on what is under it.
    const click = (event: MouseEvent) => {
      if (!drag.moved) return;
      event.preventDefault();
      event.stopPropagation();
      drag.moved = false;
    };

    const motion = subscribeToMotion(rest);
    area.addEventListener("pointermove", look, { passive: true });
    area.addEventListener("pointerleave", rest);
    element.addEventListener("pointerdown", press);
    element.addEventListener("pointermove", move);
    // The pointer can leave the phone before the drag starts, so the end of a
    // press is heard everywhere.
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    element.addEventListener("click", click, true);
    return () => {
      window.clearTimeout(idle);
      loop.stop();
      motion();
      area.removeEventListener("pointermove", look);
      area.removeEventListener("pointerleave", rest);
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      element.removeEventListener("click", click, true);
    };
  }, [ref]);
}
