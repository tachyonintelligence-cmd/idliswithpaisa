import { useState } from 'react'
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
  const [at, setAt] = useState(2);
  const s = stages[at];
  return (
    <section className="tx" id="sra" data-theme="dark" data-surface aria-labelledby="sra-h"><div className="sra">
      <div className="sra-head">
        <h2 id="sra-h">Service Reminder Automation <em>SRA</em></h2>
        <p>One system for the whole service visit. Your team records the work with photos. Your customer follows it on WhatsApp, from check-in to the next reminder.</p>
      </div>
      <div className="stages" role="group" aria-label="Stages of a service visit">
        {stages.map((x, i) => <button key={x.name} aria-pressed={i === at} data-done={i <= at} onClick={() => setAt(i)}>{x.name}</button>)}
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
  );
}
