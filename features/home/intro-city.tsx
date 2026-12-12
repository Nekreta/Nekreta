"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * The intro scene: modern glass buildings along a quay at dusk, seen from a
 * wooden pier across the water. The windows start dark, then the flats light
 * up one by one and the people inside go about their evening. The lights are
 * mirrored in the rippling water below.
 *
 * Drawn on a canvas, so no images are needed. People who prefer less motion
 * still see the lights come on (a slow fade), but nobody moves and the water
 * lies still.
 */

type RoomKind = "tv" | "walk" | "dinner" | "kitchen" | "reading" | "empty";

type Room = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: RoomKind;
  /** Seconds after start when the light comes on; Infinity stays dark. */
  on: number;
  tone: [number, number, number];
  brightness: number;
  phase: number;
  speed: number;
};

type Lamp = { x: number; y: number; on: number };

type Scene = {
  width: number;
  height: number;
  /** Where the water starts. */
  waterTop: number;
  /** Sky and the glass of every facade, drawn once. */
  backdrop: HTMLCanvasElement;
  /** Window frames, building frames, the quay and parked cars, drawn over the rooms. */
  frames: HTMLCanvasElement;
  /** The wooden pier in the foreground, drawn last. */
  pier: HTMLCanvasElement;
  rooms: Room[];
  lamps: Lamp[];
};

const LIGHT_IN_SECONDS = 10;

/** Small seeded random, so the quay looks the same on every visit. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WARM: [number, number, number][] = [
  [255, 196, 128],
  [255, 180, 104],
  [255, 214, 160],
  [248, 226, 188],
];
const TV: [number, number, number] = [190, 210, 255];

function pickKind(r: number): RoomKind {
  if (r < 0.22) return "tv";
  if (r < 0.42) return "walk";
  if (r < 0.56) return "dinner";
  if (r < 0.7) return "kitchen";
  if (r < 0.82) return "reading";
  return "empty";
}

function layer(width: number, height: number, dpr: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  return { canvas, ctx };
}

type Facade = "glass" | "framed" | "panels" | "concrete";

function buildScene(width: number, height: number, dpr: number): Scene {
  const rand = random(20270201);
  const back = layer(width, height, dpr);
  const front = layer(width, height, dpr);
  const deck = layer(width, height, dpr);
  const rooms: Room[] = [];
  const lamps: Lamp[] = [];

  const quayTop = Math.round(height * 0.6);
  const quayHeight = Math.max(10, height * 0.025);
  const waterTop = quayTop + quayHeight;
  const floorHeight = Math.max(22, Math.min(36, height / 26));
  const pane = floorHeight * 0.62;

  // Dusk sky: deep blue above, a warm glow low on the left like the sun just set.
  {
    const ctx = back.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, quayTop);
    sky.addColorStop(0, "#070b14");
    sky.addColorStop(0.55, "#1a2233");
    sky.addColorStop(1, "#3b3f4a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * 0.28, quayTop * 0.95, 10, width * 0.28, quayTop * 0.95, width * 0.55);
    glow.addColorStop(0, "rgba(232, 186, 120, 0.45)");
    glow.addColorStop(0.4, "rgba(190, 150, 110, 0.15)");
    glow.addColorStop(1, "rgba(190, 150, 110, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, quayTop);
    // Soft clouds.
    for (let i = 0; i < 26; i++) {
      const cx = rand() * width;
      const cy = rand() * quayTop * 0.75;
      const r = 60 + rand() * 180;
      const cloud = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const tint = cy > quayTop * 0.45 ? "150, 140, 130" : "90, 100, 120";
      cloud.addColorStop(0, `rgba(${tint}, ${0.1 + rand() * 0.1})`);
      cloud.addColorStop(1, `rgba(${tint}, 0)`);
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.8, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The buildings along the quay, from edge to edge.
  const order: Facade[] = ["concrete", "framed", "panels", "glass", "framed", "concrete", "panels", "glass"];
  let x = -40;
  let index = 0;
  while (x < width + 40) {
    const kind = order[index % order.length]!;
    index++;
    const floors = kind === "concrete" ? 5 + Math.floor(rand() * 3) : 6 + Math.floor(rand() * 4);
    const groundFloor = floorHeight * 1.3;
    const top = quayTop - groundFloor - floors * floorHeight;
    const columns = kind === "framed" ? 7 + Math.floor(rand() * 4) : 12 + Math.floor(rand() * 14);
    const w = columns * pane;
    const b = back.ctx;
    const f = front.ctx;

    if (kind === "concrete") {
      // An older grey office block with punched windows.
      b.fillStyle = "#5a5e64";
      b.fillRect(x, top, w, quayTop - top);
      const shade = b.createLinearGradient(x, top, x + w, top);
      shade.addColorStop(0, "rgba(0, 0, 0, 0.1)");
      shade.addColorStop(1, "rgba(0, 0, 0, 0.45)");
      b.fillStyle = shade;
      b.fillRect(x, top, w, quayTop - top);
      f.fillStyle = "#62666c";
      f.fillRect(x - 2, top - 4, w + 4, 4);
    } else {
      // Glass that reflects the sky: lighter at the top, darker lower down.
      const glass = b.createLinearGradient(0, top, 0, quayTop);
      glass.addColorStop(0, kind === "panels" ? "#3d4a5a" : "#55657a");
      glass.addColorStop(1, "#17202b");
      b.fillStyle = glass;
      b.fillRect(x, top, w, quayTop - top);
      // Patches where the glass catches the bright sky.
      for (let i = 0; i < 6; i++) {
        const px = x + rand() * w;
        const py = top + rand() * (quayTop - top) * 0.7;
        const r = 20 + rand() * 60;
        const sheen = b.createRadialGradient(px, py, 0, px, py, r);
        sheen.addColorStop(0, "rgba(200, 210, 225, 0.18)");
        sheen.addColorStop(1, "rgba(200, 210, 225, 0)");
        b.fillStyle = sheen;
        b.fillRect(px - r, py - r, r * 2, r * 2);
      }
    }

    // Rooms behind the windows, floor by floor.
    for (let floor = 0; floor < floors; floor++) {
      const fy = top + floor * floorHeight;
      let c = 0;
      while (c < columns) {
        const span = kind === "concrete" ? 1 : Math.min(columns - c, 2 + Math.floor(rand() * 2));
        const rx = x + c * pane;
        const rw = span * pane;
        const inset = kind === "concrete" ? pane * 0.22 : 1;
        const opaque = kind === "panels" && rand() < 0.22;
        if (opaque) {
          // Solid grey panels between the glass, as in the dark buildings by the water.
          b.fillStyle = rand() < 0.5 ? "#2c333c" : "#3a424c";
          b.fillRect(rx, fy, rw, floorHeight);
        } else {
          if (kind === "concrete") {
            b.fillStyle = "#151a21";
            b.fillRect(rx + inset, fy + floorHeight * 0.22, rw - inset * 2, floorHeight * 0.58);
          }
          const lit = rand() < 0.55;
          const kindRoll = rand();
          rooms.push({
            x: rx + inset,
            y: kind === "concrete" ? fy + floorHeight * 0.22 : fy + 2,
            w: rw - inset * 2,
            h: kind === "concrete" ? floorHeight * 0.58 : floorHeight - 3,
            kind: pickKind(kindRoll),
            on: lit ? 0.6 + rand() * LIGHT_IN_SECONDS : Infinity,
            tone: kindRoll < 0.22 ? TV : WARM[Math.floor(rand() * WARM.length)]!,
            brightness: 0.55 + rand() * 0.45,
            phase: rand() * Math.PI * 2,
            speed: 0.12 + rand() * 0.18,
          });
        }
        c += span;
      }
    }

    // Window frames on top: thin mullions, floor slabs, and the bold frames.
    if (kind !== "concrete") {
      f.fillStyle = "rgba(8, 11, 16, 0.85)";
      for (let c = 0; c <= columns; c++) f.fillRect(x + c * pane - 0.75, top, 1.5, quayTop - top);
      for (let floor = 0; floor <= floors; floor++) f.fillRect(x, top + floor * floorHeight - 1, w, 2);
      if (kind === "panels") {
        // Dark horizontal bands every few floors.
        f.fillStyle = "#101318";
        for (let floor = 0; floor <= floors; floor += 2 + Math.floor(rand() * 2)) {
          f.fillRect(x, top + floor * floorHeight - 3, w, 6);
        }
        f.fillRect(x - 3, top - 6, w + 6, 6);
      }
      if (kind === "framed") {
        // Box volumes with thick wood-brown frames, like the glass cubes on the quay.
        f.strokeStyle = "#6e4a30";
        f.lineWidth = Math.max(6, pane * 0.42);
        const boxes = 1 + Math.floor(rand() * 2);
        const half = f.lineWidth / 2;
        for (let i = 0; i < boxes; i++) {
          const bw = w * (0.42 + rand() * 0.1);
          const bx = i === 0 ? x + w * 0.06 : x + w - bw - w * 0.04;
          const bTop = top + half + (i === 0 ? floorHeight * 2 : 0);
          const bBottom = quayTop - groundFloor - (i === 0 ? floorHeight : floorHeight * 0.2);
          f.strokeRect(bx + half, bTop, bw - half * 2, bBottom - bTop);
        }
        f.fillStyle = "#2f3338";
        f.fillRect(x + w * 0.3, top - floorHeight * 0.8, w * 0.12, floorHeight * 0.8);
      }
    }

    // Ground floor: a lit lobby band with a few teal panels.
    const gy = quayTop - groundFloor;
    if (kind !== "concrete") {
      const lobby = f.createLinearGradient(0, gy, 0, quayTop);
      lobby.addColorStop(0, "rgba(60, 70, 80, 0.9)");
      lobby.addColorStop(1, "rgba(25, 30, 36, 0.95)");
      f.fillStyle = lobby;
      f.fillRect(x, gy, w, groundFloor);
      for (let c = 0; c < columns; c += 3 + Math.floor(rand() * 4)) {
        f.fillStyle = rand() < 0.4 ? "rgba(46, 140, 140, 0.55)" : "rgba(255, 220, 170, 0.22)";
        f.fillRect(x + c * pane + 1, gy + 3, pane - 2, groundFloor - 4);
      }
    }

    x += w + 6 + rand() * 24;
  }

  // The quay: a wooden edge, parked cars and street lamps.
  {
    const f = front.ctx;
    f.fillStyle = "#3a3936";
    f.fillRect(0, quayTop, width, quayHeight);
    f.fillStyle = "rgba(0, 0, 0, 0.35)";
    for (let px = 0; px < width; px += 7) f.fillRect(px, quayTop, 1, quayHeight);
    f.fillStyle = "#24231f";
    f.fillRect(0, quayTop + quayHeight - 2, width, 2);

    const carColors = ["#d8dade", "#e9eaec", "#2a2c30", "#6c7178", "#b7bbc1", "#1d1f22", "#8a2b2b"];
    let cx = rand() * 40;
    while (cx < width) {
      if (rand() < 0.62) {
        const cw = 16 + rand() * 6;
        f.fillStyle = carColors[Math.floor(rand() * carColors.length)]!;
        f.beginPath();
        f.roundRect(cx, quayTop - 7, cw, 6, 2);
        f.fill();
        f.beginPath();
        f.roundRect(cx + cw * 0.2, quayTop - 10, cw * 0.55, 4, 2);
        f.fill();
      }
      cx += 22 + rand() * 10;
    }
    for (let lx = 30 + rand() * 60; lx < width; lx += 110 + rand() * 60) {
      f.fillStyle = "#1b1c1f";
      f.fillRect(lx, quayTop - 30, 1.5, 30);
      lamps.push({ x: lx, y: quayTop - 31, on: 0.3 + rand() * 2.5 });
    }
  }

  // The wooden pier you stand on, in the bottom corner.
  {
    const ctx = deck.ctx;
    const top = height * 0.9;
    ctx.beginPath();
    ctx.moveTo(width * 0.42, height);
    ctx.lineTo(width * 0.62, top);
    ctx.lineTo(width, top - height * 0.03);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = "#1c1b19";
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      ctx.beginPath();
      ctx.moveTo(width * (0.42 + 0.2 * t), height - (height - top) * t);
      ctx.lineTo(width, height - (height - top + height * 0.03) * t);
      ctx.stroke();
    }
    ctx.restore();
    // A mooring post at the edge of the pier.
    ctx.fillStyle = "#121110";
    ctx.beginPath();
    ctx.roundRect(width * 0.82, top - height * 0.07, height * 0.05, height * 0.08, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(160, 160, 160, 0.35)";
    ctx.fillRect(width * 0.82, top - height * 0.045, height * 0.05, 2);
  }

  return {
    width,
    height,
    waterTop,
    backdrop: back.canvas,
    frames: front.canvas,
    pier: deck.canvas,
    rooms,
    lamps,
  };
}

function rgba([r, g, b]: [number, number, number], a: number) {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/** A dark silhouette of a person, feet at (x, floor). */
function person(ctx: CanvasRenderingContext2D, x: number, floor: number, size: number, sitting = false) {
  const head = size * 0.13;
  const bodyHeight = sitting ? size * 0.42 : size * 0.62;
  const top = floor - bodyHeight - head * 2;
  ctx.beginPath();
  ctx.arc(x, top + head, head, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - size * 0.13, top + head * 2.1, size * 0.26, bodyHeight, size * 0.09);
  ctx.fill();
}

/** `time` decides which lights are on; `motion` drives people, TV flicker and blinking lamps. */
function drawRoom(ctx: CanvasRenderingContext2D, room: Room, time: number, motion: number) {
  const since = time - room.on;
  if (since <= 0) return;
  let light = Math.min(1, since / 0.8) * room.brightness;

  const { x, y, w, h } = room;
  let tone = room.tone;
  if (room.kind === "tv") {
    const flicker = 0.75 + 0.25 * Math.sin(motion * 9 + room.phase) * Math.sin(motion * 2.3 + room.phase);
    light *= flicker;
    tone = [Math.round(160 + 40 * flicker), Math.round(185 + 30 * flicker), 255];
  }

  const wall = ctx.createLinearGradient(x, y, x, y + h);
  wall.addColorStop(0, rgba(tone, 0.95 * light));
  wall.addColorStop(1, rgba(tone, 0.45 * light));
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);

  const floor = y + h * 0.95;
  const size = h * 0.78;
  ctx.fillStyle = `rgba(14, 9, 6, ${0.9 * Math.min(1, light * 1.6)})`;

  switch (room.kind) {
    case "tv":
      ctx.fillRect(x + w * 0.2, floor - size * 0.3, w * 0.6, size * 0.3);
      person(ctx, x + w * 0.4, floor - size * 0.1, size, true);
      person(ctx, x + w * 0.6, floor - size * 0.1, size * 0.95, true);
      break;
    case "walk": {
      const swing = (Math.sin(motion * room.speed * 2 + room.phase) + 1) / 2;
      person(ctx, x + w * (0.18 + 0.64 * swing), floor, size);
      break;
    }
    case "dinner": {
      const lean = Math.max(0, Math.sin(motion * 0.5 + room.phase)) * w * 0.03;
      ctx.fillRect(x + w * 0.32, floor - size * 0.34, w * 0.36, Math.max(1, size * 0.06));
      person(ctx, x + w * 0.24 + lean, floor, size * 0.95, true);
      person(ctx, x + w * 0.76, floor, size, true);
      break;
    }
    case "kitchen": {
      const sway = Math.sin(motion * 0.8 + room.phase) * w * 0.06;
      ctx.fillRect(x + w * 0.05, floor - size * 0.4, w * 0.9, size * 0.4);
      person(ctx, x + w * 0.5 + sway, floor - size * 0.05, size);
      break;
    }
    case "reading":
      ctx.fillRect(x + w * 0.3, floor - size * 0.34, w * 0.3, size * 0.34);
      person(ctx, x + w * 0.45, floor - size * 0.12, size * 0.95, true);
      break;
    case "empty":
      ctx.beginPath();
      ctx.ellipse(x + w * 0.2, floor - size * 0.3, Math.max(1.5, w * 0.08), size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
}

export function IntroCity({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: Scene | null = null;
    let frame = 0;
    let started = 0;
    let visible = true;

    const draw = (time: number, motion: number) => {
      if (!scene) return;
      const dpr = canvas.width / scene.width;
      const { width, height, waterTop } = scene;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene.backdrop, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const room of scene.rooms) drawRoom(ctx, room, time, motion);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene.frames, 0, 0);

      // Street lamps glowing along the quay.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const lamp of scene.lamps) {
        const on = Math.min(1, Math.max(0, (time - lamp.on) / 1.2));
        if (!on) continue;
        const glow = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, 18);
        glow.addColorStop(0, `rgba(255, 228, 180, ${0.9 * on})`);
        glow.addColorStop(1, "rgba(255, 228, 180, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(lamp.x - 18, lamp.y - 18, 36, 36);
      }

      // The water mirrors everything above it, rippling more the closer it gets.
      const physicalTop = Math.round(waterTop * dpr);
      const physicalHeight = canvas.height - physicalTop;
      const slice = Math.max(1, Math.round(2 * dpr));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // Dark water under the reflection.
      ctx.fillStyle = "#06090e";
      ctx.fillRect(0, physicalTop, canvas.width, physicalHeight);
      for (let row = 0; row < physicalHeight; row += slice) {
        const depth = row / physicalHeight;
        const source = physicalTop - 2 - Math.round(row * 0.9);
        if (source < 0) break;
        // Long, soft swells: small near the quay, larger towards the pier.
        const wave = Math.sin((row * 0.035) / dpr + motion * 1.1) + 0.5 * Math.sin((row * 0.08) / dpr - motion * 1.7);
        const offset = wave * (0.5 + depth * 4) * dpr;
        ctx.globalAlpha = 0.6 - depth * 0.25;
        ctx.drawImage(canvas, 0, source, canvas.width, slice, offset, physicalTop + row, canvas.width, slice);
      }
      ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const water = ctx.createLinearGradient(0, waterTop, 0, height);
      water.addColorStop(0, "rgba(8, 12, 18, 0.15)");
      water.addColorStop(1, "rgba(4, 6, 10, 0.6)");
      ctx.fillStyle = water;
      ctx.fillRect(0, waterTop, width, height - waterTop);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene.pier, 0, 0);
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      scene = buildScene(width, height, dpr);
      // Redraw at once after a resize, also when the animation has finished.
      const elapsed = started ? (performance.now() - started) / 1000 : 0;
      draw(elapsed, still ? 0 : elapsed);
    };

    const tick = (now: number) => {
      if (!started) started = now;
      const time = (now - started) / 1000;
      draw(time, still ? 0 : time);
      // Without motion there is nothing left to animate once every light is on.
      if (still && time > LIGHT_IN_SECONDS + 2) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!visible || frame) return;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    setup();
    start();

    const resized = new ResizeObserver(() => setup());
    resized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    seen.observe(canvas);

    return () => {
      stop();
      resized.disconnect();
      seen.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block", className)} />;
}
