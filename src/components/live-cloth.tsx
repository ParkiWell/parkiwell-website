"use client";

import { useEffect, useRef } from "react";
import { Art } from "@/components/art";
import { clothSizes, type ClothProps } from "@/components/cloth";
import {
  animateInView,
  mayMove,
  subscribeToMotion,
  whenNear,
} from "@/lib/motion";
import { readTheme, subscribeToTheme } from "@/lib/theme";
import { startDrawing } from "@/lib/webgl";

/** The grid that carries a touch through the cloth. */
const COLUMNS = 40;
const ROWS = 24;
/** The slow movement needs no more frames than this each second. */
const CALM_RATE = 30;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D picture;
uniform sampler2D push;
uniform vec4 crop;
uniform vec2 rise;
uniform vec4 fall;
uniform vec3 side;
uniform float time;
uniform float life;

// How far the cloth has moved from where it was rendered.
vec2 sway(vec2 p) {
  float slow = sin(p.x * 5.2 + p.y * 2.1 - time * 0.42);
  float fast = sin(p.x * 9.7 - p.y * 3.4 - time * 0.64 + 1.3);
  float drift = sin(p.x * 2.3 + time * 0.25);
  return vec2(drift * 0.005, slow * 0.010 + fast * 0.004) * life;
}

// The same fading edges as the mask of the picture in hero.css.
float shown(vec2 p) {
  float down = p.y < fall.y
    ? mix(1.0, fall.z, clamp((p.y - fall.x) / (fall.y - fall.x), 0.0, 1.0))
    : mix(fall.z, 0.0, clamp((p.y - fall.y) / (fall.w - fall.y), 0.0, 1.0));
  float up = mix(rise.x, 1.0, clamp(p.y / rise.y, 0.0, 1.0));
  float along = clamp((p.x - side.y) / (side.z - side.y), 0.0, 1.0);
  return up * down * mix(side.x, 1.0, along);
}

void main() {
  float part = shown(at);
  if (part <= 0.0) { color = vec4(0.0); return; }
  vec2 p = crop.xy + at * crop.zw;
  vec2 moved = sway(p) + texture(push, at).xy;
  float above = sway(p + vec2(0.0, 0.02)).y + texture(push, at + vec2(0.0, 0.04)).y;
  // A fold catches the light where the cloth bunches together.
  float light = 1.0 + clamp((above - moved.y) * 22.0, -0.22, 0.3);
  color = texture(picture, p - moved) * light * part;
}`;

/**
 * A picture of cloth that drifts slowly and gives way a little to the pointer.
 *
 * The rendered picture is bent on the graphics card, so the light in it stays
 * as it was rendered. A grid of springs carries movement from the pointer and
 * from scrolling. The plain picture stays in place without WebGL, with reduced
 * motion, and until the first frame is ready.
 */
export function LiveCloth({
  picture,
  align: [alignX, alignY] = [0.5, 0.5],
}: ClothProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current;
    const surface = canvas.current;
    if (!box || !surface) return;
    let drawing: ReturnType<typeof startDrawing> = null;
    let ready = false;
    /** From 0 to 1, so that the movement starts and stops gradually. */
    let life = 0;
    let push = new Float32Array(COLUMNS * ROWS * 2);
    let next = new Float32Array(COLUMNS * ROWS * 2);
    const speed = new Float32Array(COLUMNS * ROWS * 2);
    let energy = 0;
    let drawnAt = 0;
    let size = { width: 0, height: 0 };
    let edges = { rise: [1, 0.001], fall: [1, 1, 1, 1.001], side: [1, 0, 1] };
    const area = box.closest("section, header") ?? box;

    const imageOf = (theme: string) =>
      box.querySelector<HTMLImageElement>(`.art--${theme} img`);

    const load = async () => {
      const image = imageOf(readTheme());
      if (!image) return;
      image.loading = "eager";
      await image.decode();
      // The theme may have changed again while this picture was loading.
      if (!drawing || image !== imageOf(readTheme())) return;
      ready = drawing.setImage("picture", image);
      if (!ready) box.removeAttribute("data-live");
      drawnAt = 0;
      loop.wake();
    };

    /** Read the size and the fading edges, which change only with the window. */
    const measure = () => {
      const { width, height } = box.getBoundingClientRect();
      size = { width, height };
      const style = getComputedStyle(box);
      const read = (name: string, otherwise: number) => {
        const value = parseFloat(style.getPropertyValue(name));
        return Number.isNaN(value) ? otherwise : value;
      };
      const part = (name: string, otherwise: number) =>
        read(name, otherwise) / 100;
      const from = part("--fall-from", 100);
      const middle = Math.max(from + 0.001, part("--fall-middle", 100));
      edges = {
        rise: [read("--crown", 1), Math.max(0.001, part("--rise", 0))],
        fall: [
          from,
          middle,
          read("--fall-part", 1),
          Math.max(middle + 0.001, part("--fall-to", 100)),
        ],
        side: [
          read("--side", 1),
          part("--side-from", 8),
          part("--side-to", 52),
        ],
      };
      drawnAt = 0;
    };

    /** Move every point of the grid one step, like a net of springs. */
    const settle = (elapsed: number) => {
      energy = 0;
      const across = COLUMNS * 2;
      for (let index = 0; index < push.length; index++) {
        const column = (index >> 1) % COLUMNS;
        const left = column ? push[index - 2] : 0;
        const right = column < COLUMNS - 1 ? push[index + 2] : 0;
        const up = index >= across ? push[index - across] : 0;
        const down = index < push.length - across ? push[index + across] : 0;
        const pull = (left + right + up + down) / 4 - push[index];
        speed[index] +=
          (pull * 150 - push[index] * 9 - speed[index] * 2.6) * elapsed;
        next[index] = push[index] + speed[index] * elapsed;
        energy = Math.max(energy, Math.abs(next[index]));
      }
      [push, next] = [next, push];
    };

    const touch = (x: number, y: number, alongX: number, alongY: number) => {
      for (let index = 0; index < speed.length; index += 2) {
        const point = index >> 1;
        const awayX = (point % COLUMNS) / (COLUMNS - 1) - x;
        const awayY = Math.floor(point / COLUMNS) / (ROWS - 1) - y;
        const force = Math.exp(-(awayX * awayX + awayY * awayY) / 0.02);
        speed[index] += alongX * force;
        speed[index + 1] += alongY * force;
      }
      energy = 1;
    };

    const loop = animateInView(box, (seconds, elapsed) => {
      if (!drawing || !ready || !size.width) return false;
      const moving = mayMove();
      life += ((moving ? 1 : 0) - life) * Math.min(1, elapsed * 1.6);
      const busy = energy > 0.0004;
      if (busy) settle(elapsed);
      if (!busy && seconds - drawnAt < 1 / CALM_RATE - 0.004)
        return moving || life > 0.004;
      drawnAt = seconds;

      // Crop the picture the way `object-fit: cover` does.
      const wide = size.width / size.height / (picture.width / picture.height);
      const across = Math.min(1, wide);
      const down = Math.min(1, 1 / wide);
      drawing.resize(size.width, size.height, 1);
      drawing.setData("push", push, COLUMNS, ROWS);
      drawing.draw({
        crop: [(1 - across) * alignX, (1 - down) * alignY, across, down],
        ...edges,
        time: [seconds % 3600],
        life: [life],
      });
      box.toggleAttribute("data-live", true);
      return moving || life > 0.004 || busy;
    });

    const begin = () => {
      if (drawing || !mayMove()) return loop.wake();
      drawing = startDrawing(surface, fragment, () => {
        drawing = null;
        ready = false;
        box.removeAttribute("data-live");
      });
      // Without the picture there is nothing to draw, and the page shows it.
      if (drawing) load().catch(() => undefined);
    };

    let last = { x: 0, y: 0, scroll: window.scrollY };
    const limit = (value: number, most: number) =>
      Math.max(-most, Math.min(most, value));
    const follow = (event: Event) => {
      const { clientX, clientY } = event as PointerEvent;
      const { left, top } = box.getBoundingClientRect();
      const x = (clientX - left) / size.width;
      const y = (clientY - top) / size.height;
      if (ready && mayMove()) {
        touch(x, y, limit(x - last.x, 0.04), limit(y - last.y, 0.04) * 1.8);
        loop.wake();
      }
      last = { ...last, x, y };
    };
    const scroll = () => {
      const by = limit(window.scrollY - last.scroll, 90);
      last = { ...last, scroll: window.scrollY };
      if (ready && mayMove()) touch(0.7, 0.5, 0, by * -0.0005);
    };

    measure();
    let motion: (() => void) | undefined;
    const waiting = whenNear(box, () => {
      begin();
      motion = subscribeToMotion(begin);
    });
    const resized = new ResizeObserver(() => {
      measure();
      loop.wake();
    });
    resized.observe(box);
    const themes = subscribeToTheme(() => {
      if (drawing) load().catch(() => undefined);
    });
    const passive = { passive: true } as const;
    area.addEventListener("pointermove", follow, passive);
    window.addEventListener("scroll", scroll, passive);
    return () => {
      waiting();
      loop.stop();
      resized.disconnect();
      themes();
      motion?.();
      area.removeEventListener("pointermove", follow);
      window.removeEventListener("scroll", scroll);
      drawing?.stop();
      box.removeAttribute("data-live");
    };
  }, [picture, alignX, alignY]);

  return (
    <div
      ref={root}
      className="cloth"
      style={{ objectPosition: `${alignX * 100}% ${alignY * 100}%` }}
    >
      <Art picture={picture} alt="" sizes={clothSizes} />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
