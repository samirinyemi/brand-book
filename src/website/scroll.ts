/*
 * GSAP and smooth scrolling for the website, set up once. Lenis moves the page,
 * GSAP's clock drives Lenis, and ScrollTrigger follows it.
 */
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText, useGSAP };
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** The bar's height: parts stop just under it. */
export const BAR = 64;

let lenis: Lenis | null = null;

export function useSmoothScroll() {
  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const l = new Lenis({ lerp: 0.12 });
    lenis = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Fonts change the height of the words, so measure again once they are in.
    document.fonts.ready.then(() => { if (lenis === l) ScrollTrigger.refresh(); });
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      l.destroy();
      lenis = null;
    };
  }, []);
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 0.9 });
  else window.scrollTo(0, y);
}

/** Goes to a part of the page and puts the keyboard there too. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - BAR);
  el.focus({ preventScroll: true });
}
