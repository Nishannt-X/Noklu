import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { DARES, DARE_MAX, SHORTLIST } from '../data/content.js'
import { useStore } from '../store.jsx'
import { calm, goTo, honk, jiggle } from '../lib.js'
import { Burst, Lock, Mandala, Tick } from './Art.jsx'

const Postbox = ({ state }) => (
  <div className={'pbox s-' + state}>
    <svg viewBox="0 0 300 330" aria-hidden="true">
      <ellipse cx="150" cy="318" rx="122" ry="10" fill="#2A0714" opacity=".35" />
      <path d="M44 290h212v26H44z" fill="#2A0714" /><path d="M52 92h196v204H52z" fill="#FF4F9A" stroke="#2A0714" strokeWidth="6" />
      <path d="M52 92h34v204H52z" fill="#FF9CC6" /><path d="M222 92h26v204h-26z" fill="#D92E78" />
      <path d="M36 92c0-54 50-78 114-78s114 24 114 78z" fill="#D3122F" stroke="#2A0714" strokeWidth="6" strokeLinejoin="round" />
      <path d="M62 78c6-28 34-42 66-46" stroke="#FF7D8E" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M30 88h240v18H30z" fill="#FFC21A" stroke="#2A0714" strokeWidth="6" strokeLinejoin="round" />
      <rect x="82" y="126" width="136" height="26" rx="8" fill="#2A0714" stroke="#FFC21A" strokeWidth="5" />
      <text x="150" y="206" textAnchor="middle" fontFamily="Modak" fontSize="44" fill="#FFF3DC" stroke="#2A0714" strokeWidth="7" paintOrder="stroke">हिम्मत</text>
      <g transform="translate(150 252)">{[-66, 66].map(x => <g key={x} transform={`translate(${x} 0)`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} rx="7" ry="12" cy="-11" transform={`rotate(${a})`} fill="#FFC21A" stroke="#2A0714" strokeWidth="2" />)}<circle r="5.500" fill="#D3122F" /></g>)}<path d="M-40 0C-20-16 20-16 40 0 20 16-20 16-40 0" fill="#17A6BE" stroke="#2A0714" strokeWidth="3" /><circle r="7" fill="#FFC21A" /></g>
    </svg>
    {state === 'locked' && <span className="lock"><Lock /></span>}
    {state === 'sent' && <span className="letter" />}
    {state === 'picked' && <Burst fill="var(--lime)" n={13}>Picked!</Burst>}
  </div>)

const demoDare = 'Hand out pouches at Marine Drive at sunrise'
export function DarePanel({ state, order, text = '', onState, onText, still, onWall }) {
  const [no, setNo] = useState(''), [ph, setPh] = useState(''), [err, setErr] = useState({}), left = DARE_MAX - text.length, ref = useRef()
  useEffect(() => { if (order) { setNo(order.no); setPh(order.phone) } }, [order])
  useGSAP(() => { if (calm || still) return
    gsap.from('.dp > *', { y: 26, opacity: 0, stagger: .05, duration: .45, ease: 'back.out(1.6)' })
    if (state === 'sent') gsap.fromTo('.letter', { y: -190, rotate: -18, opacity: 1, scaleY: 1 }, { keyframes: [{ y: -34, rotate: 0, duration: .6, ease: 'power2.in' }, { y: 4, scaleY: .05, duration: .3 }, { opacity: 0, duration: .01 }] })
    if (state !== 'locked') jiggle(ref.current.querySelector('.pbox svg'))
  }, { scope: ref, dependencies: [state] })
  const verify = e => { e.preventDefault(); const x = {}
    if (!/^NK-?\d{5}$/i.test(no.trim())) x.no = 'It looks like NK-00848. Check your receipt.'
    if (!/^[6-9]\d{9}$/.test(ph)) x.ph = 'Use the 10 digit number you ordered with.'
    setErr(x); if (!Object.keys(x).length) onState?.('write') }
  const shown = text || demoDare
  return (
    <div className="dareui" ref={ref}><Postbox state={state} />
      <div className={'dp dp-' + state}>
        {state === 'locked' && <><h3>Locked. Jelly opens it.</h3><p>Every pre-order gets one dare. If we pick yours, the crew has to do it on camera, somewhere between Jammu and Kanyakumari.</p>
          <button className="btn mari wide" onClick={() => still || goTo('.deckwrap', -8)}>Pre-order to dare us</button><button className="lnk" onClick={() => onState?.('verify')}>I’ve already ordered</button></>}
        {state === 'verify' && <form onSubmit={verify} noValidate className="dpf"><h3>Prove you’re one of us</h3>
          <label className="fld">Order number<input value={no} onChange={e => setNo(e.target.value.toUpperCase())} placeholder="NK-00848" autoCapitalize="characters" aria-invalid={!!err.no} /></label>{err.no && <p className="err" role="alert">{err.no}</p>}
          <label className="fld">Phone number<input value={ph} onChange={e => setPh(e.target.value.replace(/\D/g, ''))} placeholder="98765 43210" inputMode="numeric" maxLength={10} aria-invalid={!!err.ph} /></label>{err.ph && <p className="err" role="alert">{err.ph}</p>}
          <button className="btn mari wide">Unlock the box</button></form>}
        {state === 'write' && <form className="dpf postcard" onSubmit={e => { e.preventDefault(); if (text.trim()) { honk(); onState?.('sent') } }}>
          <label htmlFor="dare-in">I dare the crew to</label>
          <textarea id="dare-in" rows="3" maxLength={DARE_MAX} value={text} onChange={e => onText?.(e.target.value.replace(/\n/g, ' '))} placeholder="race a Shatabdi and lose gracefully" />
          <div className="pc-row"><span className={left < 11 ? 'low' : ''} aria-live="polite"><svg viewBox="0 0 36 36" width="30" aria-hidden="true"><circle cx="18" cy="18" r="14" /><circle cx="18" cy="18" r="14" pathLength="80" strokeDasharray={`${text.length} 80`} /></svg>{left} left</span><button className="btn mari" disabled={!text.trim()}>Drop it in</button></div></form>}
        {state === 'sent' && <><h3>It’s in the box</h3><blockquote>{shown}<span className="rubber wait">Waiting for review</span></blockquote><p>The crew reads every single one. If yours gets picked, we’ll text you before the internet finds out.</p></>}
        {state === 'picked' && <><h3>Oh no. We have to do it.</h3><blockquote>{shown}<span className="rubber">Picked</span></blockquote><p className="fate"><b>Event</b> Happening at the next stop</p><button className="btn mari wide" onClick={() => onWall?.()}>See it on the wall</button></>}
      </div>
    </div>)
}
function Note({ d, i }) {
  const [flip, setFlip] = useState(false), v = useRef(), can = d.video || d.soon
  useEffect(() => { const x = v.current; if (!x) return; flip ? x.play().catch(() => {}) : x.pause() }, [flip])
  const body = <>{d.tag && <span className={'tag ' + d.tag}>{d.tag === 'event' ? 'Became an event' : 'Became a milestone'}</span>}<span className="nt">{d.t}</span><span className="nb">{d.by}{d.where && <b>{d.where}</b>}</span></>
  const cls = `note n-${d.c}${flip ? ' turned' : ''}`, st = { '--r': [-1.6, 1.4, -.8, 1.8, -1.2, .9][i % 6] + 'deg' }
  if (!can) return <li className={cls} style={st}><div className="nf">{body}</div></li>
  return <li className={cls} style={st}><button className="nflip" onClick={() => setFlip(!flip)} aria-label={`${d.t}. ${flip ? 'Flip back' : 'See the proof'}`}>
    <span className="nf">{body}<i className="curl" /></span>
    <span className="nf nbk">{d.video ? <video ref={v} src={d.video + '.mp4'} poster={d.video + '.jpg'} muted loop playsInline preload="none" /> : <span className="soon"><img src="/img/front-st-sm.webp" alt="" />{d.soon}</span>}</span></button></li>
}
export function Wall({ mine }) {
  const list = [...DARES].sort((a, b) => !!b.video - !!a.video)
  if (mine) list.unshift({ t: mine, by: 'You', tag: 'event', where: 'At the next stop', c: 'lime', soon: 'Your reel drops from the next stop' })
  return <div className="wall"><ul data-lenis-prevent-horizontal="">{list.map((d, i) => <Note key={d.t} d={d} i={i} />)}</ul></div>
}
export function Vote({ vote, onVote }) {
  const V = SHORTLIST.map(x => ({ ...x, v: x.v + (vote === x.id ? 1 : 0) })), sum = V.reduce((a, x) => a + x.v, 0)
  return <div className="vote dp"><h3>Crew is scared of these</h3><p>Pick the one they do next.</p>
    <ul>{V.map(x => <li key={x.id}><button aria-pressed={vote === x.id} onClick={() => onVote?.(vote === x.id ? null : x.id)} className={vote ? 'shown' : ''}><i style={{ '--v': vote ? x.v / sum : 0 }} /><span>{x.t}<small>{x.by}</small></span><b>{vote ? Math.round(x.v / sum * 100) + '%' : 'Vote'}</b></button></li>)}</ul><p className="tip">Sample votes. Yours counts on this phone.</p></div>
}
export default function Dare() {
  const { s, d } = useStore(), ref = useRef(), set = v => d({ type: 'set', v })
  useGSAP(() => { if (calm) return
    gsap.to('.mandala', { rotate: 160, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 1 } })
    gsap.from('.d-title span', { scale: 0, rotate: -12, stagger: .12, duration: .9, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.d-title', start: 'top 80%' } })
  }, { scope: ref })
  useGSAP(() => { if (!calm && s.tab !== 'mine') gsap.from(s.tab === 'wall' ? '.note' : '.vote li', { x: 180, rotate: 'random(-16,16)', opacity: 0, stagger: .06, duration: .7, ease: 'back.out(1.4)', clearProps: 'all' }) }, { scope: ref, dependencies: [s.tab] })
  return <section className="dare" id="dare" ref={ref}><Mandala />
    <h2 className="d-title"><span lang="hi">हिम्मत है?</span><span>Dare the crew.</span></h2>
    <div className="seg" role="tablist" aria-label="Dares">{[['mine', 'Your dare'], ['vote', 'Vote'], ['wall', 'Dare wall']].map(([k, l]) => <button key={k} role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>{l}</button>)}</div>
    <div className="dbody">
      {s.tab === 'mine' && <DarePanel state={s.dare} order={s.order} text={s.dareText} onState={v => set({ dare: v })} onText={v => set({ dareText: v })} onWall={() => set({ tab: 'wall' })} />}
      {s.tab === 'vote' && <Vote vote={s.vote} onVote={v => set({ vote: v })} />}
      {s.tab === 'wall' && <Wall mine={s.dare === 'picked' && s.dareText} />}
    </div>
  </section>
}
