import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { OUTLINE, PT, STATES } from '../data/map.js'
import { CITIES } from '../data/content.js'
import { Tick } from './Art.jsx'

export const P = CITIES.map(c => PT[c.id])
// one smooth road through all sixteen stops, split so we know the distance to each
const seg = P.slice(0, -1).map((b, i) => {
  const a = P[i - 1] || b, c = P[i + 1], d = P[i + 2] || c, k = .16
  return `C${b[0] + (c[0] - a[0]) * k} ${b[1] + (c[1] - a[1]) * k} ${c[0] - (d[0] - b[0]) * k} ${c[1] - (d[1] - b[1]) * k} ${c[0]} ${c[1]}`
})
const upto = i => `M${P[0]}` + seg.slice(0, i).join('')
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
export const LEN = P.map((_, i) => { if (!i) return 0; probe.setAttribute('d', upto(i)); return probe.getTotalLength() })
export const TOTAL = LEN[15]
probe.setAttribute('d', upto(15))
export const at = L => { const p = probe.getPointAtLength(Math.max(0, Math.min(TOTAL, L))); return [p.x, p.y] }
export const cityAt = L => { let i = 0; while (i < 15 && LEN[i + 1] <= L + .6) i++; return i }
const stateCity = {}; CITIES.forEach((c, i) => c.states.forEach(s => (stateCity[s] = i)))

const MapStage = forwardRef(function MapStage({ onCity, onPick, puff = true, pins = [] }, api) {
  const root = useRef(), g = useRef(), done = useRef(), auto = useRef(), marks = useRef([]), pinEls = useRef({}), pinList = useRef(pins), last = useRef({ i: -1, L: 0, x: 0, puffAt: 0 })
  const cb = useRef(onCity); cb.current = onCity; pinList.current = pins
  useImperativeHandle(api, () => ({
    size: () => [root.current.clientWidth, root.current.clientHeight],
    /** A honk spreading out from a point on the map. */
    ripple(pt, size = 1, mine) {
      const z = last.current; if (!root.current || !z.k) return
      for (let i = 0; i < (mine ? 3 : 1); i++) { const b = document.createElement('i'); b.className = 'rip' + (mine ? ' mine' : ''); root.current.append(b)
        gsap.fromTo(b, { x: pt[0] * z.k + z.tx, y: pt[1] * z.k + z.ty, scale: .1, opacity: 1 }, { scale: size, opacity: 0, delay: i * .13, duration: .9 + size * .25, ease: 'power2.out', onComplete: () => b.remove() }) }
    },
    // L: road travelled. k: zoom. [cx, cy]: map point pinned to screen point [fx, fy]. next: index drawn as "next"
    render(L, k, cx, cy, fx, fy, showNext, clear = 0) {
      const tx = fx - cx * k, ty = fy - cy * k, r = root.current; if (!r) return
      g.current.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`)
      r.style.setProperty('--w', (1 / k).toFixed(3))
      done.current.setAttribute('stroke-dasharray', `${L.toFixed(1)} ${TOTAL + 10}`)
      done.current.previousSibling.setAttribute('stroke-dasharray', `${L.toFixed(1)} ${TOTAL + 10}`)
      const [x, y] = at(L), i = cityAt(L), z = last.current, moving = Math.abs(L - z.L) > .15
      root.current.style.setProperty('--m', gsap.utils.clamp(.42, 1.25, k / .4).toFixed(3))
      z.k = k; z.tx = tx; z.ty = ty
      for (const { id, pt } of pinList.current) { const e = pinEls.current[id]; if (e) e.style.transform = `translate(${(pt[0] * k + tx).toFixed(1)}px,${(pt[1] * k + ty).toFixed(1)}px)` }
      const s = gsap.utils.clamp(.5, 1, k / 1.7), here = Math.abs(L - LEN[i]) < 1.500
      const lean = moving ? gsap.utils.clamp(-9, 9, (at(L + 4)[0] - at(L - 4)[0]) * 1.4) : 0
      z.lean = (z.lean || 0) + (lean - (z.lean || 0)) * .16
      auto.current.style.transform = `translate(${(x * k + tx).toFixed(1)}px,${(y * k + ty).toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${z.lean.toFixed(2)}deg)`
      r.classList.toggle('moving', moving); r.classList.toggle('far', k < .85); r.classList.toggle('shownext', !!showNext)
      if (i !== z.i || here !== z.here || showNext !== z.sn) {
        marks.current.forEach((m, j) => { m.dataset.s = j < i || (j === i && !here) ? 'past' : j === i ? 'now' : j === i + 1 && showNext ? 'next' : 'soon' })
        r.querySelectorAll('[data-c]').forEach(e => e.classList.toggle('pink', +e.dataset.c <= i))
        if (i !== z.i) cb.current?.(i); z.i = i; z.here = here; z.sn = showNext
      }
      marks.current.forEach((m, j) => { m.style.transform = `translate(${(P[j][0] * k + tx).toFixed(1)}px,${(P[j][1] * k + ty).toFixed(1)}px)`; m.classList.toggle('under', P[j][1] * k + ty < clear) })
      if (puff && moving && performance.now() - z.puffAt > 90) {
        z.puffAt = performance.now(); const b = document.createElement('i'); b.className = 'smoke'; root.current.append(b)
        const sx = z.x * k + tx - 14 * s, sy = z.y * k + ty - 12 * s
        gsap.fromTo(b, { x: sx, y: sy, scale: .3 * s, opacity: 1 }, { x: sx - 14 + Math.random() * 20, y: sy - 26 * Math.random(), scale: s * (.8 + Math.random() * .6), opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => b.remove() })
      }
      z.L = L; z.x = x; z.y = y
    },
  }), [puff])
  const land = useMemo(() => STATES.map((s, i) => <path key={s.n} d={s.d} data-c={stateCity[s.n]} className={'st t' + i * 5 % 3} />), [])
  return (
    <div className="mapstage" ref={root}>
      <svg width="100%" height="100%" aria-hidden="true">
        <g ref={g}>
          <text className="sea" x="20" y="860">अरब सागर</text><text className="sea" x="500" y="930">बंगाल की खाड़ी</text>
          <path d={OUTLINE} className="shade" /><g>{land}</g><path d={OUTLINE} className="coast" />
          <path d={upto(15)} className="ahead" />
          <path d={upto(15)} className="r-ink" /><path d={upto(15)} className="r-pink" ref={done} />
        </g>
      </svg>
      {CITIES.map((c, i) => <button key={c.id} ref={e => (marks.current[i] = e)} className={'mk ' + c.side + (c.name.length > 14 ? ' long' : '')} data-s="soon" onClick={() => onPick?.(i)} aria-label={`${c.name}, ${c.date}`}><i><Tick /></i><span>{c.name}</span></button>)}
      {pins.map(p => <div key={p.id} className="pin" ref={e => (pinEls.current[p.id] = e)} aria-hidden="true">{p.el}</div>)}
      <div className="m-auto" ref={auto} aria-hidden="true"><i className="beam" /><img src="/img/front-st-sm.webp" alt="" /></div>
    </div>)
})
export default MapStage
