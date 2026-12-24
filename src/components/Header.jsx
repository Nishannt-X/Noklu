import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { MILESTONES as M, num } from '../data/content.js'
import { useStore } from '../store.jsx'
import { Burst, CartAuto, Logo, Tick } from './Art.jsx'
import { calm, honk, jiggle } from '../lib.js'

export function progress(orders, hit) {
  const active = hit ? M.indexOf(hit) : M.findIndex(m => orders < m.at)
  const prev = active > 0 ? M[active - 1].at : 0
  const pct = active < 0 ? 1 : hit ? 1 : (orders - prev) / (M[active].at - prev)
  return { active, pct, done: active < 0, state: active < 0 ? 'done' : hit ? 'hit' : orders === 0 ? 'start' : 'partway' }
}

export function ProgressBar({ orders, hit, open, onToggle, cart = 0, onCart }) {
  const { active, pct, done, state } = progress(orders, hit)
  const m = M[active], left = m && m.at - orders
  const ref = useRef()
  const shown = useCount(orders), loaded = useLoaded(cart)
  useGSAP(() => { if (!calm) gsap.fromTo('.cell.on .fill', { scaleY: .8 }, { scaleY: 1, duration: 1.1, ease: 'elastic.out(1.2,.3)' }) }, { scope: ref, dependencies: [orders] })
  return (
    <div className={'pb is-' + state} ref={ref}>
      <div className="pb-top">
        <a href="#top" className="logo" aria-label="NoKlu, back to top"><Logo /></a>
        <p className="pb-count"><b>{num(shown)}</b> pre-orders in</p>
        <button className="cartbtn" onClick={onCart} aria-label={`Your box, ${cart} added`}><CartAuto n={loaded} />{loaded > 0 && <i key={loaded}>{loaded}</i>}</button>
      </div>
      <button className="track" onClick={onToggle} aria-expanded={!!open} aria-label={done ? 'Every milestone hit. Show all.' : `${num(orders)} pre-orders. Next target ${num(m.at)}: ${m.reward}. Show all milestones.`}>
        {M.map((x, i) => {
          const full = done || i < active || (hit && i === active), on = i === active
          return <span key={x.at} className={'cell' + (full ? ' full' : '') + (on ? ' on' : '')}>
            <span className="fill" style={{ width: full ? '100%' : on ? `${Math.max(pct * 100, orders ? 6 : 0)}%` : 0 }} />
            <span className="n">{num(x.at)}</span>
            {on && <img src="/img/front-st-sm.webp" alt="" style={{ left: `${Math.min(88, Math.max(12, pct * 100))}%` }} />}
          </span>
        })}
      </button>
      <p className="pb-msg" aria-live="polite">
        {state === 'done' ? <><b>All six done.</b> India, tum pagal ho.</> :
          state === 'hit' ? <><b>{num(m.at)} ho gaye!</b> {m.reward} unlocked</> :
          state === 'start' ? <>Be the first. <b>{num(left)}</b> gets everyone <b>{m.reward.toLowerCase()}</b></> :
          <><b>{num(left)} more</b> gets everyone: <b>{m.reward.toLowerCase()}</b></>}
        <svg className="chev" viewBox="0 0 12 8" width="12" aria-hidden="true"><path d="M1.500 1.500 6 6l4.500-4.500" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" /></svg>
      </p>
      {open && <ol className="mlist">
        {M.map((x, i) => {
          const full = done || i < active || (hit && i === active), on = i === active && !full
          return <li key={x.at} className={full ? 'full' : on ? 'on' : ''}><b>{num(x.at)}</b><span>{x.reward}</span><em>{full ? <><Tick /> Hit</> : on ? `${num(x.at - orders)} to go` : 'Ahead'}</em></li>
        })}
      </ol>}
    </div>)
}
/** What the auto is carrying: goes up when the jelly lands, not when the button is tapped. */
function useLoaded(cart) {
  const [n, set] = useState(cart)
  useEffect(() => {
    if (calm) return set(cart)
    const go = () => set(cart), up = cart > n, t = setTimeout(go, up ? 1700 : 0)
    if (up) addEventListener('cart-land', go)
    return () => { clearTimeout(t); removeEventListener('cart-land', go) }
  }, [cart])
  return calm ? cart : n
}
function useCount(v) {
  const [n, set] = useState(v), r = useRef({ v })
  useEffect(() => {
    if (calm) return set(v)
    const t = gsap.to(r.current, { v, duration: .9, ease: 'power3.out', onUpdate: () => set(Math.round(r.current.v)) })
    return () => t.kill()
  }, [v])
  return n
}

export default function Header() {
  const { s, d } = useStore(), [open, setOpen] = useState(false)
  useEffect(() => { const c = e => !e.target.closest('.hd') && setOpen(false); addEventListener('pointerdown', c); return () => removeEventListener('pointerdown', c) }, [])
  return <header className="hd"><ProgressBar orders={s.orders} hit={s.hit} open={open} onToggle={() => setOpen(o => !o)} cart={s.cart} onCart={() => d({ type: 'set', v: { sheet: 'cart' } })} /></header>
}

export function HitMoment({ hit, onDone, still }) {
  const ref = useRef()
  useGSAP(() => {
    if (still) return
    const bye = gsap.delayedCall(calm ? 2.5 : 4.2, onDone)
    if (calm) return
    const W = innerWidth, H = innerHeight
    gsap.timeline()
      .from('.hit-burst', { scale: 0, rotate: -200, duration: .8, ease: 'back.out(1.8)' })
      .from('.hit-num', { scale: 3, opacity: 0, duration: .35, ease: 'power4.in' }, .35)
      .from('.hit-reward', { y: 40, scaleY: 0, duration: .8, ease: 'elastic.out(1,.4)' }, .7)
      .fromTo('.hit-auto', { x: -W * .9, rotate: -4 }, { x: W * 1.1, rotate: 3, duration: 2.6, ease: 'power1.inOut' }, .5)
      .to(ref.current, { opacity: 0, duration: .3 }, 3.85)
    gsap.utils.toArray('.blob').forEach((b, i) => {
      const a = Math.random() * Math.PI * 2, r = gsap.utils.random(120, Math.max(W, H) * .6)
      gsap.timeline({ delay: .4 + Math.random() * .15 }).to(b, { x: Math.cos(a) * r, y: Math.sin(a) * r * .8 - 120, rotate: 'random(-360,360)', duration: .9, ease: 'power3.out' })
        .to(b, { y: '+=' + H, duration: 1.8, ease: 'power2.in' }, .7)
    })
    return () => bye.kill()
  }, { scope: ref })
  return (
    <div className={'hit' + (still ? ' still' : '')} ref={ref} onClick={onDone} role="status">
      {!still && Array.from({ length: 34 }, (_, i) => <i key={i} className="blob" style={{ background: ['#FFC21A', '#FF4F9A', '#17A6BE', '#fff3dc', '#2A35E8'][i % 5], width: 14 + i % 4 * 8, height: 14 + i % 3 * 9 }} />)}
      <div className="hit-in">
        <Burst className="hit-burst" n={18} fill="var(--mari)"><span className="hit-num"><b>{num(hit.at)}</b>ho gaye!</span></Burst>
        <p className="hit-reward">{hit.reward}<small>for everyone who ordered</small></p>
      </div>
      <img className="hit-auto" src="/img/front-st.webp" alt="" />
    </div>)
}
