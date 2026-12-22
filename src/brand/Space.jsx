import { useEffect, useRef } from 'react'
import { reducedMotion } from './hooks.js'
import './space.css'

// Pixel stars, a few small space objects and passing shooting stars.
// Dark sections only: white bodies with a thin pink and neon blue sparkle around the outline (space.css).
// Places are worked out once per section, before it comes into view, so nothing is measured while scrolling.

/* ---------- sprites: lists of [x, y, opacity] cells, one list per animation frame ---------- */
const art = (rows) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [[x, y, 1]] : c === '+' ? [[x, y, 0.45]] : [])))

const STARS = [
  [art(['#'])],
  [art(['.#.', '###', '.#.']), art(['...', '.#.', '...'])],
  [art(['..#..', '..#..', '##.##', '..#..', '..#..']), art(['.....', '..#..', '.###.', '..#..', '.....'])],
  [art(['..+..', '.+#+.', '+###+', '.+#+.', '..+..']), art(['.....', '..+..', '.+#+.', '..+..', '.....'])],
]

function blackHole() {
  return [0, 1, 2, 3].map((frame) => {
    const cells = []
    for (let y = 0; y < 15; y++) for (let x = 0; x < 23; x++) {
      const dx = x - 11, dy = y - 7, r = Math.hypot(dx, dy), disc = Math.hypot(dx / 2.5, (dy + dx * 0.16) / 0.62)
      const turning = (Math.round(Math.atan2(dy, dx) * 2.6 + r) + frame + 40) % 4
      if (r > 4.1 && r < 5.4) cells.push([x, y, 1]) // the bright ring of light
      else if (disc < 4.5 && disc > 1.5 && (r >= 5.4 || dy + dx * 0.16 > 0.6)) cells.push([x, y, turning ? 0.9 : 0.25]) // the disc, passing in front
      else if (r >= 5.4 && r < 6.6 && turning === 0) cells.push([x, y, 0.4])
    }
    return cells
  })
}

function planet() {
  const cells = []
  for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) {
    const dx = x - 10, dy = y - 6, r = Math.hypot(dx, dy), ring = Math.hypot(dx / 2.4, (dy + dx * 0.28) / 0.55)
    if (ring > 3.2 && ring < 4.3 && (r > 5.2 || dy + dx * 0.28 > 0)) cells.push([x, y, 1])
    else if (r < 4.6 && ring >= 4.3) { if (dx + dy < 0 || (x + y) % 2) cells.push([x, y, dx + dy < -2 ? 0.95 : 0.6]) }
    else if (r < 4.6 && ring <= 3.2 && (dx + dy < 0 || (x + y) % 2)) cells.push([x, y, 0.7])
  }
  return [cells]
}

const satellite = [
  art(['###.......###', '#+#...#...#+#', '###..###..###', '#+#######+##.', '###..###..###', '#+#...#...#+#', '###.......###']),
  art(['###...+...###', '#+#...#...#+#', '###..###..###', '#+#######+##.', '###..###..###', '#+#...#...#+#', '###.......###']),
]
const moon = [art(['..####..', '.##+....', '##+.....', '##......', '##......', '##+.....', '.##+....', '..####..'])]

const NS = 'http://www.w3.org/2000/svg'
// A thin broken outline just outside the silhouette. Each piece is pink or blue and belongs to one of two groups that twinkle in turn.
function outline(cells) {
  const solid = new Set(cells.filter((c) => c[2] > 0.3).map(([x, y]) => `${x},${y}`)), d = { 'p s1': '', 'p s2': '', 'b s1': '', 'b s2': '' }, T = 0.34
  for (const key of solid) {
    const [x, y] = key.split(',').map(Number)
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      if (solid.has(`${x + dx},${y + dy}`)) continue
      const r = hash(x * 7.3 + y * 13.7 + dx * 3.1 + dy * 5.9)
      d[`${r < 0.5 ? 'p' : 'b'} ${(r * 10) % 1 < 0.5 ? 's1' : 's2'}`] += dx
        ? `M${dx > 0 ? x + 1 : x - T} ${y}h${T}v1h${-T}z`
        : `M${x} ${dy > 0 ? y + 1 : y - T}h1v${T}h-1z`
    }
  }
  return d
}
function draw(frames, cell) {
  const w = Math.max(...frames.flat().map((c) => c[0])) + 3, h = Math.max(...frames.flat().map((c) => c[1])) + 3 // one spare cell all round
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', `-1 -1 ${w} ${h}`)
  svg.setAttribute('width', w * cell); svg.setAttribute('height', h * cell)
  svg.setAttribute('shape-rendering', 'crispEdges')
  svg.dataset.frames = frames.length
  for (const cells of frames) {
    const g = document.createElementNS(NS, 'g')
    const tones = {}
    for (const [x, y, o] of cells) tones[o] = (tones[o] || '') + `M${x} ${y}h1v1h-1z`
    for (const [o, d] of Object.entries(tones)) {
      const body = document.createElementNS(NS, 'path')
      body.setAttribute('d', d); body.setAttribute('opacity', o)
      g.append(body)
    }
    for (const [name, d] of Object.entries(outline(cells))) {
      if (!d) continue
      const line = document.createElementNS(NS, 'path')
      line.setAttribute('class', name); line.setAttribute('d', d)
      g.append(line)
    }
    svg.append(g)
  }
  return { svg, w: w * cell, h: h * cell }
}

/* ---------- placing ---------- */
// The same page always gets the same sky.
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }

// Is this element's own background light (true), dark (false) or see-through (null)?
const known = new Map()
let ctx
function shade(el) {
  const bg = getComputedStyle(el).backgroundColor
  if (!known.has(bg)) {
    ctx ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = bg; ctx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
    known.set(bg, a < 128 ? null : r + g + b > 384)
  }
  return known.get(bg)
}
function isDark(el) {
  for (; el; el = el.parentElement) { const s = shade(el); if (s !== null) return !s }
  return false
}

// Everything in the section a star must keep clear of, as boxes measured from the section's corner.
const SOLID = new Set(['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'LABEL', 'IMG', 'CANVAS', 'TABLE', 'LI', 'PRE', 'svg'])
function obstacles(section, box) {
  const list = []
  for (const el of section.querySelectorAll('*')) {
    if (el.ownerSVGElement) continue
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
    if (!text && !SOLID.has(el.tagName) && !shade(el)) continue
    // Letters and words that animate on their own are covered by the line they belong to.
    const line = text && el.parentElement !== section && el.tagName === 'SPAN' ? el.parentElement : el
    const r = line.getBoundingClientRect()
    if (!r.width || !r.height) continue
    let top = r.top, bottom = r.bottom
    for (let up = el; up !== section; up = up.parentElement) {
      if (getComputedStyle(up).position !== 'sticky') continue
      const run = up.parentElement.getBoundingClientRect() // it slides along its parent
      top = Math.min(top, run.top); bottom = Math.max(bottom, run.bottom)
    }
    top -= 40 // text that has not slid into place yet sits lower than where it ends up
    list.push([r.left - box.left, top - box.top, r.right - box.left, bottom - box.top])
  }
  return list
}

export default function Space() {
  const root = useRef(null)

  useEffect(() => {
    const sky = root.current, still = reducedMotion(), small = innerWidth < 760
    const ROW = small ? 135 : 92 // one star is considered for every row of this height
    const THINGS = [blackHole(), planet(), moon, satellite]
    const areas = new Map() // dark section -> its layer of stars
    const soon = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 700 }) : (fn) => setTimeout(fn, 60)
    let gone = false, timer = 0

    const fill = (section, area) => {
      if (gone || !area.stale || !area.near) return
      area.stale = false
      const box = section.getBoundingClientRect(), taken = obstacles(section, box), stars = []
      const cell = small ? 2 : 3
      let things = 0
      for (let n = 0; n * ROW < box.height - 60; n++) {
        const seed = n + area.seed, big = n % 3 === 1
        const { svg, w, h } = draw(big ? THINGS[(things + area.seed) % THINGS.length] : STARS[Math.floor(hash(seed + 0.3) * STARS.length)], cell)
        const y = (small ? 84 : 158) + n * ROW + hash(seed) * ROW * 0.6
        if (y + h > box.height - 16) continue
        for (let i = 0; i < 14; i++) {
          const x = 16 + hash(seed * 14 + i + 0.7) * (box.width - w - 32), m = big ? 22 : 14
          if (taken.some(([l, t, r, b]) => x < r + m && x + w > l - m && y < b + m && y + h > t - m)) continue
          svg.setAttribute('class', big ? 'px-thing' : 'px-star')
          svg.dataset.late = n % 2
          svg.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px`
          if (big) things++
          stars.push(svg); taken.push([x - 26, y - 10, x + w + 26, y + h + 10])
          break
        }
      }
      area.layer.replaceChildren(...stars)
    }

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const area = areas.get(e.target)
        if (!area) continue
        area.near = e.isIntersecting
        area.layer.hidden = !area.near
        if (area.near && area.stale) soon(() => fill(e.target, area))
      }
    }, { rootMargin: '70% 0px' })

    // Finds the dark sections and keeps each layer lined up with its section as the page loads or reflows.
    const sync = () => {
      timer = 0
      for (const section of document.querySelectorAll('main section, footer, [data-sky]')) {
        if (section.parentElement.closest('section') && !section.hasAttribute('data-sky')) continue
        if (section.classList.contains('hero')) continue // it holds still while the reader flies through it
        let area = areas.get(section)
        if (!area) {
          if (!isDark(section)) continue
          const layer = document.createElement('div')
          layer.hidden = true
          area = { layer, seed: areas.size * 37 + 5, stale: true, near: false, w: 0, h: 0 }
          areas.set(section, area); sky.append(layer); io.observe(section)
        }
        const r = section.getBoundingClientRect()
        area.top = r.top + scrollY
        area.layer.style.top = `${Math.round(area.top)}px`
        if (Math.abs(r.width - area.w) > 1 || Math.abs(r.height - area.h) > 1) { area.w = r.width; area.h = r.height; area.layer.style.height = `${Math.floor(r.height)}px`; area.stale = true }
        if (area.stale && area.near) soon(() => fill(section, area))
      }
      areas.forEach((area, section) => { if (!section.isConnected) { io.unobserve(section); area.layer.remove(); areas.delete(section) } })
    }
    const later = () => { timer ||= setTimeout(sync, 350) }
    const ro = new ResizeObserver(later)
    ro.observe(document.body)
    // Tabs and steps can swap text without changing the height.
    const onClick = (e) => { const section = e.target.closest?.('[data-sky], main section'), area = areas.get(section); if (area) { area.stale = true; later() } }

    let flying = 0, travelled = 0, next = 500, last = scrollY, lastFlight = 0
    const shoot = () => {
      if (still || document.hidden || flying >= (small ? 2 : 3) || performance.now() - lastFlight < 650) return
      // A flight stays inside one dark section, so it never reaches a white one.
      let area, from = 0, to = 0
      for (const a of areas.values()) {
        const t = Math.max(scrollY, a.top), b = Math.min(scrollY + innerHeight, a.top + a.h)
        if (b - t > to - from) { area = a; from = t; to = b }
      }
      if (!area || to - from < 260) return
      lastFlight = performance.now()
      flying++
      const cell = Math.random() < 0.35 ? 3 : 2, size = 12 + Math.floor(Math.random() * 10), left = Math.random() < 0.5
      const { svg, h } = draw([Array.from({ length: size }, (_, i) => [left ? size - 1 - i : i, i, ((i + 1) / size) ** 1.8])], cell)
      const y = from + Math.random() * (to - from) * 0.4, go = Math.min(260 + Math.random() * 320, area.top + area.h - y - h - 8)
      svg.setAttribute('class', 'px-shot')
      svg.style.left = `${(left ? 0.35 + Math.random() * 0.6 : Math.random() * 0.6) * innerWidth}px`; svg.style.top = `${y - area.top}px`
      area.layer.append(svg)
      const fly = svg.animate(
        [{ transform: 'none', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.9, offset: 0.65 }, { transform: `translate(${left ? -go : go}px, ${go}px)`, opacity: 0 }],
        { duration: 900 + go, easing: 'linear' },
      )
      fly.onfinish = fly.oncancel = () => { svg.remove(); flying-- }
    }
    const onScroll = () => {
      travelled += Math.abs(scrollY - last); last = scrollY
      if (travelled > next) { travelled = 0; next = 420 + Math.random() * 680; shoot() }
    }

    // One slow clock turns every sprite, like an old game, instead of an animation for each.
    let t = 0
    sky.dataset.t = 0
    const clock = still ? 0 : setInterval(() => {
      if (document.hidden) return
      t = (t + 1) % 4; sky.dataset.t = t
      if (t === 0 && Math.random() < 0.3) shoot()
    }, 450)
    later()
    addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('click', onClick)
    return () => {
      gone = true
      clearTimeout(timer); clearInterval(clock); io.disconnect(); ro.disconnect()
      removeEventListener('scroll', onScroll); document.removeEventListener('click', onClick)
      sky.replaceChildren()
    }
  }, [])

  return <div ref={root} className="px-sky" aria-hidden="true" />
}
