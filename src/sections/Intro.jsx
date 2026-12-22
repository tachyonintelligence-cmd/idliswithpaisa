import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Follow } from '../brand/Scene.jsx'
import { Reveal, SectionTag, useOnScreen } from '../components/ui.jsx'

const STATEMENT =
  'Tachyon develops AI systems designed to solve real operational problems: the call nobody picked up, the service date everyone forgot, the customer who left without a way to reach you again.'

function Word({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

function ScrollStatement() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.35', 'end 1.15'] })
  const words = STATEMENT.split(' ')
  return (
    <div ref={ref} className="scene scene-words"><div className="scene-hold"><p className="max-w-[24ch] text-[clamp(1.9rem,5.2vw,5.4rem)] font-medium leading-[1.1] tracking-[-0.038em]">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p></div></div>
  )
}

/* ---------------------------------------------------------------- diagrams */
const stroke = { stroke: '#050505', fill: 'none', strokeWidth: 1 }
const text = { fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', fill: '#050505' }

function Pulse({ d, dur = 2.6, delay = 0 }) {
  return (
    <circle r="3.5" fill="#050505">
      <animateMotion path={d} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
    </circle>
  )
}

function Box({ x, y, w = 100, children, solid }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="34" rx="4" fill={solid ? '#050505' : '#fff'} stroke="#050505" />
      <text x={x + w / 2} y={y + 21} textAnchor="middle" {...text} fill={solid ? '#fff' : '#050505'}>
        {children}
      </text>
    </g>
  )
}

function AutomationDiagram({ live }) {
  const main = 'M60 60 H240 V140'
  const yes = 'M240 140 H90 V218'
  const no = 'M240 140 H390 V218'
  return (
    <svg viewBox="0 0 480 280" role="img" aria-label="Diagram: an enquiry is routed either to automatic handling or to a person">
      {[main, yes, no].map((d, i) => (
        <g key={d}>
          <path d={d} {...stroke} className="flow-line" />
          {live && <Pulse d={d} delay={i === 0 ? 0 : 1.4 + i * 0.5} />}
        </g>
      ))}
      <Box x={14} y={43} w={110}>ENQUIRY</Box>
      <Box x={185} y={43} w={110}>UNDERSTAND</Box>
      <path d="M240 112 L268 140 L240 168 L212 140 Z" fill="#050505" />
      <Box x={30} y={218} w={120} solid>RESOLVE</Box>
      <Box x={330} y={218} w={120}>HAND OVER</Box>
      <text x="90" y="130" {...text}>ROUTINE</text>
      <text x="330" y="130" {...text}>NEEDS A PERSON</text>
    </svg>
  )
}

const PILLARS = [
  {
    title: 'Automation',
    body: 'Understanding is only useful when something happens next. We turn intent into completed work, and route the exceptions to a person with the context attached.',
    items: ['Intelligent workflows', 'Customer interaction systems', 'Business process automation'],
    Diagram: AutomationDiagram,
  },
]

// The camera rides with one enquiry, then pulls back to show the whole flow.
const RIDE = [[0, 0.144, 0.214, 3.6], [0.22, 0.5, 0.214, 3.6], [0.4, 0.5, 0.5, 3.6], [0.56, 0.19, 0.84, 3.2], [0.8, 0.5, 0.5, 1], [1, 0.5, 0.5, 1]]

function Pillar({ title, body, items, Diagram }) {
  const [ref, live] = useOnScreen('0px')
  return (
    <article ref={ref} data-offscreen={live ? undefined : ''}>
      <Follow stops={RIDE} caption={
        <>
          <h3 className="display text-[clamp(2.3rem,4.4vw,4.4rem)]">{title}</h3>
          <p className="lede mt-5 max-w-[30rem] text-slate">{body}</p>
          <ul className="mt-6 max-md:hidden">
            {items.map((item) => <li key={item} className="border-t border-ink/10 py-3 text-[0.95rem] tracking-tight">{item}</li>)}
          </ul>
        </>
      }>
        <Diagram live={live} />
      </Follow>
    </article>
  )
}

export default function Intro() {
  return (
    <div id="technology" className="lift">
      <section id="intro" aria-labelledby="intro-title" className="shell pb-6 pt-24 md:pb-10 md:pt-28 lg:pt-44">
        <SectionTag index="02">Applied intelligence</SectionTag>
        <Reveal>
          <h2 id="intro-title" className="display h-section mt-8 max-w-[14ch]">
            Beyond Artificial Intelligence. <span className="text-ash">Into Applied Intelligence.</span>
          </h2>
        </Reveal>
        <ScrollStatement />
        {PILLARS.map((p) => (
          <Pillar key={p.title} {...p} />
        ))}
      </section>
    </div>
  )
}
