import { useEffect, useRef, type RefObject } from "react";
import type { Pose } from "@/components/phone";
import { animateInView, isStill, subscribeToMotion } from "@/lib/motion";

/** How far a visitor can turn the phone by dragging it, in degrees. */
const REACH = 58;
/** Movement below this many pixels is a press and not a drag. */
const SLOP = 10;

const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

/**
 * The styles of the moving pieces for a rotation in degrees.
 *
 * Only transforms and opacity change. The browser applies those to finished
 * layers, so nothing on the phone is painted again while it turns.
 */
export const pieces = (turn: number, tilt: number) => ({
  body: `rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`,
  shadow: `translate(${(Math.sin((turn * Math.PI) / 180) * -26).toFixed(1)}%, 3%)`,
  left: clamp(Math.max(0, -turn) / 26, 1).toFixed(3),
  right: clamp(Math.max(0, turn) / 26, 1).toFixed(3),
});

/**
 * Turn a phone with the scroll position, the pointer, and dragging.
 *
 * The rotation follows its target like a damped spring, so every movement
 * starts and ends softly. With reduced motion, only dragging turns it.
 */
export function useTurn(
  ref: RefObject<HTMLElement | null>,
  { turn, tilt = 0, sweep = 0, lean = 1 }: Pose,
) {
  /** The rotation right now. It outlasts a change of pose. */
  const now = useRef({ turn, tilt, turnSpeed: 0, tiltSpeed: 0 });

  useEffect(() => {
    const element = ref.current;
    const piece = (name: string) =>
      element?.querySelector<HTMLElement>(`.phone__${name}`);
    const body = piece("body");
    const shadow = piece("shadow");
    const left = piece("glare--left");
    const right = piece("glare--right");
    if (!element || !body || !shadow || !left || !right) return;
    const at = now.current;
    const pointer = { turn: 0, tilt: 0 };
    const drag = { turn: 0, tilt: 0, x: 0, y: 0, id: -1, moved: false };

    /** From -1 below the window to 1 above it. */
    const progress = () => {
      const { top, height } = element.getBoundingClientRect();
      const middle = top + height / 2;
      const range = (window.innerHeight + height) / 2;
      return clamp((window.innerHeight / 2 - middle) / range, 1);
    };

    const target = () => ({
      turn: clamp(
        turn +
          (isStill() ? 0 : progress() * (sweep / 2)) +
          pointer.turn +
          drag.turn,
        REACH,
      ),
      tilt: clamp(tilt + pointer.tilt + drag.tilt, 26),
    });

    const loop = animateInView(element, (_, elapsed) => {
      const to = target();
      const held = drag.id >= 0;
      const stiffness = held ? 420 : 46;
      const damping = held ? 40 : 11;
      if (isStill()) {
        Object.assign(at, to, { turnSpeed: 0, tiltSpeed: 0 });
      } else {
        at.turnSpeed +=
          ((to.turn - at.turn) * stiffness - at.turnSpeed * damping) * elapsed;
        at.tiltSpeed +=
          ((to.tilt - at.tilt) * stiffness - at.tiltSpeed * damping) * elapsed;
        at.turn += at.turnSpeed * elapsed;
        at.tilt += at.tiltSpeed * elapsed;
      }
      const next = pieces(at.turn, at.tilt);
      body.style.transform = next.body;
      shadow.style.transform = next.shadow;
      left.style.opacity = next.left;
      right.style.opacity = next.right;
      return (
        Math.abs(to.turn - at.turn) > 0.03 ||
        Math.abs(to.tilt - at.tilt) > 0.03 ||
        Math.abs(at.turnSpeed) > 0.1 ||
        Math.abs(at.tiltSpeed) > 0.1
      );
    });

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || isStill() || !lean) return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) / window.innerWidth;
      const y = (event.clientY - box.top - box.height / 2) / window.innerHeight;
      pointer.turn = clamp(x * 26, 13) * lean;
      pointer.tilt = clamp(y * -12, 6) * lean;
      loop.wake();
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
        moved: false,
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      const x = event.clientX - drag.x;
      const y = event.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(x, y) < SLOP) return;
        drag.moved = true;
        element.setPointerCapture(event.pointerId);
        element.toggleAttribute("data-held", true);
      }
      drag.turn = clamp(x * 0.32, REACH * 1.6);
      drag.tilt = clamp(y * -0.12, 20);
      loop.wake();
    };
    const release = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      Object.assign(drag, { id: -1, turn: 0, tilt: 0 });
      element.removeAttribute("data-held");
      loop.wake();
    };
    // The end of a drag is not a press on what is under it.
    const click = (event: MouseEvent) => {
      if (!drag.moved) return;
      event.preventDefault();
      event.stopPropagation();
      drag.moved = false;
    };

    const onMotion = () => {
      pointer.turn = 0;
      pointer.tilt = 0;
      loop.wake();
    };

    loop.wake();

    const motion = subscribeToMotion(onMotion);
    const passive = { passive: true } as const;
    window.addEventListener("scroll", loop.wake, passive);
    window.addEventListener("resize", loop.wake);
    window.addEventListener("pointermove", look, passive);
    element.addEventListener("pointerdown", press);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    element.addEventListener("click", click, true);
    return () => {
      loop.stop();
      motion();
      window.removeEventListener("scroll", loop.wake);
      window.removeEventListener("resize", loop.wake);
      window.removeEventListener("pointermove", look);
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", release);
      element.removeEventListener("pointercancel", release);
      element.removeEventListener("click", click, true);
    };
  }, [ref, turn, tilt, sweep, lean]);
}
