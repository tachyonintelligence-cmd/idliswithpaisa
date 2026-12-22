import { useEffect, useRef, useState } from 'react';
import { demos } from './demos.js';
import envelopes from './envelopes.json';
import { reducedMotion, useReveals } from './hooks.js';
import { asset } from '../config/site.js';

const NAME = [['S', 'Smart'], ['A', 'Adaptive'], ['A', 'Artificial'], ['N', 'Natural'], ['V', 'Voice'], ['I', 'Intelligence']];
const REST = [0.05, 0.12, 0.3, 0.55, 0.8, 1];
const BARS = 84;

const bars = Object.fromEntries(demos.map(({ id }) => {
  const { bands } = envelopes[id], len = bands[0].length;
  return [id, Array.from({ length: BARS }, (_, i) => {
    const from = Math.floor((i * len) / BARS), to = Math.max(from + 1, Math.floor(((i + 1) * len) / BARS));
    let top = 0;
    for (let f = from; f < to; f++) top = Math.max(top, bands.reduce((s, b) => s + +b[f], 0) / 54);
    return Math.max(0.04, top);
  })];
}));

const clock = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

export default function Saanvi() {
  const root = useReveals();
  const [id, setId] = useState('kn');
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [problem, setProblem] = useState(false);
  const audio = useRef(null), letters = useRef([]), level = useRef([...REST]);
  const demo = demos.find((d) => d.id === id), env = envelopes[id];
  const turn = Math.max(0, env.cues.findIndex(([a, b]) => time >= a && time < b));
  const ended = time >= env.duration - 0.05;
  const current = ended ? demo.turns.length - 1 : turn;

  const play = () => {
    setProblem(false);
    audio.current.play().catch((e) => { if (e.name !== 'AbortError') setProblem(true); });
  };
  const toggle = () => (playing ? audio.current.pause() : play());
  const choose = (next) => {
    if (next !== id) {
      setId(next); setTime(0);
      audio.current.src = asset(`audio/saanvi-${next}.mp3`);
    }
    play();
  };
  const seek = (v) => { audio.current.currentTime = v; setTime(v); };

  // Her voice drives the lettering: each letter follows one band of the recording.
  useEffect(() => {
    const still = reducedMotion();
    let raf = 0, last = 0;
    const paint = () => letters.current.forEach((el, i) => {
      const v = level.current[i];
      el.style.fontVariationSettings = `"wght" ${Math.round(100 + 800 * v)}`;
      el.style.transform = `scaleY(${(1 + (playing ? v * 0.22 : 0)).toFixed(3)})`;
    });
    const step = (ms) => {
      raf = requestAnimationFrame(step);
      if (ms - last < 30) return;
      last = ms;
      const t = audio.current.currentTime, f = Math.min(env.bands[0].length - 1, Math.floor(t * 25));
      let moving = false;
      level.current = level.current.map((v, i) => {
        const goal = playing && !still ? +env.bands[i][f] / 9 : REST[i];
        if (Math.abs(goal - v) > 0.01) moving = true;
        return v + (goal - v) * (playing ? (goal > v ? 0.6 : 0.28) : 0.14);
      });
      paint();
      if (playing) setTime(t);
      else if (!moving) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, id]);

  return (
    <div className="tx" ref={root}><div className="saanvi" id="saanvi">
      <h2 id="saanvi-h">
        <span className="sr">SAANVI: Smart Adaptive Artificial Natural Voice Intelligence</span>
        <span className="name" aria-hidden="true">
          {NAME.map(([l, w], i) => (
            <span key={w} className="col" data-r style={{ '--i': i }}>
              <b ref={(el) => { letters.current[i] = el; }} style={{ fontVariationSettings: `"wght" ${Math.round(100 + 800 * REST[i])}` }}>{l}</b>
              <small>{w}</small>
            </span>
          ))}
        </span>
        <span className="name-line" aria-hidden="true">Smart Adaptive Artificial Natural Voice Intelligence</span>
      </h2>

      <div className="demo">
        <div className="demo-side">
          <h3>Hear intelligence speak naturally.</h3>
          <div className="langs" role="group" aria-label="Choose a language to hear">
            {demos.map((d) => (
              <button key={d.id} aria-pressed={d.id === id} onClick={() => choose(d.id)}>
                <span lang={d.lang}>{d.native}</span>
                <small>{d.name === d.native ? d.title : `${d.name} · ${d.title}`}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="demo-main">
          <p className="demo-note">{demo.note}</p>
          <div className="lines">
            {demo.turns.map((t, i) => (
              <div key={id + i} className={`line ${t.file ? '' : 'them'}`} data-on={i === current} aria-hidden={i !== current}>
                <span className="who">{t.file ? 'SAANVI' : 'Customer'}</span>
                <p className="said" lang={t.file ? demo.lang : undefined}>{t.text}</p>
                {t.en && <p className="en">{t.en}</p>}
              </div>
            ))}
          </div>
          <div className="player">
            <button className="tx-btn play" onClick={toggle}>
              <span>
                <svg viewBox="0 0 12 14" aria-hidden="true">{playing ? <path d="M0 0h4v14H0zM8 0h4v14H8z" /> : <path d="M0 0l12 7L0 14z" />}</svg>
                {playing ? 'Pause' : ended ? 'Play again' : time > 0 ? 'Continue' : 'Experience SAANVI'}
              </span>
            </button>
            <div className="wave">
              <svg viewBox={`0 0 ${BARS * 4} 60`} preserveAspectRatio="none" aria-hidden="true">
                {bars[id].map((h, i) => <rect key={i} x={i * 4} width="2" y={30 - h * 30} height={h * 60} data-on={(i + 0.5) / BARS <= time / env.duration} />)}
              </svg>
              <input type="range" min="0" max={env.duration} step="0.1" value={Math.min(time, env.duration)} onChange={(e) => seek(+e.target.value)}
                aria-label={`Position in the ${demo.name} recording`} aria-valuetext={`${clock(time)} of ${clock(env.duration)}`} />
            </div>
            <span className="time">{clock(time)} / {clock(env.duration)}</span>
          </div>
          <p className="fine" role="status">{problem ? 'The recording could not be played. Please check your connection and try again.' : 'Original recordings of SAANVI’s voice, from scripted demonstrations. The customer’s side is shown as text.'}</p>
        </div>
      </div>

      <audio ref={audio} src={asset('audio/saanvi-kn.mp3')} preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setTime(env.duration); }} />

      <div className="can">
        <div data-r><h3>Calls and listens</h3><p>Outbound calls that hold a real conversation in Kannada, English and Hindi, one question at a time.</p></div>
        <div data-r><h3>Gets to a date</h3><p>Notes the day, time and branch a customer asks for, then hands it to your team to confirm.</p></div>
        <div data-r><h3>Follows through</h3><p>Calls back when asked, checks before the visit, and stops when a customer says no.</p></div>
        <a className="tx-link" href="#contact" data-r>Bring SAANVI to your business</a>
      </div>
    </div></div>
  );
}
