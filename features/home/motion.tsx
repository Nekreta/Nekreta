"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Small motion helpers for the homepage visuals. Everything here only runs
 * while the visual is on screen, and starts over each time it comes back.
 */

/**
 * While `active`, repeats a cycle: on for `period - gap` ms, then off for
 * `gap` ms, so the visual plays its animation again and again like a short
 * looping film. Off as soon as `active` turns false.
 */
export function useLoop(active: boolean, period = 8000, gap = 700): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) {
      setOn(false);
      return;
    }
    let timer = 0;
    const start = () => {
      setOn(true);
      timer = window.setTimeout(() => {
        setOn(false);
        timer = window.setTimeout(start, gap);
      }, period - gap);
    };
    // A tiny delay so the "off" state is painted first and the transitions run.
    timer = window.setTimeout(start, 60);
    return () => window.clearTimeout(timer);
  }, [active, period, gap]);
  return on;
}

/** Counts from 0 to `target` (eased) while `on`; back to 0 when off. */
export function useCountUp(target: number, on: boolean, duration = 1100, delay = 0): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!on) {
      setValue(0);
      return;
    }
    let frame = 0;
    let begin = 0;
    const tick = (now: number) => {
      if (!begin) begin = now + delay;
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, on, duration, delay]);
  return value;
}

/** Types `text` one character at a time while `on`. Returns the visible part and whether it's done. */
export function useTyping(text: string, on: boolean, speed = 32, delay = 250): { shown: string; done: boolean } {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!on) {
      setCount(0);
      return;
    }
    let n = 0;
    let timer = window.setTimeout(function step() {
      n += 1;
      setCount(n);
      if (n < text.length) timer = window.setTimeout(step, speed);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, on, speed, delay]);
  return { shown: text.slice(0, count), done: count >= text.length };
}

/**
 * A screen that rises, straightens and grows a little as it scrolls into the
 * middle of the window, like a product film camera move.
 */
export function ScrollRise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 when the top of the element is at the bottom of the window, 1 when its centre reaches the middle.
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh / 2 + rect.height / 2)));
      const ease = 1 - Math.pow(1 - progress, 2);
      setStyle({
        transform: `perspective(1400px) translateY(${(1 - ease) * 60}px) rotateX(${(1 - ease) * 14}deg) scale(${0.9 + ease * 0.1})`,
        opacity: 0.35 + ease * 0.65,
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className={className} style={{ ...style, transformOrigin: "50% 100%", willChange: "transform" }}>
      {children}
    </div>
  );
}
