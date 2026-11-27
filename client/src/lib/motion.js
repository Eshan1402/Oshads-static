import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

history.scrollRestoration = 'manual'; // restored mid-pin scroll positions desync the pinned scenes

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const EASE = 'expo.out';

// Smooth scroll drives ScrollTrigger through the GSAP ticker; skipped for reduced motion.
export const lenis = reduceMotion ? null : new Lenis({ lerp: 0.09 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToId(e, id) {
  const el = document.getElementById(id);
  if (!el) return;
  e?.preventDefault();
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
