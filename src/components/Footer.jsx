import { useEffect, useRef } from 'react';
import Accel from '../brand/Accel.jsx';
import { SITE } from '../config/site.js';
import { runWhileVisible, useReveals } from '../brand/hooks.js';

// The hero's chevron again, resolved into a crisp halftone: noise at the start of the page, order at the end.
function Halftone() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), COLS = 58, ROWS = 76;
    const half = (x, y) => { // logo units; returns 1 for the upper half, 2 for the lower, 0 outside
      if (y >= 0 && y <= 100 && x >= y * 0.57 && x <= 68 + y * 0.57) return 1;
      const v = y - 118;
      return v >= 0 && v <= 100 && x >= 76 - v * 0.57 && x <= 144 - v * 0.57 ? 2 : 0;
    };
    const cells = [];
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
      const x = ((q + 0.5) / COLS) * 164 - 10, y = ((r + 0.5) / ROWS) * 230 - 6, h = half(x, y);
      if (h) cells.push([q, r, x, y, h]);
    }
    const mouse = { x: -999, y: -999 };
    const draw = (t) => {
      const px = Math.round((c.clientWidth * Math.min(devicePixelRatio || 1, 2)) / COLS);
      if (c.width !== px * COLS) { c.width = px * COLS; c.height = px * ROWS; }
      g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#fff';
      for (const [q, r, x, y, h] of cells) {
        const wave = Math.sin(x * 0.045 + y * 0.032 - t * 0.9) * 0.5 + Math.sin(y * 0.09 - x * 0.05 + t * 0.6) * 0.3;
        const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 46);
        const v = Math.min(1, Math.max(0.12, (h === 1 ? 0.66 : 0.5) + wave * 0.5 + near * 0.6));
        const s = Math.max(1, Math.round(px * v * 0.94)), o = (px - s) >> 1;
        g.fillRect(q * px + o, r * px + o, s, s);
      }
    };
    const move = (e) => { const b = c.getBoundingClientRect(); mouse.x = ((e.clientX - b.left) / b.width) * 164 - 10; mouse.y = ((e.clientY - b.top) / b.height) * 230 - 6; };
    const out = () => { mouse.x = -999; };
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', out);
    const stop = runWhileVisible(c, draw, 24);
    return () => { stop(); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', out); };
  }, []);
  return <canvas ref={ref} className="halftone" aria-hidden="true" />;
}

export default function Footer() {
  const root = useReveals();
  return (
    <footer className="tx" ref={root} data-theme="dark" data-surface><div className="foot">
      <Halftone />
      <h2><span className="thin">Let’s build</span> <span className="fat">what comes next.</span></h2>
      <div className="foot-info">
        <a className="mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <p className="tels">{SITE.footerPhones.map((p) => <a key={p} href={`tel:+91${p}`}>{p}</a>)}</p>
        <p className="social">
          {SITE.socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noopener">{s.label}</a>)}
        </p>
      </div>
      <div className="foot-word" data-r><Accel word="TACHYON" /></div>
      <div className="foot-end">
        <p>© {new Date().getFullYear()} {SITE.name}. CIN: {SITE.cin}<br />{SITE.address}<br />Product demonstrations on this site use simulated data.</p>
        <a href="#home">Back to top</a>
      </div>
    </div></footer>
  );
}
