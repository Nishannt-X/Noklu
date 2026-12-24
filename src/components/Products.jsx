import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PRICE, PRODUCTS, inr } from '../data/content.js'
import { useStore } from '../store.jsx'
import { calm, jiggle } from '../lib.js'
import { Tick } from './Art.jsx'
import JellyPouch from './JellyPouch.jsx'

// Card grounds are redrawn from each pack's own pattern
const Ground = ({ id }) => (
  <svg className="ground" aria-hidden="true" width="100%" height="100%"><defs>
    {id === 'orange' && <pattern id="g-orange" width="180" height="180" patternUnits="userSpaceOnUse"><rect width="180" height="180" fill="#FF8A00" />{[[0, 0], [180, 0], [90, 90], [0, 180], [180, 180]].map(([x, y], i) => <g key={i} fill="none" stroke="#F0420F" strokeWidth="15">{[18, 48, 78].map(r => <path key={r} d={`M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`} />)}</g>)}</pattern>}
    {id === 'blue' && <pattern id="g-blue" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="#C7A4EC" /><g fill="none" stroke="#9BD3F7" strokeWidth="25" strokeLinecap="round"><path d="M20 70V45a24 24 0 0 1 48 0v30a24 24 0 0 0 48 0M150 20h20a22 22 0 0 1 0 46h-14M30 130a26 26 0 1 1 20 44M100 150v-10a26 26 0 0 1 52 0v34M184 120v50" /></g></pattern>}
    {id === 'pink' && <pattern id="g-pink" width="112" height="112" patternUnits="userSpaceOnUse"><rect width="112" height="112" fill="#E3127E" /><path d="M0 0h56v56H0zM56 56h56v56H56z" fill="#E8232F" /></pattern>}
  </defs><rect width="100%" height="100%" fill={`url(#g-${id})`} /></svg>)

export function ProductCard({ p, qty = 0, flipped, soldOut, onAdd, onFlip, still }) {
  const ref = useRef(), pouch = useRef(), [told, setTold] = useState(false)
  const add = (n, e) => {
    onAdd?.(n)
    if (n < 0 || calm) return
    pouch.current?.kick(.02, -.09)
    const cart = document.querySelector('.hd .cartbtn'), a = pouch.current?.el()?.getBoundingClientRect(); if (!cart || !a?.width) return
    const b = cart.getBoundingClientRect(), f = new Image(); f.src = p.img; f.className = 'flyer'; document.body.append(f)
    const h = Math.min(a.height, 240)
    gsap.set(f, { height: h, x: a.left + a.width / 2 - h * .31, y: a.top })
    gsap.timeline({ onComplete: () => { f.remove(); jiggle(cart) } }).to(f, { y: '-=40', rotate: -14, duration: .2, ease: 'power2.out' }).to(f, { x: b.left - h * .2, y: b.top - h * .4, scale: .12, rotate: 200, duration: .55, ease: 'power2.in' })
  }
  const cta = soldOut
    ? <button className="btn cream wide" onClick={() => setTold(true)} disabled={told}>{told ? 'Done, we’ll shout' : 'Tell me when it’s back'}</button>
    : qty > 0
      ? <div className="added"><span><Tick /> In your box</span><div className="step"><button onClick={() => add(-1)} aria-label="One less">−</button><b aria-live="polite">{qty}</b><button onClick={() => add(1)} aria-label="One more">+</button></div></div>
      : <button className="btn mari wide" onClick={() => add(1)}>Pre-order {inr(PRICE)}</button>
  return (
    <article className={`card c-${p.id}${flipped ? ' flipped' : ''}${soldOut ? ' sold' : ''}${qty ? ' has' : ''}`} ref={ref}>
      <div className="flip">
        <div className="face front" inert={!!flipped}>
          <Ground id={p.id} />
          <div className="c-head"><h3><span>{p.name[0]}</span><span>{p.name[1]}</span></h3><p className="c-hi" aria-hidden="true">{p.hindi}</p></div>
          <button className="c-pouch" onClick={() => { const c = pouch.current?.el(); if (c?.dataset?.dragged) { c.dataset.dragged = ''; return } onFlip?.() }} aria-label={`See what's inside ${p.name.join(' ')}`}><JellyPouch ref={pouch} still={still} src={p.img} alt={`${p.name.join(' ')} pouch`} /></button>
          {soldOut && <div className="tape" aria-hidden="true"><span>Sold out · ख़त्म · Sold out · ख़त्म · Sold out</span></div>}
          {qty > 0 && !soldOut && <div className="rubber">Added<small>jelly good choice</small></div>}
          <div className="c-foot"><p><b>{p.flavour}</b> {p.kind.toLowerCase()}. {p.pitch}</p>
            <div className="c-price"><b>{inr(PRICE)}</b><span>Box of 6 pouches,<br />2 of each flavour</span><button onClick={onFlip}>What’s inside</button></div></div>
        </div>
        <div className="face back" inert={!flipped}>
          <button className="c-close" onClick={onFlip} aria-label="Flip back">↺</button>
          <h3>{p.name.join(' ')}</h3>
          <dl>
            <dt>Taste</dt><dd className="taste">{p.taste.map(([k, v]) => <div key={k}><span>{k}</span><i role="img" aria-label={`${v} out of 5`}>{[1, 2, 3, 4, 5].map(n => <em key={n} className={n <= v ? 'on' : ''} />)}</i></div>)}</dd>
            <dt>Ingredients</dt><dd>{p.ingredients}</dd>
            <dt>Pack size</dt><dd className="pack"><b>6 × 150 ml</b><span className="six">{['orange', 'orange', 'blue', 'blue', 'pink', 'pink'].map((x, i) => <img key={i} src={`/img/${x}.webp`} alt="" />)}</span></dd>
          </dl>
          <p className="veg"><i /> Vegetarian. Zero added sugar.</p>
        </div>
      </div>
      <div className="c-cta">{cta}</div>
    </article>)
}

const GROUND = { orange: 'var(--turq)', blue: 'var(--lime)', pink: 'var(--mari)' }
export default function Products() {
  const { s, d } = useStore(), ref = useRef(), deck = useRef(), [now, setNow] = useState(0)
  // one screen, three cards: the deck leans and the whole section changes colour as you swipe
  useEffect(() => {
    const el = deck.current; let raf = 0
    const f = () => { raf = 0; const mid = el.scrollLeft + el.clientWidth / 2; let best = 0, bd = 1e9
      ;[...el.children].forEach((c, i) => { const o = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, a = Math.min(1, Math.abs(o)); if (Math.abs(o) < bd) { bd = Math.abs(o); best = i }
        c.firstChild.style.transform = calm || innerWidth > 899 ? '' : `rotate(${(o * 5).toFixed(2)}deg) translateY(${(a * 22).toFixed(1)}px) scale(${(1 - a * .07).toFixed(3)})` })
      if (innerWidth < 900) setNow(best) }
    const q = () => { raf ||= requestAnimationFrame(f) }
    f(); el.addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); return () => { el.removeEventListener('scroll', q); removeEventListener('resize', q) }
  }, [])
  const to = i => { const c = deck.current.children[i]; deck.current.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - deck.current.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }) }
  useGSAP(() => { if (calm) return
    gsap.from('.p-title span', { yPercent: 110, scaleY: 1.6, stagger: .08, duration: .9, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.p-title', start: 'top 85%' } })
    gsap.from('.slot', { y: 240, rotate: i => [-14, 0, 14][i], opacity: 0, stagger: .1, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.deckwrap', start: 'top 80%' } })
  }, { scope: ref })
  return (
    <section className="jelly" id="jelly" ref={ref} style={{ '--g': GROUND[PRODUCTS[now].id] }}>
      <h2 className="p-title"><span>Teen flavour.</span> <span>Ek dabba.</span></h2>
      <div className="deckwrap">
        <div className="seg fl" role="tablist" aria-label="Flavours">{PRODUCTS.map((p, i) => <button key={p.id} role="tab" aria-selected={now === i} onClick={() => to(i)}><img src={p.img} alt="" />{['Orange', 'Currant', 'Lychee'][i]}</button>)}</div>
        <div className="deck" ref={deck}>{PRODUCTS.map(p => <div className="slot" key={p.id}><div><ProductCard p={p} qty={s.cart[p.id]} flipped={s.flipped[p.id]} soldOut={s.soldOut[p.id]} onAdd={n => d({ type: 'cart', id: p.id, d: n })} onFlip={() => d({ type: 'flip', id: p.id })} /></div></div>)}</div>
      </div>
    </section>)
}
