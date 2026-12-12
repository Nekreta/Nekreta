"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

/**
 * The intro scene: a real photo of a glass apartment building by the water
 * (Pexels, free to use), graded to blue hour. The flats light up one by one
 * from inside, with people moving behind the glass.
 *
 * Each flat is lit by copying it from a lit version of the same photo, so the
 * light keeps the real interiors, curtains and window frames. People who
 * prefer less motion still see the lights come on (a slow fade), but nobody
 * moves.
 */

/**
 * Two moods: a late sunset turning to dusk for dark mode, an early sunset for light mode. Each has the
 * building with every flat dark, and the same photo with every flat lit from
 * inside; each room is copied from the lit one as it lights up.
 */
const MOODS = {
  night: {
    photo: "/images/intro/building-dusk.jpg",
    lit: "/images/intro/building-dusk-lit.jpg",
    /** Share of flats that light up, and how strong the light gets. */
    share: 0.62,
    strength: 1,
    glow: 0.35,
  },
  sunset: {
    photo: "/images/intro/building-sunset.jpg",
    lit: "/images/intro/building-sunset-lit.jpg",
    share: 0.4,
    strength: 0.75,
    glow: 0.2,
  },
} as const;
type Mood = keyof typeof MOODS;
/** The glow around lit windows is drawn small and blurred, then stretched over the photo. */
const GLOW_SCALE = 8;
const PHOTO_WIDTH = 1932;
const PHOTO_HEIGHT = 2576;
/** The building in photo pixels: roof top, base and centre line. */
const ROOF_Y = 300;
const BASE_Y = 1850;
const CENTRE_X = 800;
/** Where the sky meets the land in the photo, as a share of its height. */
const HORIZON = 0.42;
/** What the photo's edges fade into: the sky's colours from top to horizon, then the ground. */
const SURROUNDINGS: Record<Mood, { sky: [number, string][]; ground: string }> = {
  night: {
    sky: [
      [0, "rgb(10, 12, 26)"],
      [0.45, "rgb(40, 30, 58)"],
      [0.78, "rgb(150, 72, 58)"],
      [1, "rgb(235, 128, 70)"],
    ],
    ground: "rgb(6, 7, 11)",
  },
  sunset: {
    sky: [
      [0, "rgb(58, 72, 128)"],
      [0.45, "rgb(196, 128, 150)"],
      [0.75, "rgb(246, 164, 118)"],
      [1, "rgb(255, 200, 130)"],
    ],
    ground: "rgb(48, 36, 34)",
  },
};

const LIGHT_IN_SECONDS = 10;

type RoomKind = "tv" | "walk" | "dinner" | "kitchen" | "reading" | "empty";

type Room = {
  /** In photo pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  kind: RoomKind;
  on: number;
  brightness: number;
  phase: number;
  speed: number;
};

/** Small seeded random, so the building looks the same on every visit. */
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


/** Narrow windows on the side of the building: per floor, groups of window slits. */
const SIDE_FLOORS = [660, 840, 1020, 1180, 1345, 1500, 1670];
const SIDE_GROUPS: [number, number][] = [
  [1370, 35],
  [1410, 42],
  [1455, 35],
  [1515, 15],
];
/** Windows of the terraced houses further back. */
const HOUSE_WINDOWS: [number, number, number, number][] = [
  [1595, 1277, 46, 79],
  [1655, 1300, 22, 40],
  [1686, 1273, 46, 80],
  [1747, 1280, 16, 60],
  [1775, 1263, 46, 82],
  [1832, 1285, 20, 58],
  [1861, 1257, 48, 84],
  [1610, 1380, 27, 46],
  [1657, 1379, 18, 61],
  [1700, 1378, 27, 42],
  [1739, 1372, 26, 68],
  [1790, 1369, 26, 47],
  [1835, 1374, 18, 61],
  [1880, 1378, 22, 44],
];

/** The flats, measured from the photo: seven floors of seven rooms plus the gable. */
function makeRooms(share: number): Room[] {
  const rand = random(20270201);
  const columns = [305, 430, 555, 700, 870, 1035, 1160, 1280];
  const floors = [640, 812, 984, 1156, 1328, 1500, 1672];
  const boxes: [number, number, number, number][] = [
    [640, 330, 360, 150],
    [330, 470, 230, 165],
    [560, 470, 240, 165],
    [800, 470, 235, 165],
  ];
  for (const top of floors) {
    for (let c = 0; c < columns.length - 1; c++) {
      boxes.push([columns[c]!, top, columns[c + 1]! - columns[c]!, 168]);
    }
  }
  const front = boxes.length;
  for (const top of SIDE_FLOORS) {
    for (const [x, w] of SIDE_GROUPS) boxes.push([x, top, w, 150]);
  }
  boxes.push(...HOUSE_WINDOWS);
  return boxes.map(([x, y, w, h], index) => {
    const roll = rand();
    // Only the big front windows are close enough to see someone moving.
    const far = index >= front;
    let kind: RoomKind = "empty";
    if (roll < 0.12) kind = "tv";
    else if (far) kind = "empty";
    else if (roll < 0.38) kind = "walk";
    else if (roll < 0.56) kind = "dinner";
    else if (roll < 0.7) kind = "kitchen";
    else if (roll < 0.84) kind = "reading";
    const lit = rand() < share;
    return {
      x,
      y,
      w,
      h,
      kind,
      on: lit ? 0.8 + rand() * LIGHT_IN_SECONDS : Infinity,
      brightness: 0.55 + rand() * 0.45,
      phase: rand() * Math.PI * 2,
      speed: 0.15 + rand() * 0.2,
    };
  });
}

/** A soft, out-of-focus shadow of a person, like someone seen through a lit window from far away. */
function makeShadow() {
  const sprite = document.createElement("canvas");
  sprite.width = 60;
  sprite.height = 120;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  ctx.filter = "blur(5px)";
  ctx.fillStyle = "rgba(20, 12, 6, 1)";
  ctx.beginPath();
  ctx.arc(30, 30, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(17, 42, 26, 70, 10);
  ctx.fill();
  return sprite;
}

/** How bright a room is right now (0 = dark). */
function roomLight(room: Room, time: number, motion: number) {
  const since = time - room.on;
  if (since <= 0) return 0;
  let light = Math.min(1, since / 1.4) * room.brightness;
  if (room.kind === "tv") light *= 0.8 + 0.2 * Math.sin(motion * 9 + room.phase) * Math.sin(motion * 2.3 + room.phase);
  return light;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export function IntroBuilding({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const mood: Mood = resolvedTheme === "light" ? "sunset" : "night";

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const settings = MOODS[mood];
    const surroundings = SURROUNDINGS[mood];
    const rooms = makeRooms(settings.share);
    const layer = document.createElement("canvas");
    const layerCtx = layer.getContext("2d");
    let photo: HTMLImageElement | null = null;
    let lit: HTMLImageElement | null = null;
    const glowSharp = document.createElement("canvas");
    const glowSoft = document.createElement("canvas");
    glowSharp.width = glowSoft.width = Math.ceil(PHOTO_WIDTH / GLOW_SCALE);
    glowSharp.height = glowSoft.height = Math.ceil(PHOTO_HEIGHT / GLOW_SCALE);
    const sharpCtx = glowSharp.getContext("2d");
    const softCtx = glowSoft.getContext("2d");
    const shadow = makeShadow();
    let frame = 0;
    let started = 0;
    let visible = true;
    let alive = true;

    const draw = (time: number, motion: number) => {
      if (!photo || !lit || !sharpCtx || !softCtx || !layerCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (layer.width !== canvas.width || layer.height !== canvas.height) {
        layer.width = canvas.width;
        layer.height = canvas.height;
      }

      // Place the building: roof near the top, base about three quarters down,
      // to the right on wide screens and in the middle on phones.
      const scale = (height * 0.64) / (BASE_Y - ROOF_Y);
      const top = height * 0.13 - ROOF_Y * scale;
      const centre = width >= 1024 ? width * 0.68 : width * 0.5;
      const left = centre - CENTRE_X * scale;
      const photoWidth = PHOTO_WIDTH * scale;
      const photoHeight = PHOTO_HEIGHT * scale;

      // The surroundings: the photo's own sky colours, then the ground.
      // One gradient down the whole screen: the sky's stops, then a soft slide into the ground.
      const horizonY = top + HORIZON * photoHeight;
      const span = Math.max(1, horizonY + photoHeight * 0.3 - top);
      const sky = ctx.createLinearGradient(0, top, 0, top + span);
      for (const [at, colour] of surroundings.sky) sky.addColorStop((at * (horizonY - top)) / span, colour);
      sky.addColorStop(1, surroundings.ground);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // The photo and its lights are drawn on their own layer, so its edges can fade out.
      const c = layerCtx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      c.clearRect(0, 0, width, height);
      c.imageSmoothingQuality = "high";
      c.drawImage(photo, left, top, photoWidth, photoHeight);

      // Flats lighting up: copied from the lit photo, room by room.
      for (const room of rooms) {
        const light = roomLight(room, time, motion) * settings.strength;
        if (!light) continue;
        c.globalAlpha = light;
        c.drawImage(
          lit,
          room.x,
          room.y,
          room.w,
          room.h,
          left + room.x * scale,
          top + room.y * scale,
          room.w * scale,
          room.h * scale,
        );
        // Now and then a soft shadow of someone moving past the window.
        if (room.kind === "walk" || room.kind === "kitchen" || room.kind === "dinner") {
          const swing = (Math.sin(motion * room.speed * 2 + room.phase) + 1) / 2;
          const sw = room.h * 0.32 * scale;
          const sh = room.h * 0.62 * scale;
          const sx = left + (room.x + room.w * (0.15 + 0.7 * swing)) * scale - sw / 2;
          const sy = top + (room.y + room.h * 0.92) * scale - sh;
          c.globalAlpha = light * 0.45;
          c.drawImage(shadow, sx, sy, sw, sh);
        }
      }

      // A soft glow around the lit windows, like a camera's halation.
      sharpCtx.clearRect(0, 0, glowSharp.width, glowSharp.height);
      for (const room of rooms) {
        const light = roomLight(room, time, motion) * settings.strength;
        if (!light) continue;
        sharpCtx.globalAlpha = light;
        sharpCtx.drawImage(
          lit,
          room.x,
          room.y,
          room.w,
          room.h,
          room.x / GLOW_SCALE,
          room.y / GLOW_SCALE,
          room.w / GLOW_SCALE,
          room.h / GLOW_SCALE,
        );
      }
      sharpCtx.globalAlpha = 1;
      softCtx.clearRect(0, 0, glowSoft.width, glowSoft.height);
      softCtx.filter = "blur(4px)";
      softCtx.drawImage(glowSharp, 0, 0);
      softCtx.filter = "none";
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = settings.glow;
      c.drawImage(glowSoft, left, top, photoWidth, photoHeight);

      // Fade the photo's edges out: wide on the left, narrow on the right, and at the top.
      c.globalAlpha = 1;
      c.globalCompositeOperation = "destination-in";
      const fade = photoWidth * 0.3;
      const edge = photoWidth * 0.08;
      const across = c.createLinearGradient(left, 0, left + photoWidth, 0);
      across.addColorStop(0, "rgba(0, 0, 0, 0)");
      across.addColorStop(fade / photoWidth, "rgba(0, 0, 0, 1)");
      across.addColorStop(1 - edge / photoWidth, "rgba(0, 0, 0, 1)");
      across.addColorStop(1, "rgba(0, 0, 0, 0)");
      c.fillStyle = across;
      c.fillRect(0, 0, width, height);
      const roofTop = Math.max(0, top);
      const down = c.createLinearGradient(0, roofTop, 0, roofTop + photoHeight * 0.12);
      down.addColorStop(0, "rgba(0, 0, 0, 0)");
      down.addColorStop(1, "rgba(0, 0, 0, 1)");
      c.fillStyle = down;
      c.fillRect(0, 0, width, height);
      c.globalCompositeOperation = "source-over";

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
    };

    const tick = (now: number) => {
      if (!started) started = now;
      const time = (now - started) / 1000;
      draw(time, still ? 0 : time);
      if (still && time > LIGHT_IN_SECONDS + 3) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!alive || !visible || frame || !photo) return;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    void Promise.all([loadImage(settings.photo), loadImage(settings.lit)])
      .then(([photoImage, litImage]) => {
        if (!alive) return;
        photo = photoImage;
        lit = litImage;
        start();
      })
      .catch(() => {
        // Without the photos the section stays dark with the text on it.
      });

    const resized = new ResizeObserver(() => {
      if (!frame && photo) {
        const time = started ? (performance.now() - started) / 1000 : 0;
        draw(time, still ? 0 : time);
      }
    });
    resized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    seen.observe(canvas);

    return () => {
      alive = false;
      stop();
      resized.disconnect();
      seen.disconnect();
    };
  }, [mood]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block", className)} />;
}
