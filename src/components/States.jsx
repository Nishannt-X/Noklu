import { useEffect, useRef, useState } from 'react'
import { CITIES, MILESTONES, PRODUCTS } from '../data/content.js'
import { useStore } from '../store.jsx'
import { goTo } from '../lib.js'
import { HitMoment, ProgressBar } from './Header.jsx'
import MapStage, { LEN } from './MapStage.jsx'
import { NextStamp, frame } from './Route.jsx'
import { ProductCard } from './Products.jsx'
import { DarePanel, Wall } from './Dare.jsx'

const Row = ({ t, children }) => <div className="sp-row"><b>{t}</b><div>{children}</div></div>
/** Reviewer tool: jump the live page into any state from the brief. */
export function StatesPanel({ onSplash }) {
  const { s, d } = useStore(), [open, set] = useState(false), v = x => d({ type: 'set', v: x })
  const o = (n, l, ex) => <button key={l} aria-pressed={!s.hit && s.orders === n} onClick={() => { ex ? d({ type: 'hit', at: n }) : d({ type: 'orders', n }); }}>{l}</button>
  return <div className={'sp' + (open ? ' open' : '')}>
    <button className="sp-tab" onClick={() => set(!open)} aria-expanded={open}>{open ? 'Close' : 'States'}</button>
    {open && <div className="sp-body" data-lenis-prevent>
      <Row t="Progress bar">{o(0, 'Start')}{o(847, 'Partway')}{o(999, 'One away')}{o(1000, 'Milestone hit', 1)}{o(5000, 'All done')}</Row>
      <Row t="Map"><button onClick={() => { goTo('.next-anchor'); v({ city: Math.max(0, s.city - 1) }) }}>Previous city</button>{s.city < 15 && <button onClick={() => { goTo('.next-anchor'); setTimeout(() => v({ city: s.city + 1 }), 1500) }}>Move to {CITIES[s.city + 1].name}</button>}<button aria-pressed={s.city === 8} onClick={() => { goTo('.next-anchor'); v({ city: 8 }) }}>Live in Mumbai</button><button aria-pressed={s.city === 15} onClick={() => { goTo('.next-anchor'); v({ city: 15 }) }}>Whole yatra</button></Row>
      <Row t="Cards">{PRODUCTS.map(p => <button key={p.id} aria-pressed={!!s.soldOut[p.id]} onClick={() => { d({ type: 'soldOut', id: p.id, on: !s.soldOut[p.id] }); goTo('#jelly') }}>{p.flavour}: sold out</button>)}</Row>
      <Row t="Dare box">{['locked', 'verify', 'write', 'sent', 'picked'].map(x => <button key={x} aria-pressed={s.dare === x} onClick={() => { v({ dare: x }); goTo('.dareui') }}>{x[0].toUpperCase() + x.slice(1)}</button>)}</Row>
      <Row t="More"><button onClick={() => { set(false); onSplash() }}>Replay splash</button><a href="#/states">Every state on one sheet</a></Row>
    </div>}
  </div>
}

const Frame = ({ t, note, children, h }) => <figure className="fr"><figcaption><b>{t}</b>{note}</figcaption><div className="fr-in" style={{ height: h }}>{children}</div></figure>
function MapFrame({ p, L, idx, card }) {
  const m = useRef(); useEffect(() => { const f = () => { frame(m.current, p, L, idx, 0, card ? 220 : 0); frame(m.current, p, L, idx, 0, card ? 220 : 0) }; f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return <div className="mapframe"><MapStage ref={m} puff={false} />{card && <div className="next in static"><NextStamp i={Math.min(15, idx + 1)} label={idx > 14 ? 'Yatra complete' : 'Next stop'} /></div>}</div>
}
/** #/states: the handoff sheet. Every state from the brief, as real components at 390px. */
export function StatesSheet() {
  const m = MILESTONES, [p, b, k] = PRODUCTS
  return <main className="ssheet"><header><h1>Every state, 390 px wide</h1><p>These are the live components, not pictures. <a href="#/">Back to the site</a></p></header>
    <h2>1. Pre-order progress bar</h2><div className="grid">
      <Frame t="Start" note="Zero in, all six ahead"><div className="hd static"><ProgressBar orders={0} /></div></Frame>
      <Frame t="Partway" note="1,000 is the active target"><div className="hd static"><ProgressBar orders={847} cart={1} /></div></Frame>
      <Frame t="Partway, opened" note="Tap the bar for every reward"><div className="hd static"><ProgressBar orders={847} open /></div></Frame>
      <Frame t="Milestone hit" note="The bar"><div className="hd static"><ProgressBar orders={1000} hit={m[3]} /></div></Frame>
      <Frame t="Milestone hit" note="The full-screen moment" h={560}><HitMoment hit={m[3]} still /></Frame>
      <Frame t="All done" note="Every milestone hit"><div className="hd static"><ProgressBar orders={5000} open /></div></Frame></div>
    <h2>2. Live route map</h2><div className="grid">
      <Frame t="Whole route" note="Pink road travelled, dotted road ahead" h={640}><MapFrame p={0} L={LEN[8]} idx={8} /></Frame>
      <Frame t="City and next stop" note="Visited, current, next and upcoming" h={640}><MapFrame p={1} L={LEN[8]} idx={8} card /></Frame>
      <Frame t="Between cities" note="On the road from Mumbai to Pune" h={640}><MapFrame p={.5} L={(LEN[8] + LEN[9]) / 2} idx={8} /></Frame>
      <Frame t="Yatra complete" note="All 16 done" h={640}><MapFrame p={0} L={LEN[15]} idx={15} /></Frame></div>
    <h2>3. Product cards</h2><div className="grid">
      <Frame t="Default"><ProductCard p={p} /></Frame><Frame t="Default"><ProductCard p={b} /></Frame><Frame t="Default"><ProductCard p={k} /></Frame>
      <Frame t="Opened"><ProductCard p={k} flipped /></Frame><Frame t="Added to cart"><ProductCard p={p} qty={1} /></Frame><Frame t="Sold out"><ProductCard p={b} soldOut /></Frame></div>
    <h2>4. Dare box</h2><div className="grid dark">
      {[['locked', 'Not ordered yet'], ['verify', 'Order and phone number'], ['write', 'One line, 80 characters'], ['sent', 'Waiting for review'], ['picked', 'It made it']].map(([x, n]) => <Frame key={x} t={x[0].toUpperCase() + x.slice(1)} note={n}><DarePanel state={x} still text={x === 'write' ? 'Hand out pouches at Marine Drive at' : ''} /></Frame>)}
      <Frame t="Dare wall" note="Events and milestones marked"><Wall /></Frame></div>
  </main>
}
