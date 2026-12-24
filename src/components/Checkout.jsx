import { useLayoutEffect, useRef, useState } from 'react'
import { PRICE, PRODUCTS, inr } from '../data/content.js'
import { boxes, useStore } from '../store.jsx'
import { goTo, honk, lockScroll } from '../lib.js'
import { Barcode } from './Art.jsx'

export function CartBar() {
  const { s, d } = useStore(), n = boxes(s.cart)
  return <div className={'cartbar' + (n ? ' in' : '')} inert={!n}><button onClick={() => d({ type: 'set', v: { sheet: 'cart' } })}><span>{n} {n === 1 ? 'box' : 'boxes'}, {inr(n * PRICE)}</span><b>Place pre-order</b></button></div>
}
export default function Checkout() {
  const { s, d } = useStore(), ref = useRef(), [phone, setPhone] = useState(''), [err, setErr] = useState(''), n = boxes(s.cart), placed = s.sheet === 'placed'
  useLayoutEffect(() => { ref.current.showModal(); lockScroll(true); return () => lockScroll(false) }, [])
  const close = () => d({ type: 'set', v: { sheet: null } })
  const place = e => {
    e.preventDefault(); if (!/^[6-9]\d{9}$/.test(phone)) return setErr('That needs to be a 10 digit mobile number.')
    honk(); d({ type: 'placed', phone, boxes: n }); d({ type: 'set', v: { sheet: 'placed' } })
  }
  return <dialog className="sheet" ref={ref} onClose={close} onClick={e => e.target === ref.current && close()} data-lenis-prevent>
    <div className={'receipt' + (placed ? ' placed' : '')}>
      <button className="x" onClick={close} aria-label="Close">×</button>
      <h2>{placed ? 'Ho gaya!' : 'Your box'}</h2>
      {placed ? <>
        <p className="r-no">Order number<b>{s.order.no}</b></p>
        <div className="r-row"><span>{s.order.boxes} × assorted box of 6</span><span>{inr(s.order.boxes * PRICE)}</span></div>
        <div className="r-row"><span>You are pre-order</span><span>#{s.orders.toLocaleString('en-IN')}</span></div>
        <Barcode /><p className="fine">Keep the number. You need it to dare the crew.</p>
        <button className="btn mari wide" onClick={() => { close(); setTimeout(() => goTo('#dare'), 60) }}>Now dare the crew</button><button className="lnk" onClick={() => d({ type: 'set', v: { sheet: 'garage' } })}>Paint my name on Gulaabo</button>
      </> : n === 0 ? <><p className="empty">Khaali hai. Pick a flavour and we’ll start packing.</p><button className="btn mari wide" onClick={() => { close(); setTimeout(() => goTo('.deckwrap', -8), 60) }}>See the jelly</button></> : <form onSubmit={place} noValidate>
        {PRODUCTS.filter(p => s.cart[p.id]).map(p => <div className="r-row" key={p.id}><span>{s.cart[p.id]} × box of 6<small>picked from {p.name.join(' ')}</small></span><span>{inr(s.cart[p.id] * PRICE)}</span></div>)}
        <div className="r-row tot"><span>Total</span><span>{inr(n * PRICE)}</span></div>
        <label className="fld">Phone number<input inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setErr('') }} aria-invalid={!!err} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn mari wide">Place pre-order</button><p className="fine">Prototype. No payment is taken and nothing is sent.</p>
      </form>}
    </div>
  </dialog>
}
