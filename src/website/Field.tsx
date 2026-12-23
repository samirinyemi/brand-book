/*
 * The coloured field behind the brand book: a halftone printed with the
 * client's own mark (a bean, a wave, a leaf) instead of dots. Choosing another
 * client sends their colour and mark across it, from where the visitor clicked.
 * It draws only while it is on screen, and holds still when less motion is asked for.
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { FieldLook } from '../lib/samples';

const CELL = 20;
const LEVELS = 12;
const MARKS: Record<FieldLook['mark'], (c: CanvasRenderingContext2D) => void> = {
  // Each is drawn in a box from -1 to 1.
  bean: (c) => {
    c.rotate(0.5);
    c.beginPath(); c.ellipse(0, 0, 0.62, 0.95, 0, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = 0.2; c.beginPath(); c.moveTo(-0.15, -1); c.bezierCurveTo(0.4, -0.35, -0.4, 0.35, 0.15, 1); c.stroke();
  },
  wave: (c) => {
    c.lineWidth = 0.42; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.95, 0.12); c.bezierCurveTo(-0.5, -0.6, -0.25, -0.35, 0, 0); c.bezierCurveTo(0.25, 0.35, 0.5, 0.6, 0.95, -0.12); c.stroke();
  },
  leaf: (c) => {
    c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.75, -0.3, 0.75, 0.35, 0, 1); c.bezierCurveTo(-0.75, 0.35, -0.75, -0.3, 0, -1); c.fill();
  },
  page: (c) => { c.fillRect(-0.78, -0.55, 1.56, 1.1); },
};

type Sprites = { ink: HTMLCanvasElement[]; accent: HTMLCanvasElement[]; ground: string };

function sprites(look: FieldLook, dpr: number): Sprites {
  const draw = (colour: string) => Array.from({ length: LEVELS }, (_, i) => {
    const el = document.createElement('canvas');
    const size = Math.ceil(CELL * 1.3 * dpr);
    el.width = size; el.height = size;
    const c = el.getContext('2d')!;
    const r = ((i + 1) / LEVELS) * (CELL * 0.6) * dpr;
    c.translate(size / 2, size / 2); c.scale(r, r);
    c.fillStyle = colour; c.strokeStyle = colour;
    MARKS[look.mark](c);
    return el;
  });
  return { ink: draw(look.ink), accent: draw(look.accent), ground: look.ground };
}

/** Where the last click landed, as a share of the field, so the colour spreads from it. */
export interface Origin { x: number; y: number }

export function Field({ look, origin }: { look: FieldLook; origin?: Origin }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const change = useRef<((look: FieldLook, from?: Origin) => void) | null>(null);
  const first = useRef(look);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0; let h = 0; let visible = false; let last = 0;
    let now = sprites(first.current, dpr);
    let next: Sprites | null = null;
    const wave = { r: 0, x: 0, y: 0 };
    const pointer = { x: -999, y: -999 };
    let tween: gsap.core.Tween | null = null;

    const draw = (time: number) => {
      const t = time * 0.22;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = now.ground;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (next) {
        ctx.fillStyle = next.ground;
        ctx.beginPath(); ctx.arc(wave.x * dpr, wave.y * dpr, wave.r * dpr, 0, Math.PI * 2); ctx.fill();
      }
      const half = (CELL * 1.3) / 2;
      for (let y = CELL / 2, row = 0; y < h + CELL; y += CELL, row++) {
        for (let x = CELL / 2, col = 0; x < w + CELL; x += CELL, col++) {
          // Slow, wide swells, like ink laid down unevenly.
          let v = 0.5
            + 0.27 * Math.sin(x * 0.0062 + t + 1.7 * Math.sin(y * 0.0048 - t * 0.6))
            + 0.25 * Math.sin(y * 0.0094 - t * 0.8 + 1.3 * Math.cos(x * 0.0041 + t * 0.5));
          const near = Math.hypot(x - pointer.x, y - pointer.y);
          if (near < 130) v += (1 - near / 130) * 0.5;
          let set = now;
          if (next) {
            const d = Math.hypot(x - wave.x, y - wave.y);
            if (d < wave.r) set = next;
            v += Math.max(0, 1 - Math.abs(d - wave.r) / 90) * 0.7;
          }
          if (v < 0.06) continue;
          const level = Math.min(LEVELS - 1, Math.floor(v * LEVELS));
          const chance = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
          const sprite = (chance - Math.floor(chance) < 0.045 && v > 0.45 ? set.accent : set.ink)[level];
          ctx.drawImage(sprite, Math.round((x - half) * dpr), Math.round((y - half) * dpr));
        }
      }
    };
    const frame = (time: number) => {
      if (!visible || still.matches || time - last < 1 / 40) return;
      last = time;
      draw(time);
    };

    change.current = (to, from) => {
      tween?.kill();
      if (next) now = next;
      if (still.matches || !visible) { now = sprites(to, dpr); next = null; draw(4); return; }
      next = sprites(to, dpr);
      wave.x = (from?.x ?? 0.5) * w; wave.y = (from?.y ?? 0.5) * h; wave.r = 0;
      const reach = Math.hypot(Math.max(wave.x, w - wave.x), Math.max(wave.y, h - wave.y)) + 100;
      tween = gsap.to(wave, { r: reach, duration: 1.1, ease: 'power2.inOut', onComplete: () => { now = next ?? now; next = null; } });
    };

    const size = new ResizeObserver(() => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      draw(still.matches ? 4 : gsap.ticker.time);
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(canvas);
    const move = (e: PointerEvent) => {
      if (!visible || e.pointerType !== 'mouse') return;
      const b = canvas.getBoundingClientRect();
      pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top;
    };
    window.addEventListener('pointermove', move, { passive: true });
    gsap.ticker.add(frame);
    return () => {
      gsap.ticker.remove(frame); tween?.kill(); size.disconnect(); seen.disconnect();
      window.removeEventListener('pointermove', move);
      change.current = null;
    };
  }, []);

  useEffect(() => {
    if (first.current === look) return;
    first.current = look;
    change.current?.(look, origin);
    // The click's place matters only at the moment the look changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look]);

  return <canvas ref={ref} className="ws-field" aria-hidden />;
}
