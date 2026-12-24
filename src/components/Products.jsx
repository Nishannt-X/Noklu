import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PRICE, PRODUCTS, inr } from '../data/content.js'
import { useStore } from '../store.jsx'
import { calm, jiggle } from '../lib.js'
import { fling, openPouch } from '../launch.js'
import { Tick } from './Art.jsx'

// Card grounds are redrawn from each pack's own pattern
const Ground = ({ id }) => (
  <svg className="ground" aria-hidden="true" width="100%" height="100%"><defs>
    {id === 'orange' && <pattern id="g-orange" width="180" height="180" patternUnits="userSpaceOnUse"><rect width="180" height="180" fill="#FF8A00" />{[[0, 0], [180, 0], [90, 90], [0, 180], [180, 180]].map(([x, y], i) => <g key={i} fill="none" stroke="#F0420F" strokeWidth="15">{[18, 48, 78].map(r => <path key={r} d={`M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`} />)}</g>)}</pattern>}
    {id === 'blue' && <pattern id="g-blue" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="#C7A4EC" /><g fill="none" stroke="#9BD3F7" strokeWidth="25" strokeLinecap="round"><path d="M20 70V45a24 24 0 0 1 48 0v30a24 24 0 0 0 48 0M150 20h20a22 22 0 0 1 0 46h-14M30 130a26 26 0 1 1 20 44M100 150v-10a26 26 0 0 1 52 0v34M184 120v50" /></g></pattern>}
    {id === 'pink' && <pattern id="g-pink" width="112" height="112" patternUnits="userSpaceOnUse"><rect width="112" height="112" fill="#E3127E" /><path d="M0 0h56v56H0zM56 56h56v56H56z" fill="#E8232F" /></pattern>}
  </defs><rect width="100%" height="100%" fill={`url(#g-${id})`} /></svg>)

export function ProductCard({ p, qty = 0, flipped, soldOut, onAdd, onFlip }) {
  const ref = useRef(), pouch = useRef(), [told, setTold] = useState(false)
  const fx = useRef(null)
  useEffect(() => () => fx.current?.end(), [])
  const add = (n, e) => {
    const b = e.currentTarget.getBoundingClientRect()
    onAdd?.(n)
    if (n < 0 || calm || !onAdd || !pouch.current?.naturalWidth) return
    // no pouch on the back of the card, so the jelly leaves from the button
    if (flipped) return fling(p.id, b.left + b.width / 2, b.top, 56)
    // tapping + again mid-air just throws another jelly
    if (fx.current) return fx.current.again()
    gsap.killTweensOf(pouch.current); gsap.set(pouch.current, { clearProps: 'transform' })
    fx.current = openPouch(pouch.current, p.id, () => { fx.current = null })
  }
  const level = (duration = .8, ease = 'elastic.out(1,.4)') => gsap.to(pouch.current, { rotateY: 0, rotateX: 0, x: 0, duration, ease, overwrite: 'auto' })
  // a pouch still tilting behind the turned card makes the flip flicker
  useEffect(() => { if (flipped) level(.2, 'power2.out') }, [flipped])
  const tilt = e => {
    if (e.pointerType === 'touch' || calm || flipped) return
    const r = ref.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    gsap.to(pouch.current, { rotateY: x * 34, rotateX: -y * 22, x: x * 18, duration: .4 })
  }
  const cta = soldOut
    ? <button className="btn cream wide" onClick={() => setTold(true)} disabled={told}>{told ? 'Done, we’ll shout' : 'Tell me when it’s back'}</button>
    : qty > 0
      ? <div className="added"><span><Tick /> In your box</span><div className="step"><button onClick={e => add(-1, e)} aria-label="One less">−</button><b aria-live="polite"><span key={qty}>{qty}</span></b><button onClick={e => add(1, e)} aria-label="One more">+</button></div></div>
      : <button className="btn mari wide" onClick={e => add(1, e)}>Pre-order {inr(PRICE)}</button>
  return (
    <article className={`card c-${p.id}${flipped ? ' flipped' : ''}${soldOut ? ' sold' : ''}${qty ? ' has' : ''}`} ref={ref} onPointerMove={tilt} onPointerLeave={() => flipped || level()}>
      <div className="flip">
        <div className="face front" inert={!!flipped}>
          <Ground id={p.id} />
          <div className="c-head"><h3><span>{p.name[0]}</span><span>{p.name[1]}</span></h3><p className="c-hi" aria-hidden="true">{p.hindi}</p></div>
          <button className="c-pouch" onClick={onFlip} aria-label={`See what's inside ${p.name.join(' ')}`}><img ref={pouch} src={p.img} alt={`${p.name.join(' ')} pouch`} /></button>
          {soldOut && <div className="tape" aria-hidden="true"><span>Sold out · ख़त्म · Sold out · ख़त्म · Sold out</span></div>}
          {qty > 0 && !soldOut && <div className="rubber">Added<small>jelly good choice</small></div>}
          <div className="c-foot"><p><b>{p.flavour}</b> {p.kind.toLowerCase()}. {p.pitch}</p>
            <div className="c-price"><b>{inr(PRICE)}</b><span>Box of 6 pouches,<br />2 of each flavour</span><button onClick={onFlip}>What’s inside</button></div></div>
          <div className="c-cta">{cta}</div>
        </div>
        <div className="face back" inert={!flipped}>
          <div className="back-in">
          <button className="c-close" onClick={onFlip} aria-label="Flip back">↺</button>
          <h3>{p.name.join(' ')}</h3>
          <dl>
            <dt>Taste</dt><dd className="taste">{p.taste.map(([k, v]) => <div key={k}><span>{k}</span><i role="img" aria-label={`${v} out of 5`}>{[1, 2, 3, 4, 5].map(n => <em key={n} className={n <= v ? 'on' : ''} />)}</i></div>)}</dd>
            <dt>Ingredients</dt><dd>{p.ingredients}</dd>
            <dt>Pack size</dt><dd className="pack"><b>6 × 150 ml</b><span className="six">{['orange', 'orange', 'blue', 'blue', 'pink', 'pink'].map((x, i) => <img key={i} src={`/img/${x}.webp`} alt="" />)}</span></dd>
          </dl>
          <p className="veg"><i /> Vegetarian. Zero added sugar.</p>
          </div>
          <div className="c-cta">{cta}</div>
        </div>
      </div>
    </article>)
}

export default function Products() {
  const { s, d } = useStore(), ref = useRef()
  useGSAP(() => {
    if (calm) return
    gsap.from('.p-title span', { yPercent: 110, scaleY: 1.6, stagger: .08, duration: .9, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.p-title', start: 'top 85%' } })
    gsap.utils.toArray('.slot').forEach((el, i) => {
      gsap.from(el.querySelector('.c-pouch'), { y: 160, rotate: i % 2 ? 24 : -24, scale: .6, duration: 1.1, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: el, start: 'top 70%' } })
      gsap.from(el.querySelectorAll('.front h3 span'), { x: i % 2 ? 80 : -80, opacity: 0, stagger: .08, duration: .6, ease: 'back.out(1.8)', scrollTrigger: { trigger: el, start: 'top 72%' } })
    })
  }, { scope: ref })
  return (
    <section className="jelly" id="jelly" ref={ref}>
      <h2 className="p-title"><span>Teen flavour.</span><span>Ek dabba.</span></h2>
      <div className="stack">{PRODUCTS.map((p, i) => <div className="slot" key={p.id} style={{ '--i': i }}><ProductCard p={p} qty={s.cart} flipped={s.flipped[p.id]} soldOut={s.soldOut} onAdd={n => d({ type: 'cart', d: n })} onFlip={() => d({ type: 'flip', id: p.id })} /></div>)}</div>
    </section>)
}
