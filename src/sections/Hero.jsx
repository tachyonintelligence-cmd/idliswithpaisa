import { useEffect, useRef } from 'react'
import Accel from '../brand/Accel.jsx'
import { startField } from '../brand/field.js'
import { useProgress } from '../brand/Scene.jsx'

export default function Hero() {
  const canvas = useRef(null)
  const root = useRef(null)

  const stage = useRef(null)
  const out = useRef(null)
  const state = useRef({ leave: 0 })

  useEffect(() => startField(canvas.current, state.current), [])
  // Scrolling flies the reader into the face; its particles break apart around them and give way to white.
  useProgress(root, (p) => {
    state.current.leave = p
    stage.current.style.setProperty('--p', p.toFixed(4))
    out.current.style.opacity = Math.min(1, Math.max(0, (p - 0.74) / 0.2))
  }, 0)

  return (
    <div id="home" ref={root} className="tx scene-hero">
      <span className="scene-mark at-hero" data-theme="dark" data-surface />
      <section ref={stage} className="hero" data-theme="dark">
        <canvas ref={canvas} aria-hidden="true" />
        <h1>
          <Accel word="Intelligence" />
          <span className="hero-2"> that moves business forward.</span>
        </h1>
        <p className="hero-copy">We build intelligent AI systems that transform how businesses communicate, operate and grow.</p>
        <div className="hero-cta">
          <a className="tx-btn" href="#solutions"><span>Explore our intelligence</span></a>
          <a className="tx-link" href="#contact">Let’s talk</a>
        </div>
        <p className="hero-cue" aria-hidden="true"><i />Keep scrolling</p>
        <div ref={out} className="hero-out" aria-hidden="true" />
      </section>
    </div>
  )
}
