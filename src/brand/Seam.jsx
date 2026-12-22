import { useEffect, useRef } from 'react'
import { reducedMotion } from './hooks.js'

// The moving edge between two sections. It lies over the empty top of the next section, so it adds no scrolling.
// It is drawn from the scroll position alone and only while on screen.

const INK = '#050505', WHITE = '#fff'
const noise = (n) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x) }
const clamp = (v) => Math.min(1, Math.max(0, v))

// p runs from 0 (the edge appears at the bottom) to 1 (it has settled).
const DRAW = {
  // Halftone: the last section breaks into dots and drains away.
  dots(c, w, h, p) {
    const g = w < 760 ? 10 : 15
    c.beginPath()
    for (let y = 0, r = 0; y < h + g; y += g, r++) for (let x = (r % 2) * g / 2, i = 0; x < w + g; x += g, i++) {
      const k = clamp(1.75 * (1 - p) + 0.42 - (y / h) * 1.1 + (noise(i + r * 57) - 0.5) * 0.3)
      if (k > 0.04) { c.moveTo(x + k * g * 0.72, y); c.arc(x, y, k * g * 0.72, 0, 7) }
    }
    c.fill()
  },
  // 8-bit dissolve.
  pixels(c, w, h, p) {
    const g = w < 760 ? 10 : 15
    for (let y = 0, r = 0; y < h; y += g, r++) for (let x = 0, i = 0; x < w; x += g, i++) {
      if (1.7 * (1 - p) + 0.42 - (y / h) * 1.05 > noise(i * 3 + r * 101) * 0.95) c.fillRect(x, y, g + 0.5, g + 0.5)
    }
  },
  // The chevron from the logo: a row of them that snaps back from left to right.
  chevrons(c, w, h, p) {
    const b = w < 760 ? 26 : 54, s = b * 0.6
    c.beginPath()
    for (let x = -s - b, i = 0; x < w + b; x += b, i++) {
      const l = h * clamp(2.3 * (1 - p) - clamp(x / w) * 0.9 + [0.16, 0, 0.07][i % 3])
      if (l < 1) continue
      const m = l / 2, k = s * (l / h)
      c.moveTo(x, 0); c.lineTo(x + b + 0.5, 0); c.lineTo(x + b + k + 0.5, m); c.lineTo(x + b + 0.5, l); c.lineTo(x, l); c.lineTo(x + k, m); c.closePath()
    }
    c.fill()
  },
  // A tap: the next section opens outward from the middle.
  tap(c, w, h, p) {
    const g = w < 760 ? 10 : 15
    c.beginPath()
    for (let y = 0, r = 0; y < h + g; y += g, r++) for (let x = (r % 2) * g / 2; x < w + g; x += g) {
      const d = Math.hypot(x - w / 2, (h - y) * 1.6) / (w * 0.5), wave = Math.sin(d * 22 - p * 16) * 0.2
      const k = clamp(d * 1.5 + 1.5 - p * 2.9 + wave - (y / h) * 0.5)
      if (k > 0.04) { c.moveTo(x + k * g * 0.72, y); c.arc(x, y, k * g * 0.72, 0, 7) }
    }
    c.fill()
  },
  // A voice settling into ordered lines.
  voice(c, w, h, p) {
    c.strokeStyle = WHITE
    for (let l = 0; l < 9; l++) {
      c.globalAlpha = 0.2 + 0.6 * noise(l + 2) * (1 - p * 0.55)
      c.beginPath()
      for (let x = 0; x <= w; x += 6) {
        const u = x / w, burst = Math.sin(u * Math.PI) * (0.35 + 0.65 * Math.abs(Math.sin(u * 7 + p * 3)))
        const y = h * (0.26 + l * 0.06) + Math.sin(u * (26 + l) + l * 0.7 + p * 9) * h * 0.36 * burst * (1 - p) ** 1.3
        if (x) c.lineTo(x, y); else c.moveTo(x, y)
      }
      c.stroke()
    }
    c.globalAlpha = 1
  },
  // Scattered points drawn into one line.
  stream(c, w, h, p) {
    c.fillStyle = WHITE
    const n = w < 760 ? 170 : 520
    for (let i = 0; i < n; i++) {
      const late = clamp(p * 1.7 - noise(i + 9) * 0.7), e = 1 - (1 - late) ** 3
      const x = (noise(i) + (1 - e) * (noise(i + 3) - 0.7) * 0.5) * w
      const y = h * (0.45 + (noise(i + 5) - 0.5) * 0.95 * (1 - e) + Math.sin((x / w) * 6 + p * 5) * 0.12 * (1 - e))
      const s = noise(i + 7) < 0.12 ? 2.4 : 1.4
      c.globalAlpha = 0.35 + 0.65 * noise(i + 1)
      c.fillRect(x, y, s, s)
    }
    c.globalAlpha = 1
  },
}

export default function Seam({ kind, from = 'dark', className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current, c = el.getContext('2d'), still = reducedMotion()
    let w = 0, h = 0, raf = 0, on = false, shown = -1
    const paint = () => {
      raf = 0
      const p = still ? 1 : clamp((innerHeight - el.getBoundingClientRect().top) / (innerHeight * 0.72))
      if (!w || Math.abs(p - shown) < 0.002) return
      shown = p
      c.clearRect(0, 0, w, h)
      c.fillStyle = from === 'dark' ? INK : WHITE
      DRAW[kind](c, w, h, p)
    }
    const queue = () => { if (on) raf ||= requestAnimationFrame(paint) }
    const ro = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 1.5)
      w = el.clientWidth; h = el.clientHeight; el.width = w * d; el.height = h * d
      c.scale(d, d); shown = -1
      paint()
    })
    const io = new IntersectionObserver(([e]) => {
      if (on === e.isIntersecting) return
      on = e.isIntersecting
      if (on) { addEventListener('scroll', queue, { passive: true }); queue() } else removeEventListener('scroll', queue)
    }, { rootMargin: '80px 0px' })
    ro.observe(el); io.observe(el)
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', queue) }
  }, [kind, from])
  return <canvas ref={ref} className={`seam ${className}`} aria-hidden="true" />
}
