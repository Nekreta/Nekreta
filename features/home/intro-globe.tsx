"use client";

import { useEffect, useRef } from "react";
import { Map as MapLibreMap, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import { cn } from "@/lib/utils";

const TILE_SOURCE = "https://tiles.openfreemap.org/planet";

/** Degrees the globe turns per second. One full turn takes about three minutes. */
const SPIN_DEG_PER_SECOND = 2;
/** Where the globe starts: Sweden turned towards the viewer. */
const START: [number, number] = [16, 30];

/** A quiet black-and-white globe: near-black sea, graphite land, faint country borders. */
const STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "globe" },
  sources: {
    osm: { type: "vector", url: TILE_SOURCE },
  },
  sky: {
    "sky-color": "#000000",
    "horizon-color": "#9ca3af",
    "fog-color": "#000000",
    "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0],
  },
  layers: [
    { id: "land", type: "background", paint: { "background-color": "#2a2a2a" } },
    {
      id: "water",
      type: "fill",
      source: "osm",
      "source-layer": "water",
      paint: { "fill-color": "#050505" },
    },
    {
      id: "borders",
      type: "line",
      source: "osm",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": "#4b4b4b", "line-width": 0.6 },
    },
  ],
};

/** Zoom that makes the globe's radius a set share of the box height. */
function zoomFor(height: number): number {
  const radius = height * 0.44;
  return Math.log2((radius * 2 * Math.PI) / 512);
}

/**
 * The slowly turning globe behind the intro. It can't be moved by the visitor,
 * stops turning for people who prefer less motion, and pauses while scrolled away.
 */
export function IntroGlobe({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: STYLE,
      center: START,
      zoom: zoomFor(container.clientHeight),
      interactive: false,
      attributionControl: false,
      renderWorldCopies: false,
    });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    let frame = 0;
    let last = 0;
    let longitude = START[0];

    const turn = (time: number) => {
      if (last) longitude += ((time - last) / 1000) * SPIN_DEG_PER_SECOND;
      last = time;
      if (longitude > 180) longitude -= 360;
      map.jumpTo({ center: [longitude, START[1]] });
      frame = requestAnimationFrame(turn);
    };
    const start = () => {
      if (still || !visible || frame) return;
      last = 0;
      frame = requestAnimationFrame(turn);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    map.once("load", start);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    seen.observe(container);

    const resized = new ResizeObserver(() => {
      map.resize();
      map.setZoom(zoomFor(container.clientHeight));
    });
    resized.observe(container);

    return () => {
      stop();
      seen.disconnect();
      resized.disconnect();
      map.remove();
    };
  }, []);

  // MapLibre makes its own box position: relative, so the placement lives on a wrapper.
  return (
    <div aria-hidden="true" className={cn("pointer-events-none", className)}>
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
