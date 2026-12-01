import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let rafCb: ((t: number) => void) | null = null;

export function startSmoothScroll(): () => void {
  if (lenis) return stopSmoothScroll;
  lenis = new Lenis({ duration: 1.05, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  rafCb = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(rafCb);
  gsap.ticker.lagSmoothing(0);
  return stopSmoothScroll;
}

export function stopSmoothScroll() {
  if (rafCb) gsap.ticker.remove(rafCb);
  rafCb = null;
  lenis?.destroy();
  lenis = null;
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (lenis) lenis.scrollTo(target, { immediate, duration: 1.15 });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  else document.querySelector(target)?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}
