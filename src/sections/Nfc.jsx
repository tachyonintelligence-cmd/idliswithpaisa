import { useState } from 'react'
import { ArrowRight, Contact, FolderOpen, Info, RotateCw, Share2, Star, UserRound } from 'lucide-react'
import Card3D from '../components/nfc/Card3D.jsx'
import { Orbit } from '../brand/Scene.jsx'
import { Reveal, SectionTag, Tabs } from '../components/ui.jsx'

const PRODUCTS = [
  { id: 'business', label: 'NFC Business Cards', text: 'Your introduction, saved to their phone. Update the destination without reprinting the card.' },
  { id: 'review', label: 'Digital Review Cards', text: 'Place it at the counter. A tap opens your Google review page while the experience is still fresh.' },
  { id: 'portfolio', label: 'Digital Portfolio Cards', text: 'Hand over your best work. Designers, photographers and studios can open a portfolio in one tap.' },
  { id: 'acrylic', label: 'Acrylic NFC Cards', text: 'A clear, glass-like body with depth and a polished edge. Made to be noticed on a desk or counter.' },
  { id: 'metal', label: 'Metal NFC Cards', text: 'Brushed finish and real weight in the hand, for introductions that should feel considered.' },
  { id: 'pvc', label: 'PVC NFC Cards', text: 'Light, durable and practical for teams that hand out cards every day.' },
  { id: 'custom', label: 'Custom-branded NFC solutions', text: 'Your identity, material, finish and destination — designed around how your business meets people.' },
]

const ACCESS = [
  [UserRound, 'Digital business profiles'],
  [FolderOpen, 'Websites and portfolios'],
  [Contact, 'Contact information'],
  [Share2, 'Social media'],
  [Star, 'Google review pages'],
  [Info, 'Business information'],
]

const MATERIALS = [
  ['metal', 'Metal', 'Brushed, weighted, reflective'],
  ['acrylic', 'Acrylic', 'Clear, deep, polished edge'],
  ['pvc', 'PVC', 'Matte, light, durable'],
]

export default function Nfc() {
  const [id, setId] = useState('metal')
  const [flipped, setFlipped] = useState(false)
  const product = PRODUCTS.find((p) => p.id === id)

  return (
    <section className="over pb-20 md:pb-28 lg:pb-40" aria-labelledby="nfc-title">
      <span id="products" className="absolute top-[62svh] motion-reduce:top-0" />
      <h2 id="nfc-title" className="sr-only">One Tap. A World of Possibilities.</h2>
      <Orbit items={PRODUCTS.map((p) => <Card3D key={p.id} variant={p.id} flat sway={false} interactive={false} />)}>
        <SectionTag index="05">NFC intelligence</SectionTag>
        <p aria-hidden="true" className="display mt-6 text-[clamp(2.7rem,5.6vw,6.2rem)]">One Tap.<br /><span className="text-ash">A World of<br className="md:hidden" /> Possibilities.</span></p>
        <p className="mt-6 max-w-[22rem] text-slate md:max-w-md md:text-lg">Tap a card against an NFC-enabled smartphone and the right page opens. No app to install for the person receiving it.</p>
      </Orbit>
      <div className="shell">
        <div className="mt-6 grid gap-4 md:mt-10 md:gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-24 lg:order-2 lg:col-span-8 lg:self-start">
            <div className="relative overflow-hidden rounded-xl bg-[radial-gradient(120%_100%_at_50%_0%,#ffffff,#ececec_75%)]">
              <div className="grid min-h-[17rem] place-items-center px-[9%] py-8 sm:min-h-[28rem] md:py-14 lg:min-h-[32rem]">
                <Card3D key={id} variant={id} flipped={flipped} className="max-w-[31rem]" />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 pb-4">
                <p className="text-xs text-slate">Digital render · move across the card to tilt it</p>
                <button type="button" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped} className="btn btn-line !min-h-10 shrink-0 !px-4 !text-sm">
                  <RotateCw size={14} /> Flip
                </button>
              </div>
            </div>
            <p aria-live="polite" className="lede mt-5 min-h-[3.2em] max-w-xl">{product.text}</p>
          </div>

          <div className="lg:col-span-4">
            <Tabs
              label="NFC products"
              value={id}
              onChange={(v) => { setId(v); setFlipped(false) }}
              options={PRODUCTS.map((p, i) => ({
                id: p.id,
                label: (
                  <>
                    <span className="label w-6 shrink-0 opacity-60 max-md:hidden">{i + 1}</span>
                    <span className="flex-1 text-left">{p.label}</span>
                    <ArrowRight size={16} className="shrink-0 opacity-0 transition-opacity max-md:hidden group-aria-selected:opacity-100" />
                  </>
                ),
              }))}
              className="max-md:flex max-md:flex-wrap max-md:gap-2 md:grid md:grid-cols-2 md:gap-x-6 lg:block"
              itemClass={(on) =>
                `group flex items-center gap-3 tracking-tight transition-[color,padding] duration-300 max-md:min-h-11 max-md:rounded-full max-md:border max-md:px-4 max-md:text-[0.95rem] md:w-full md:border-t md:border-ink/12 md:py-4 md:text-[1.1rem] lg:py-5 lg:text-[1.3rem] ${on ? 'max-md:border-ink max-md:bg-ink max-md:text-white md:pl-2 md:text-ink' : 'text-slate max-md:border-ink/25 hover:text-ink'}`
              }
            />
          </div>
        </div>

        <div className="mt-28 max-md:hidden lg:mt-40">
          <Reveal>
            <h3 className="display max-w-[16ch] text-[clamp(2rem,4vw,3.4rem)]">Three materials. Three first impressions.</h3>
          </Reveal>
          <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-3">
            {MATERIALS.map(([variant, name, note], i) => (
              <Reveal key={variant} delay={i * 0.1}>
                <div className="px-3"><Card3D variant={variant} sway={false} /></div>
                <p className="mt-12 border-t border-ink/12 pt-4 text-xl font-medium tracking-tight">{name}</p>
                <p className="text-slate">{note}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-5 border-t border-ink pt-8 md:mt-28 md:gap-10 md:pt-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h3 className="display text-[clamp(1.9rem,3vw,2.7rem)]">What a tap can open.</h3>
          </Reveal>
          <ul className="grid grid-cols-2 gap-x-5 md:gap-x-8 lg:col-span-8">
            {ACCESS.map(([Icon, label], i) => (
              <Reveal as="li" key={label} delay={(i % 2) * 0.07} className="flex items-center gap-3 border-b border-ink/12 py-3 text-[0.95rem] leading-tight md:gap-4 md:py-5 md:text-lg tracking-tight">
                <Icon size={20} strokeWidth={1.5} className="shrink-0" /> {label}
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
