import { useRef, useState } from 'react'
import { Tunnel, useHold, useProgress } from '../brand/Scene.jsx'
import { reducedMotion } from '../brand/hooks.js'
import '../brand/brand.css'

// The five stages and the message wording follow the built SRA product (silicon-honda-service-updates/app/src/workflow.js).
const stages = [
  { name: 'Received', does: 'The advisor opens the job and assigns a mechanic.', more: 'Condition photos are taken at drop-off, so everyone has the same record.', head: 'Your vehicle has arrived', note: 'We have checked in your vehicle for its first service. We will keep you updated here, with photos.' },
  { name: 'Inspection', does: 'The mechanic works from a phone, one step at a time.', more: 'Each person signs in to their own view: admin, advisor or mechanic.', head: 'Inspection started', note: 'Your vehicle is on the lift and your technician has begun the inspection.' },
  { name: 'Service', does: 'Every key step needs a photo. Extra work needs a yes.', more: 'The advisor prices what the mechanic found. Nothing extra begins until the customer approves it.', head: 'Your approval is needed', note: 'Front brake pads are at 2 mm. We suggest replacing them today.', replies: ['Approve', 'Skip'] },
  { name: 'Wash', does: 'Road tested, cleaned and photographed.', more: 'The dashboard shows the team where every vehicle stands.', head: 'Washed and cleaned', note: 'Road test done. Your vehicle has been washed and vacuumed.' },
  { name: 'Ready', does: 'Picked up with a full service report.', more: 'The customer rates the visit, and the next service reminder is already set.', head: 'Ready for pickup', note: 'Your vehicle is ready. Your service report is attached.', file: 'Service report' },
];

export default function Sra() {
  const [at, setAt] = useState(reducedMotion() ? 2 : 0);
  const root = useRef(null), hold = useRef(null);
  useHold(hold);
  // Scrolling walks through the visit; the stage names jump straight to a stage.
  useProgress(root, (p) => { if (!reducedMotion()) setAt(Math.min(stages.length - 1, Math.floor(p * stages.length))); }, 1, 0.4);
  const go = (i) => {
    if (reducedMotion()) { setAt(i); return; }
    const r = root.current.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + ((i + 0.5) / stages.length) * (r.height - innerHeight * 1.4), behavior: 'smooth' });
  };
  const s = stages[at];
  return (<>
    <Tunnel items={[...stages.map((x) => <p><b>{x.head}</b>{x.note}</p>), <p><b>Approve</b>Extra work starts only after a yes.</p>, <p><b>Service report</b>PDF</p>, <p><b>Photo added</b>Every key step has one.</p>, <p><b>Next service</b>Reminder set.</p>]}>
      <p className="display text-[clamp(2.7rem,6.4vw,7rem)]">The call is<br />only the start.</p>
    </Tunnel>
    <section ref={root} className="tx lift bg-ink scene-steps opens-next" id="sra" data-theme="dark" data-surface aria-labelledby="sra-h"><div ref={hold} className="sra hold">
      <div className="sra-head">
        <h2 id="sra-h">Service Reminder Automation <em>SRA</em></h2>
        <p>One system for the whole service visit. Your team records the work with photos. Your customer follows it on WhatsApp, from check-in to the next reminder.</p>
      </div>
      <div className="stages" role="group" aria-label="Stages of a service visit">
        {stages.map((x, i) => <button key={x.name} aria-pressed={i === at} data-done={i <= at} onClick={() => go(i)}>{x.name}</button>)}
      </div>
      <div className="step" key={at} aria-live="polite">
        <div>
          <p className="step-t">{s.does}</p>
          <p className="step-l">{s.more}</p>
        </div>
        <div>
          <p className="note-k">What the customer sees</p>
          <p className="note"><b>{s.head}</b>{s.note}</p>
          {s.replies && <p className="replies">{s.replies.map((r) => <span key={r}>{r}</span>)}</p>}
          {s.file && <p className="file"><span>{s.file}</span><span>PDF</span></p>}
        </div>
      </div>
      <p className="fine">Example messages. Built first for vehicle service, with a 20-step checklist that can be adapted to your work.</p>
    </div></section>
  </>);
}
