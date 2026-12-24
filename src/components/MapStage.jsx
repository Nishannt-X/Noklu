import { forwardRef, useLayoutEffect, useImperativeHandle, useMemo, useRef } from 'react'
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

// Measure all three type treatments together, outside the animation loop.
function measure(stage, marks, img) {
  const samples = marks.map(m => ['soon', 'next', 'now'].map(state => {
    const sample = m.cloneNode(true)
    sample.dataset.s = state
    sample.lastElementChild.hidden = false
    return sample
  }))
  stage.append(...samples.flat())
  const sizes = samples.map(row => Object.fromEntries(row.map(m => {
    const label = m.lastElementChild
    return [m.dataset.s, [label.offsetWidth + 1, label.offsetHeight]]
  })))
  samples.flat().forEach(m => m.remove())
  return { sizes, width: stage.clientWidth, height: stage.clientHeight,
    left: img.offsetLeft, right: img.offsetLeft + img.offsetWidth, autoHeight: img.offsetHeight }
}

function placeLabels(marks, layout, k, tx, ty, ax, ay, scale, city, clear) {
  const { sizes, width, height, left, right, autoHeight } = layout
  // Reserve the full lean (±9 degrees) and suspension travel, even at rest.
  const sway = autoHeight * .16 + 4
  const taken = [{ l: ax + (left - sway) * scale, r: ax + (right + sway) * scale,
    t: ay - (autoHeight + 8) * scale, b: ay + 21 * scale }]
  function place(j) {
    const m = marks[j], state = m.dataset.s, now = state === 'now'
    const x = P[j][0] * k + tx, y = P[j][1] * k + ty
    m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
    const label = m.lastElementChild
    if (!now && (k < .85 || y < clear || y > height || x < 0 || x > width)) {
      label.hidden = true
      return
    }
    const [w, h] = sizes[j][state === 'past' ? 'soon' : state]
    const first = m.dataset.side || CITIES[j].side
    for (const side of [first, first === 'l' ? 'r' : 'l', ...(now ? ['below', 'above'] : [])]) {
      const gap = state === 'next' ? 20 : 15
      let l = side === 'l' ? x - gap - w : x + gap, t = y - h / 2
      if (now) {
        if (side === 'l') l = taken[0].l - w - 5
        else if (side === 'r') l = taken[0].r + 5
        else {
          l = gsap.utils.clamp(5, width - w - 5, x - w / 2)
          t = side === 'below' ? taken[0].b + 5 : taken[0].t - h - 5
        }
      }
      // Close stops like Mumbai and Pune need a little extra vertical separation.
      if (state === 'next' && taken[1] && t >= taken[1].t && taken[1].b - t < 12) t = Math.max(t, taken[1].b + 5)
      const r = l + w, b = t + h
      if (l < 4 || r > width - 4 || t < clear || b > height - 4) continue
      if (taken.some(a => l < a.r + 4 && r > a.l - 4 && t < a.b + 4 && b > a.t - 4)) continue
      taken.push({ l, r, t, b })
      if (side === 'l' || side === 'r') m.dataset.side = side
      label.style.transform = `translate(${(l - x).toFixed(1)}px,${(t - y).toFixed(1)}px)`
      label.hidden = false
      return
    }
    label.hidden = true
  }
  // Current and next get priority over the rest of the road.
  place(city)
  if (city + 1 < marks.length) place(city + 1)
  marks.forEach((_, j) => { if (j !== city && j !== city + 1) place(j) })
}

const MapStage = forwardRef(function MapStage({ onCity, onPick, puff = true }, api) {
  const root = useRef(), g = useRef(), done = useRef(), auto = useRef(), marks = useRef([]), last = useRef({ i: -1, L: 0, x: 0, puffAt: 0 })
  const cb = useRef(onCity); cb.current = onCity
  const layout = useRef()
  useLayoutEffect(() => {
    const stage = root.current, img = auto.current.firstElementChild
    const refresh = () => {
      layout.current = measure(stage, marks.current, img)
      if (last.current.labels) placeLabels(marks.current, layout.current, ...last.current.labels)
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(stage); observer.observe(img)
    document.fonts.addEventListener('loadingdone', refresh)
    refresh()
    return () => { observer.disconnect(); document.fonts.removeEventListener('loadingdone', refresh) }
  }, [])
  useImperativeHandle(api, () => ({
    size: () => [root.current.clientWidth, root.current.clientHeight],
    // L: road travelled. k: zoom. [cx, cy]: map point pinned to screen point [fx, fy]. next: index drawn as "next"
    render(L, k, cx, cy, fx, fy, showNext, clear = 0) {
      const tx = fx - cx * k, ty = fy - cy * k, r = root.current; if (!r) return
      g.current.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`)
      r.style.setProperty('--w', (1 / k).toFixed(3))
      done.current.setAttribute('stroke-dasharray', `${L.toFixed(1)} ${TOTAL + 10}`)
      done.current.previousSibling.setAttribute('stroke-dasharray', `${L.toFixed(1)} ${TOTAL + 10}`)
      const [x, y] = at(L), i = cityAt(L), z = last.current, moving = Math.abs(L - z.L) > .15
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
      z.labels = [k, tx, ty, x * k + tx, y * k + ty, s, i, clear]
      placeLabels(marks.current, layout.current, ...z.labels)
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
      {CITIES.map((c, i) => <button key={c.id} ref={e => (marks.current[i] = e)} className={'mk' + (c.name.length > 14 ? ' long' : '')} data-s="soon" onClick={() => onPick?.(i)} aria-label={`${c.name}, ${c.date}`}><i><Tick /></i><span>{c.name}</span></button>)}
      <div className="m-auto" ref={auto} aria-hidden="true"><img src="/img/front-ride-sm.webp" alt="" /></div>
    </div>)
})
export default MapStage
