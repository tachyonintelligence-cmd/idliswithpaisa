import { useEffect, useRef } from 'react'
import { reducedMotion } from './hooks.js'
import './scenes.css'

// Full-screen scenes: the screen holds still while scrolling drives what happens in it.

/** Calls back with 0 to 1 as the tall element passes the screen. Follows the scroll with a little weight. */
export function useProgress(ref, onChange, still = 1, tail = 0) { // tail: screens left at the end for the next scene to open over
  const call = useRef(onChange)
  call.current = onChange
  useEffect(() => {
    if (reducedMotion()) { call.current(still); return }
    const el = ref.current
    let raf = 0, p = -1, before = 0, on = false
    const goal = () => {
      const r = el.getBoundingClientRect()
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight * (1 + tail))))
    }
    const step = (now) => {
      const g = goal(), dt = Math.min(60, Math.max(0, now - before))
      before = now
      p = p < 0 ? g : p + (g - p) * (1 - Math.exp(-dt / 95))
      const done = Math.abs(g - p) < 0.0006
      if (done) p = g
      call.current(p)
      raf = done || !on ? 0 : requestAnimationFrame(step)
    }
    const wake = () => { if (on && !raf) { before = performance.now(); raf = requestAnimationFrame(step) } }
    const io = new IntersectionObserver(([e]) => {
      if (on === e.isIntersecting) return
      on = e.isIntersecting
      if (on) addEventListener('scroll', wake, { passive: true }); else { removeEventListener('scroll', wake); p = -1 }
      if (on) wake()
    }, { rootMargin: '20% 0px' })
    io.observe(el); addEventListener('resize', wake)
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', wake); removeEventListener('resize', wake) }
  }, [ref, still, tail])
}

/** Keeps a block on screen while its parent scrolls past. Blocks taller than the screen hold at their lower end. */
export function useHold(ref) {
  useEffect(() => {
    const el = ref.current
    const fit = () => { el.style.top = `${Math.min(0, innerHeight - el.offsetHeight)}px` }
    const ro = new ResizeObserver(fit)
    ro.observe(el); addEventListener('resize', fit)
    return () => { ro.disconnect(); removeEventListener('resize', fit) }
  }, [ref])
}

const rand = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
const part = (p, from, to) => { const x = Math.min(1, Math.max(0, (p - from) / (to - from))); return x * x * (3 - 2 * x) }

/** Into SAANVI: a small dark window, with a voice inside, grows until it is the whole screen. */
export function Portal() {
  const root = useRef(null), win = useRef(null), canvas = useRef(null), words = useRef(null)
  useProgress(root, (p) => {
    const e = part(p, 0, 0.55), small = innerWidth < 760
    win.current.style.clipPath = `inset(${(small ? 38 : 36) * (1 - e)}% ${(small ? 14 : 31) * (1 - e)}% round ${22 * (1 - e)}px)`
    words.current.style.transform = `scale(${1 + e * 1.5})`
    words.current.style.opacity = 1 - Math.min(1, p * 2.6)
    const el = canvas.current, d = Math.min(devicePixelRatio || 1, 1.5), w = el.clientWidth, h = el.clientHeight
    if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d) }
    const c = el.getContext('2d')
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.strokeStyle = '#fff'
    const lines = small ? 13 : 22, calm = part(p, 0.5, 0.85)
    for (let l = 0; l < lines; l++) {
      const k = l / (lines - 1) - 0.5
      c.globalAlpha = (0.25 + 0.75 * (1 - Math.abs(k) * 2)) * (1 - calm)
      c.beginPath()
      for (let x = 0; x <= w; x += small ? 7 : 9) {
        const u = x / w - 0.5, body = Math.exp(-u * u * (18 - 14 * e))
        const y = h / 2 + k * h * (0.1 + e * 0.75) + Math.sin(u * 34 + p * 15 + l * 0.5) * Math.sin(u * 11 - p * 6) * h * (0.09 + 0.13 * e) * body * (1 - calm)
        if (x) c.lineTo(x, y); else c.moveTo(x, y)
      }
      c.stroke()
    }
  })
  return (
    <div ref={root} className="scene scene-portal" aria-hidden="true">
      <span className="scene-mark at-end" data-theme="dark" data-surface />
      <div className="scene-hold">
        <div ref={words} className="portal-words"><span>ಕನ್ನಡ</span><span>English</span><span>हिन्दी</span><span>தமிழ்</span></div>
        <div ref={win} className="portal-win" data-theme="dark"><canvas ref={canvas} /></div>
      </div>
    </div>
  )
}

/** Cards travel an arc around whatever is in the middle. */
export function Orbit({ items, children }) {
  const root = useRef(null), cards = useRef([]), page = useRef(null), words = useRef(null)
  useProgress(root, (all) => {
    // First a white card grows until it is the page, then the cards arrive.
    const o = part(all, 0, 0.26), p = Math.max(0, (all - 0.16) / 0.84)
    page.current.style.transform = `scale(${o.toFixed(4)})`
    words.current.style.opacity = part(o, 0.45, 0.9)
    const w = root.current.clientWidth, h = innerHeight, small = w < 760
    cards.current.forEach((el, i) => {
      if (!el) return
      const u = 0.09 + (items.length - 1 - i) * (0.86 / items.length) - (1 - p) * 0.95
      const a = (18 + u * 318) * (Math.PI / 180), x = Math.cos(a), y = Math.sin(a)
      const near = 0.78 + 0.26 * y, ends = Math.min(1, Math.max(0, u * 9)) * Math.min(1, Math.max(0, (1.02 - u) * 9))
      el.style.transform = `translate(-50%, -50%) translate3d(${(x * w * (small ? 0.31 : 0.405)).toFixed(1)}px, ${(y * h * (small ? 0.36 : 0.33)).toFixed(1)}px, 0) rotate(${(-x * 9).toFixed(2)}deg) scale(${near.toFixed(3)})`
      el.style.opacity = small ? ends * Math.min(1, Math.max(0, (Math.abs(y) - 0.6) * 5)) : ends
    })
  })
  return (
    <div ref={root} className="scene scene-orbit">
      <span className="scene-mark at-white" data-theme="light" data-surface />
      <div className="scene-hold"><div ref={page} className="scene-page is-card bg-paper" />
        {items.map((it, i) => <div key={i} ref={(el) => { cards.current[i] = el }} className="orbit-card" aria-hidden="true">{it}</div>)}
        <div ref={words} className="orbit-mid">{children}</div>
      </div>
    </div>
  )
}

/** A headline that starts around the reader and pulls back into place. */
export function Arrive({ children }) {
  const root = useRef(null), text = useRef(null), page = useRef(null)
  useProgress(root, (p) => {
    const o = part(p, 0, 0.42), e = 1 - (1 - Math.min(1, Math.max(0, (p - 0.08) / 0.8))) ** 3
    page.current.style.transform = `scaleY(${o.toFixed(4)})`
    text.current.style.transform = `scale(${(4.2 - 3.2 * e).toFixed(4)})`
    text.current.style.opacity = 0.15 + 0.85 * e
  })
  return <div ref={root} className="scene scene-arrive"><span className="scene-mark at-open" data-theme="dark" data-surface /><div className="scene-hold"><div ref={page} className="scene-page bg-ink" /><div ref={text} className="arrive-text">{children}</div></div></div>
}

/** Cards rush out of the distance and past the reader. */
export function Tunnel({ items, children }) {
  const root = useRef(null), cards = useRef([]), mid = useRef(null)
  useProgress(root, (p) => {
    const w = root.current.clientWidth, h = innerHeight, small = w < 760, n = items.length
    cards.current.forEach((el, i) => {
      if (!el) return
      const d = p * 1.75 + 0.12 - (i / n) * 0.95, a = i * 2.4 + 0.5, on = d > 0 && d < 1
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.transform = `translate(-50%, -50%) translate3d(${(Math.cos(a) * w * (small ? 0.42 : 0.4)).toFixed(1)}px, ${(Math.sin(a) * h * 0.4).toFixed(1)}px, ${(-2600 + d * 3250).toFixed(0)}px) rotateY(${(-Math.cos(a) * 24).toFixed(1)}deg) rotateX(${(Math.sin(a) * 16).toFixed(1)}deg)`
      el.style.opacity = Math.min(1, d * 4, (1 - d) * 7)
    })
    mid.current.style.opacity = part(p, 0, 0.18) * (1 - part(p, 0.86, 1))
    mid.current.style.transform = `scale(${0.82 + p * 0.3})`
  })
  return (
    <div ref={root} className="scene scene-tunnel bg-ink text-white" data-theme="dark" data-surface>
      <div className="scene-hold">
        <div ref={mid} className="orbit-mid tunnel-mid">{children}</div>
        {items.map((it, i) => <div key={i} ref={(el) => { cards.current[i] = el }} className="tunnel-card" aria-hidden="true">{it}</div>)}
      </div>
    </div>
  )
}

/** A camera that travels over a drawing. stops: [progress, x, y, zoom], x and y as fractions of the drawing. */
export function Follow({ stops, children, caption }) {
  const root = useRef(null), art = useRef(null), text = useRef(null)
  useProgress(root, (p) => {
    let i = 0
    while (i < stops.length - 2 && p > stops[i + 1][0]) i++
    const a = stops[i], b = stops[i + 1], k = part(p, a[0], b[0]), at = (n) => a[n] + (b[n] - a[n]) * k, z = at(3)
    art.current.style.transform = `scale(${z.toFixed(4)}) translate(${((0.5 - at(1)) * 100).toFixed(3)}%, ${((0.5 - at(2)) * 100).toFixed(3)}%)`
    text.current.style.opacity = part(p, 0.74, 0.92)
    text.current.style.transform = `translateY(${(1 - part(p, 0.74, 0.92)) * 50}px)`
  })
  return (
    <div ref={root} className="scene scene-follow">
      <div className="scene-hold">
        <div className="follow-stage"><div ref={art} className="follow-art">{children}</div></div>
        <div ref={text} className="follow-text">{caption}</div>
      </div>
    </div>
  )
}

/** Statements that come out of the distance, pause, and pass through the reader. */
export function Passing({ items }) {
  const root = useRef(null), list = useRef(null)
  useProgress(root, (p) => {
    const n = items.length, at = p * (n - 0.45)
    ;[...list.current.children].forEach((el, i) => {
      const t = at - i, d = i === 0 && t < 0.5 ? Math.max(0, t - 0.25) : i === n - 1 && t > 0.3 ? 0 : t - 0.4
      const hold = Math.sign(d) * Math.max(0, Math.abs(d) - 0.17), on = Math.abs(hold) < 0.5
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.opacity = Math.max(0, 1 - Math.abs(hold) * (hold > 0 ? 2.6 : 2.2))
      el.style.transform = `scale(${Math.exp(hold * (hold > 0 ? 4.2 : 2.6)).toFixed(4)})`
    })
  }, 1, 0.4)
  return (
    <div ref={root} className="scene scene-passing">
      <div className="scene-hold"><ol ref={list} className="passing">{items.map((it, i) => <li key={i}>{it}</li>)}</ol></div>
    </div>
  )
}

/** Pixel stars streak outward while a black hole grows until nothing is left but dark. */
export function Warp() {
  const root = useRef(null), canvas = useRef(null)
  useProgress(root, (p) => {
    const el = canvas.current, w = el.clientWidth, h = el.clientHeight, small = w < 760, px = small ? 3 : 4
    const W = Math.ceil(w / px), H = Math.ceil(h / px)
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H }
    const c = el.getContext('2d'), cx = W / 2, cy = H / 2, far = Math.hypot(cx, cy)
    c.clearRect(0, 0, W, H)
    const fade = part(p, 0, 0.12) * (1 - part(p, 0.86, 1)), hole = (small ? 0.07 : 0.05) * far + part(p, 0.25, 1) ** 2 * far * 1.25
    for (let i = 0, n = small ? 170 : 420; i < n; i++) {
      const a = rand(i) * 6.283, d = (rand(i + 0.31) + p * (0.7 + rand(i + 0.7) * 1.5)) % 1, r = d * d * far * 1.1, len = 1 + d * d * (small ? 14 : 26)
      if (r < hole * 1.1) continue
      c.fillStyle = i % 9 === 0 ? '#ff6ec7' : i % 9 === 4 ? '#4de3ff' : '#fff'
      c.globalAlpha = fade * Math.min(1, d * 1.6)
      for (let k = 0; k < len; k += 1) c.fillRect(Math.round(cx + Math.cos(a) * (r + k)), Math.round(cy + Math.sin(a) * (r + k)), 1, 1)
    }
    // the ring of light and the disc, drawn on the same coarse grid
    const steps = Math.min(1400, Math.round(hole * 9))
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * 6.283, turn = (Math.floor(a * 9 + p * 46) % 4) / 4
      c.globalAlpha = fade * (0.55 + 0.45 * turn); c.fillStyle = '#fff'
      c.fillRect(Math.round(cx + Math.cos(a) * hole), Math.round(cy + Math.sin(a) * hole), 1, 1)
      const q = hole * (1.45 + 0.85 * rand(i + 0.2)), y = Math.sin(a) * q * 0.2 + Math.cos(a) * q * 0.14
      if (Math.sin(a) < 0 && Math.hypot(Math.cos(a) * q, y) < hole) continue
      c.fillStyle = turn > 0.6 ? '#ff6ec7' : turn < 0.2 ? '#4de3ff' : '#fff'; c.globalAlpha = fade * 0.8
      c.fillRect(Math.round(cx + Math.cos(a) * q), Math.round(cy + y), 1, 1)
    }
    c.globalAlpha = 1
  })
  return <div ref={root} className="scene scene-warp bg-ink" data-theme="dark" data-surface aria-hidden="true"><div className="scene-hold"><canvas ref={canvas} /></div></div>
}
