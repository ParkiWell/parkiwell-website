"use client";

import { useEffect, useRef } from "react";
import { Art } from "@/components/art";
import { MARK_PATH, MARK_SIZE, MARK_STROKE } from "@/components/mark";
import {
  animateInView,
  mayMove,
  subscribeToMotion,
  whenNear,
} from "@/lib/motion";
import { pictures } from "@/lib/pictures";
import { readTheme, subscribeToTheme } from "@/lib/theme";
import { startDrawing } from "@/lib/webgl";

/** Width of the map that holds the distance to the middle of each stroke. */
const MAP = 272;
/** The mark fills this part of the map, so rays have room around it. */
const FILL = 0.8;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D map;
uniform vec2 angle;
uniform float pixel;
uniform float dark;

const float TUBE = ${((MARK_STROKE / 2) * 1.12 * (FILL / 1)).toFixed(5)};

mat3 turned() {
  float a = cos(angle.x), b = sin(angle.x), c = cos(angle.y), d = sin(angle.y);
  return mat3(a, 0.0, -b, 0.0, 1.0, 0.0, b, 0.0, a) * mat3(1.0, 0.0, 0.0, 0.0, c, d, 0.0, -d, c);
}

// Distance from a point to the round tubes of the mark.
float shape(vec3 p) {
  vec2 inside = clamp(p.xy, -0.5, 0.5);
  float flat_ = texture(map, inside + 0.5).x + length(p.xy - inside);
  return length(vec2(flat_, p.z)) - TUBE;
}

vec3 facing(vec3 p) {
  vec2 e = vec2(0.006, 0.0);
  return normalize(vec3(
    shape(p + e.xyy) - shape(p - e.xyy),
    shape(p + e.yxy) - shape(p - e.yxy),
    shape(p + e.yyx) - shape(p - e.yyx)));
}

// The room that the pearl reflects: sky, floor, and two long lamps.
vec3 room(vec3 d) {
  float up = -d.y * 0.5 + 0.5;
  vec3 low = mix(vec3(0.52, 0.69, 1.0), vec3(0.20, 0.33, 0.74), dark);
  vec3 high = mix(vec3(1.0), vec3(0.72, 0.85, 1.0), dark);
  vec3 light = mix(low, high, smoothstep(0.1, 0.9, up));
  float key = smoothstep(0.80, 0.95, dot(d, normalize(vec3(-0.55, -0.62, 0.62))));
  float side = smoothstep(0.86, 0.97, dot(d, normalize(vec3(0.88, 0.05, 0.42))));
  return light + key * vec3(1.0) * 1.15 + side * vec3(0.55, 0.93, 1.0) * mix(0.55, 1.0, dark);
}

void main() {
  mat3 turn = turned();
  vec3 eye = turn * vec3((at - 0.5) * 1.12, 1.6);
  vec3 ray = turn * normalize(vec3((at - 0.5) * 0.12, -1.0));
  // Skip the empty space in front of the mark.
  float along = 1.0;
  float nearest = 1.0;
  float gone = 0.0;
  for (int i = 0; i < 60; i++) {
    float away = shape(eye + ray * along);
    nearest = min(nearest, away);
    if (away < 0.0006 || along > 2.3) break;
    along += away * 0.86;
  }
  float cover = 1.0 - smoothstep(0.0, pixel * 1.4, nearest);
  if (cover <= 0.0) { color = vec4(0.0); return; }

  vec3 p = eye + ray * along;
  // The light stays in place while the mark turns, so go back to the page.
  vec3 n = facing(p) * turn;
  vec3 v = ray * turn;
  float edge = pow(1.0 - max(0.0, dot(n, -v)), 3.0);
  vec3 soft = room(n);
  vec3 sharp = room(reflect(v, n));
  vec3 pearl = mix(vec3(0.94, 0.97, 1.0), vec3(0.76, 0.86, 1.0), dark);
  // Thin layers in a pearl shift its color with the angle.
  vec3 sheen = 0.5 + 0.5 * cos(6.28 * (vec3(0.62, 0.50, 0.36) + dot(n, -v) * 0.75));
  vec3 lit = pearl * (soft * 0.74 + 0.16);
  lit += sharp * (0.10 + 0.55 * edge) + sheen * vec3(0.05, 0.09, 0.13);
  lit = mix(lit, vec3(0.62, 0.92, 1.0), edge * 0.35);
  // Where tubes come close together, less light gets in.
  float open = clamp(shape(p + n * 0.05) / 0.05, 0.0, 1.0);
  lit *= 0.72 + 0.28 * open;
  color = vec4(min(lit, 1.0) * cover, cover);
}`;

/**
 * Measure how far each point of the map is from the middle of the nearest
 * stroke. The mark has strokes of one width, so this distance describes round
 * tubes completely, and the shader needs no model file.
 */
function measure() {
  const paper = document.createElement("canvas");
  paper.width = MAP;
  paper.height = MAP;
  const pen = paper.getContext("2d", { willReadFrequently: true });
  if (!pen) return null;
  const { x, y, size } = MARK_SIZE;
  const scale = (MAP * FILL) / size;
  pen.translate(MAP / 2, MAP / 2);
  pen.scale(scale, scale);
  pen.translate(-(x + size / 2), -(y + size / 2));
  pen.fill(new Path2D(MARK_PATH));
  const ink = pen.getImageData(0, 0, MAP, MAP).data;

  const far = 1e6;
  const outside = new Float32Array(MAP * MAP);
  const inside = new Float32Array(MAP * MAP);
  for (let index = 0; index < outside.length; index++) {
    // Partly covered pixels place the outline between pixel centers.
    const part = ink[index * 4 + 3] / 255;
    outside[index] =
      part >= 1 ? 0 : part > 0 ? Math.max(0, 0.5 - part) ** 2 : far;
    inside[index] =
      part <= 0 ? 0 : part < 1 ? Math.max(0, part - 0.5) ** 2 : far;
  }
  spread(outside);
  spread(inside);

  const half = (MARK_STROKE * MAP * FILL) / 2;
  const data = new Float32Array(MAP * MAP * 2);
  for (let index = 0; index < outside.length; index++) {
    const signed = Math.sqrt(outside[index]) - Math.sqrt(inside[index]);
    data[index * 2] = Math.max(0, signed + half) / MAP;
  }
  return smooth(data);
}

/** Blur the map slightly, because the light shows every step between pixels. */
function smooth(data: Float32Array) {
  const weights = [0.06, 0.24, 0.4, 0.24, 0.06];
  for (const step of [2, MAP * 2]) {
    const source = data.slice();
    for (let index = 0; index < data.length; index += 2) {
      let sum = 0;
      for (let tap = -2; tap <= 2; tap++) {
        const from = index + tap * step;
        const inside = from >= 0 && from < data.length;
        sum += weights[tap + 2] * source[inside ? from : index];
      }
      data[index] = sum;
    }
  }
  return data;
}

/** Turn a grid of squared distances into the nearest one for every point. */
function spread(grid: Float32Array) {
  const line = new Float32Array(MAP);
  const place = new Int16Array(MAP);
  const limit = new Float32Array(MAP + 1);
  const pass = (start: number, step: number) => {
    for (let i = 0; i < MAP; i++) line[i] = grid[start + i * step];
    let last = 0;
    place[0] = 0;
    limit[0] = -Infinity;
    limit[1] = Infinity;
    for (let i = 1; i < MAP; i++) {
      let cross: number;
      do {
        const from = place[last];
        cross = (line[i] + i * i - line[from] - from * from) / (2 * (i - from));
      } while (cross <= limit[last] && --last >= 0);
      last++;
      place[last] = i;
      limit[last] = cross;
      limit[last + 1] = Infinity;
    }
    last = 0;
    for (let i = 0; i < MAP; i++) {
      while (limit[last + 1] < i) last++;
      grid[start + i * step] = (i - place[last]) ** 2 + line[place[last]];
    }
  };
  for (let column = 0; column < MAP; column++) pass(column, MAP);
  for (let row = 0; row < MAP; row++) pass(row * MAP, 1);
}

/**
 * The mark as a pearl object. It sways slowly, looks toward the pointer, and
 * spins when it is dragged or pressed. The rendered picture stays in its place
 * where WebGL is missing or motion is off.
 */
export function LiveMark({ sizes }: { sizes: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current;
    const surface = canvas.current;
    if (!box || !surface) return;
    let drawing: ReturnType<typeof startDrawing> = null;
    const area = box.closest("section") ?? box;
    const look = { x: 0, y: 0 };
    const now = { x: -0.9, y: 0.1, speedX: 0, speedY: 0 };
    const drag = { id: -1, x: 0, y: 0, moved: false };
    /** Whole turns that a spin has added, so it ends facing forward. */
    let rounds = 0;
    let sway = 0;
    let drawnAt = 0;

    const loop = animateInView(box, (seconds, elapsed) => {
      if (!drawing) return false;
      const moving = mayMove();
      sway += ((moving ? 1 : 0) - sway) * Math.min(1, elapsed * 1.6);
      const held = drag.id >= 0;
      if (!held) {
        const full = Math.PI * 2;
        const toX =
          rounds * full + look.x + Math.sin(seconds * 0.5) * 0.24 * sway;
        const toY = look.y + Math.sin(seconds * 0.37 + 1) * 0.07 * sway;
        now.speedX += ((toX - now.x) * 9 - now.speedX * 3.4) * elapsed;
        now.speedY += ((toY - now.y) * 14 - now.speedY * 4.6) * elapsed;
        now.x += now.speedX * elapsed;
        now.y += now.speedY * elapsed;
      }
      // A display that refreshes faster gains nothing from more frames here.
      if (seconds - drawnAt < 1 / 60 - 0.004) return true;
      drawnAt = seconds;
      const { width, height } = box.getBoundingClientRect();
      if (!width) return true;
      drawing.resize(width, height, 2);
      drawing.draw({
        angle: [now.x, now.y],
        pixel: [1.12 / surface.width],
        dark: [readTheme() === "dark" ? 1 : 0],
      });
      box.toggleAttribute("data-live", true);
      return (
        moving || held || Math.abs(now.speedX) + Math.abs(now.speedY) > 0.002
      );
    });

    const begin = () => {
      if (!drawing && mayMove()) {
        const map = measure();
        drawing =
          map &&
          startDrawing(surface, fragment, () => {
            drawing = null;
            box.removeAttribute("data-live");
          });
        if (map) drawing?.setData("map", map, MAP, MAP);
      }
      loop.wake();
    };

    const lean = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !mayMove()) return;
      const { left, top, width, height } = box.getBoundingClientRect();
      const away = (value: number, limit: number) =>
        Math.max(-limit, Math.min(limit, value));
      look.x = away(
        ((event.clientX - left - width / 2) / window.innerWidth) * 1.5,
        0.62,
      );
      look.y = away(
        ((event.clientY - top - height / 2) / window.innerHeight) * -0.8,
        0.36,
      );
      loop.wake();
    };
    const press = (event: PointerEvent) => {
      if (event.button !== 0 || !drawing) return;
      box.setPointerCapture(event.pointerId);
      Object.assign(drag, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      });
      now.speedX = 0;
      now.speedY = 0;
      loop.wake();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      const alongX = (event.clientX - drag.x) * 0.012;
      const alongY = (event.clientY - drag.y) * -0.008;
      drag.moved ||= Math.abs(alongX) + Math.abs(alongY) > 0.03;
      now.x += alongX;
      now.y = Math.max(-0.7, Math.min(0.7, now.y + alongY));
      // Keep some of the speed, so that letting go throws the mark.
      now.speedX = now.speedX * 0.6 + alongX * 60 * 0.4;
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const release = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      drag.id = -1;
      const full = Math.PI * 2;
      if (!drag.moved) rounds += 1;
      else rounds = Math.round((now.x + now.speedX * 0.45) / full);
      loop.wake();
    };

    let motion: (() => void) | undefined;
    const waiting = whenNear(box, () => {
      begin();
      motion = subscribeToMotion(begin);
    });
    // A resting mark draws nothing, so a new theme has to ask for a frame.
    const themes = subscribeToTheme(loop.wake);
    const passive = { passive: true } as const;
    area.addEventListener("pointermove", lean as EventListener, passive);
    box.addEventListener("pointerdown", press);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", release);
    box.addEventListener("pointercancel", release);
    return () => {
      waiting();
      loop.stop();
      motion?.();
      themes();
      area.removeEventListener("pointermove", lean as EventListener);
      box.removeEventListener("pointerdown", press);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", release);
      box.removeEventListener("pointercancel", release);
      drawing?.stop();
      box.removeAttribute("data-live");
    };
  }, []);

  return (
    <div ref={root} className="live-mark" aria-hidden="true">
      <Art picture={pictures.mark} alt="" sizes={sizes} />
      <canvas ref={canvas} />
    </div>
  );
}
