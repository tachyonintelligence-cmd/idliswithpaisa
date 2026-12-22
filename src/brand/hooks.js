import { useEffect, useRef } from 'react';
import './brand.css';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Adds .in to every [data-r] element inside the returned ref the first time it is seen.
export function useReveals() {
  const root = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    root.current.querySelectorAll('[data-r]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return root;
}

// Runs draw(seconds) only while the element is on screen and the tab is visible.
export function runWhileVisible(el, draw, fps = 60) {
  let raf = 0, on = false, last = 0;
  const still = reducedMotion();
  const tick = (ms) => {
    if (!on) return;
    raf = requestAnimationFrame(tick);
    if (ms - last < 1000 / fps - 4) return;
    last = ms;
    draw(ms / 1000);
  };
  const set = (v) => {
    if (still) { if (v) draw(performance.now() / 1000); return; }
    if (v === on) return;
    on = v;
    cancelAnimationFrame(raf);
    if (v) raf = requestAnimationFrame(tick);
  };
  let seen = false;
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(seen && !document.hidden); });
  io.observe(el);
  const vis = () => set(seen && !document.hidden);
  document.addEventListener('visibilitychange', vis);
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
}
