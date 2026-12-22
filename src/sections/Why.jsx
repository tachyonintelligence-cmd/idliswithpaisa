import { Passing } from '../brand/Scene.jsx'
import { SectionTag } from '../components/ui.jsx'

const PRINCIPLES = [
  ['Indian-language-first intelligence.', 'We start from how people here actually speak — mixed languages, regional rhythm and all — instead of translating an English product afterwards.'],
  ['Speed-driven engineering.', 'Delay is a design flaw. We treat response time as part of the product, from the pipeline architecture to the page you are reading.'],
  ['Real-world AI applications.', 'A system earns its place by finishing a job: an appointment booked, a reminder sent, a follow-up that happens.'],
  ['Modular and scalable systems.', 'Begin with the one problem that hurts most. Add capabilities as they prove useful, without rebuilding what already works.'],
  ['Human-centred technology.', 'People stay in charge. Clear handovers, visible decisions and an easy route to a person when the machine should step aside.'],
  ['Continuous innovation.', 'Models and methods change quickly. We design so that better components can replace older ones.'],
]

export default function Why() {
  return (
    <section id="about" aria-labelledby="why-title">
      <Passing items={[
        <>
          <SectionTag index="07">Why Tachyon</SectionTag>
          <h2 id="why-title" className="display mt-7 max-w-[13ch] text-[clamp(2.8rem,7vw,7.6rem)]">Built for the Next Generation of Business.</h2>
        </>,
        ...PRINCIPLES.map(([title, body], i) => (
          <>
            <span className="label text-slate">{String(i + 1).padStart(2, '0')} / {String(PRINCIPLES.length).padStart(2, '0')}</span>
            <h3 className="display mt-6 max-w-[15ch] text-[clamp(2.4rem,6vw,6.4rem)]">{title}</h3>
            <p className="mt-6 max-w-xl leading-relaxed text-slate max-md:hidden md:text-lg">{body}</p>
          </>
        )),
      ]} />
    </section>
  )
}
