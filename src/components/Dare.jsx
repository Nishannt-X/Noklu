import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { DARES, DARE_MAX } from '../data/content.js'
import { useStore } from '../store.jsx'
import { calm, goTo, honk } from '../lib.js'
import Postbox from './Postbox.jsx'

const demoDare = 'Hand out pouches at Marine Drive at sunrise'
export function DarePanel({ state, order, text = '', onState, onText, still }) {
  const [no, setNo] = useState(''), [ph, setPh] = useState(''), [err, setErr] = useState({}), left = DARE_MAX - text.length, ref = useRef()
  useEffect(() => { if (order) { setNo(order.no); setPh(order.phone) } }, [order])
  useGSAP(() => { if (calm || still) return
    gsap.from('.dp > *', { y: 26, opacity: 0, stagger: .05, duration: .45, clearProps: 'transform,opacity', ease: 'back.out(1.6)' })
  }, { scope: ref, dependencies: [state] })
  const verify = e => { e.preventDefault(); const x = {}
    if (!/^NK-?\d{5}$/i.test(no.trim())) x.no = 'It looks like NK-00848. Check your receipt.'
    if (!/^[6-9]\d{9}$/.test(ph)) x.ph = 'Use the 10 digit number you ordered with.'
    setErr(x); if (!Object.keys(x).length) onState?.('write') }
  const shown = text || demoDare
  return (
    <div className="dareui" ref={ref}><Postbox state={state} typed={text.length} still={still} />
      <div className={'dp dp-' + state}>
        {state === 'locked' && <><h3>Locked. Jelly opens it.</h3><p>One pre-order unlocks one dare. If we pick yours, the crew has to do it on camera between Jammu and Kanyakumari.</p>
          <button className="btn mari wide" onClick={() => still || goTo('#jelly')}>Pre-order to dare us<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4m-7 7 7-7 7 7" /></svg></button><button className="lnk" onClick={() => onState?.('verify')}>I’ve already ordered</button></>}
        {state === 'verify' && <form onSubmit={verify} noValidate className="dpf"><h3>Prove you’re one of us</h3>
          <label className="fld">Order number<input value={no} onChange={e => setNo(e.target.value.toUpperCase())} placeholder="NK-00848" autoCapitalize="characters" aria-invalid={!!err.no} /></label>{err.no && <p className="err" role="alert">{err.no}</p>}
          <label className="fld">Phone number<input value={ph} onChange={e => setPh(e.target.value.replace(/\D/g, ''))} placeholder="98765 43210" inputMode="numeric" maxLength={10} aria-invalid={!!err.ph} /></label>{err.ph && <p className="err" role="alert">{err.ph}</p>}
          <button className="btn mari wide">Unlock the box</button></form>}
        {state === 'write' && <form className="dpf postcard" onSubmit={e => { e.preventDefault(); if (text.trim()) { honk(); onState?.('sent') } }}>
          <label htmlFor="dare-in">I dare the crew to</label>
          <textarea id="dare-in" rows="3" maxLength={DARE_MAX} value={text} onChange={e => onText?.(e.target.value.replace(/\n/g, ' '))} placeholder="race a Shatabdi and lose gracefully" />
          <div className="pc-row"><span className={left < 11 ? 'low' : ''} aria-live="polite"><svg viewBox="0 0 36 36" width="30" aria-hidden="true"><circle cx="18" cy="18" r="14" /><circle cx="18" cy="18" r="14" pathLength="80" strokeDasharray={`${text.length} 80`} /></svg>{left} left</span><button className="btn mari" disabled={!text.trim()}>Drop it in</button></div></form>}
        {state === 'sent' && <><h3>It’s in the box</h3><blockquote>{shown}<span className="rubber wait">Waiting for review</span></blockquote><p>The crew reads every single one. If yours gets picked, we’ll text you before the internet finds out.</p></>}
        {state === 'picked' && <><h3>Oh no. We have to do it.</h3><blockquote>{shown}<span className="rubber">Picked</span></blockquote><p className="fate"><b>Event</b> Happening at the next stop</p><button className="btn mari wide" onClick={() => still || goTo('.wall')}>See it on the wall</button></>}
      </div>
    </div>)
}
export function Wall({ mine }) {
  const list = mine ? [{ t: mine, by: 'You', tag: 'event', where: 'At the next stop', c: 'lime' }, ...DARES.filter(d => d.t !== mine)] : DARES
  return <div className="wall"><h3>Dare wall</h3><ul>{list.map((d, i) => <li key={d.t} className={'note n-' + d.c + (d.tag ? ' big' : '')} style={{ '--r': [-1.6, 1.4, -.8, 1.8, -1.2, .9][i % 6] + 'deg' }}>
    {d.tag && <p className={'tag ' + d.tag}>{d.tag === 'event' ? 'Became an event' : 'Became a milestone'}</p>}<p className="nt">{d.t}</p><p className="nb"><span>{d.by}</span>{d.where && <b>{d.where}</b>}</p></li>)}</ul></div>
}
export default function Dare() {
  const { s, d } = useStore(), ref = useRef()
  useGSAP(() => { if (calm) return
    gsap.from('.d-title span', { scale: 0, rotate: -12, stagger: .12, duration: .9, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.d-title', start: 'top 80%' } })
    gsap.from('.note', { y: 120, rotate: 'random(-24,24)', opacity: 0, stagger: .07, duration: .8, ease: 'back.out(1.5)', clearProps: 'all', scrollTrigger: { trigger: '.wall', start: 'top 75%' } })
  }, { scope: ref })
  return <section className="dare" id="dare" ref={ref}>
    <h2 className="d-title"><span lang="hi" data-t="हिम्मत है?">हिम्मत है?</span><span data-t="Dare the crew.">Dare the crew.</span></h2>
    <DarePanel state={s.dare} order={s.order} text={s.dareText} onState={v => d({ type: 'set', v: { dare: v } })} onText={v => d({ type: 'set', v: { dareText: v } })} />
    <Wall mine={s.dare === 'picked' && s.dareText} />
  </section>
}
