import { useEffect, useRef } from 'react'
import Accel from '../brand/Accel.jsx'
import { startField } from '../brand/field.js'
import { reducedMotion } from '../brand/hooks.js'

export default function Hero() {
  const canvas = useRef(null)
  const root = useRef(null)

  useEffect(() => {
    const state = { leave: 0 }
    const stop = startField(canvas.current, state)
    // As the hero scrolls away, the face streams off with the voice.
    const onScroll = () => {
      const r = root.current.getBoundingClientRect()
      state.leave = Math.min(1, Math.max(0, -r.top / r.height))
    }
    if (!reducedMotion()) window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      stop()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div id="home" ref={root} className="tx" data-theme="dark" data-surface>
      <section className="hero">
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
      </section>
    </div>
  )
}
