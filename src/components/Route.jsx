import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import MapStage, { LEN, P, TOTAL, at } from './MapStage.jsx'
import { CITIES } from '../data/content.js'
import { useStore } from '../store.jsx'
import { Tick } from './Art.jsx'
import { pic } from './Scenes.jsx'
import { calm, fitLocal, honk, lockScroll } from '../lib.js'

const ez = gsap.parseEase('power2.inOut'), C = gsap.utils.clamp
const mix = (a, b, t) => a + (b - a) * t

/** Camera: whole country, zoom in and follow the auto, then settle on current + next, or pull back to the finished route. */
export function frame(api, p, L, idx, head = 0, bottom = 0) {
  const [W, H] = api.size(); if (!W) return
  const wide = W > 900, top = head + 16, free = H - top - 20
  const kAll = Math.min(W * .97 / 960, free / 1130), kGo = wide ? 2.1 : 1.75
  const fit = { k: kAll, x: 500, y: 575, fx: W / 2, fy: top + free / 2 }
  const [ax, ay] = at(L)
  const go = { k: kGo, x: ax, y: ay, fx: W / 2, fy: !wide && bottom ? head + (H - head - bottom) * .74 : H * .6 }
  const a = P[idx], b = P[Math.min(15, idx + 1)]
  const room = H - head - bottom, dist = Math.max(60, Math.abs(a[1] - b[1]) + 60)
  const end = { k: C(.9, wide ? 2.2 : 1.75, Math.min(room * .62 / dist, wide ? 9 : Math.max(.95, (room * .72 - 225) * 2 / dist), W * .5 / Math.max(50, Math.abs(a[0] - b[0])))), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, fx: wide ? W * .42 : W / 2, fy: head + room * (wide ? .55 : H < 700 ? .84 : .72) }
  // Keep room below the parked auto for a centred label on narrow screens.
  if (!wide && bottom) end.fy = Math.min(end.fy, H - bottom - 72 + (end.y - a[1]) * end.k)
  if (idx === 15) { const f = H - top - (wide ? 20 : bottom + 84); Object.assign(end, { k: Math.min(W * .97 / 960, f / 1130), x: 500, y: 575, fx: W / 2, fy: top + f / 2 }) }
  const t1 = ez(C(0, 1, p / .14)), t2 = ez(C(0, 1, (p - .84) / .16)), o = {}
  for (const q in fit) o[q] = mix(mix(fit[q], go[q], t1), end[q], t2)
  api.render(L, o.k, o.x, o.y, o.fx, o.fy, p > .12, head && !wide ? head + 112 : 0)
}

export const NextStamp = ({ i, label = 'Next stop', children }) => {
  const c = CITIES[i]
  return <div className="stampwrap"><img className="st-pic" src={pic(c.id, 1)} alt="" /><div className="stamp">
    <div className="st-in"><small>{label}</small><b className="st-loc" lang="und">{c.local}</b><h3 className={c.name.length > 14 ? 'long' : ''}>{c.name}</h3><p>{c.line}</p></div>
    <div className="st-date"><b>{c.date.split(' ')[0]}</b>{c.date.split(' ')[1]}<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" /><circle cx="30" cy="30" r="20" /><path d="M-6 22q6-5 12 0t12 0 12 0 12 0 12 0 12 0M-6 32q6-5 12 0t12 0 12 0 12 0 12 0 12 0" /></svg></div>
  </div>{children}</div>
}

export default function Route() {
  const { s, d } = useStore(), sec = useRef(), map = useRef()
  const [hud, setHud] = useState(0), [near, setNear] = useState(false), [end, setEnd] = useState(false), [list, setList] = useState(false), [pick, setPick] = useState(null), [demo, setDemo] = useState(false)
  const st = useRef({ p: 0, L: LEN[s.city], idx: s.city, demo: null, cp: s.city })
  const draw = () => {
    const q = st.current, api = map.current; if (!api) return
    const [, H] = api.size(), head = document.querySelector('.hd')?.offsetHeight || 0
    if (q.demo) return frame(api, q.demo.p, q.demo.L, 15, head, 0)
    const t = C(0, 1, (q.p - .1) / .74)
    frame(api, q.p, t >= 1 ? q.L : t * q.L, q.idx, head, Math.max(H < 700 ? 230 : 250, q.cardHeight || 0))
  }
  useGSAP(() => {
    const tick = () => {
      const r = sec.current.getBoundingClientRect(), span = r.height - innerHeight, q = st.current
      if (r.bottom < 0 || r.top > innerHeight) return
      const target = C(0, 1, -r.top / span), np = calm ? target : Math.abs(target - q.p) < .0004 ? target : q.p + (target - q.p) * .14
      if (np !== q.p || q.dirty || q.demo) { q.p = np; q.dirty = q.anim; draw(); setNear(np > .12); setEnd(np > .9) } else if (sec.current.querySelector('.moving')) draw()
    }
    const card = new ResizeObserver(([entry]) => {
      st.current.cardHeight = entry.contentRect.height + 14
      st.current.dirty = true
    })
    card.observe(sec.current.querySelector('.next'))
    gsap.ticker.add(tick); draw()
    const ro = () => { st.current.dirty = true }; addEventListener('resize', ro)
    return () => { card.disconnect(); gsap.ticker.remove(tick); removeEventListener('resize', ro) }
  }, { scope: sec })
  // city update: Gulaabo drives from the old stop to the new one
  useEffect(() => {
    const q = st.current; setPick(null); if (q.idx === s.city) return
    q.anim = true; q.dirty = true
    const from = { i: q.idx, L: q.L }, o = { t: 0 }; q.idx = s.city
    const tw = gsap.to(o, { t: 1, duration: calm ? 0 : Math.min(5, 1.8 + Math.abs(s.city - from.i) * .3), ease: 'power1.inOut', onUpdate: () => { q.L = mix(from.L, LEN[s.city], o.t); q.dirty = true }, onComplete: () => { q.L = LEN[s.city]; q.anim = false; q.dirty = true; } })
    return () => { tw.kill(); q.L = LEN[s.city]; q.anim = false; q.dirty = true }
  }, [s.city])
  const play = () => {
    const q = st.current; honk(); setDemo(true); lockScroll(true); q.demo = { p: .001, L: 0 }
    q.tl = gsap.timeline({ onComplete: stop }).to(q.demo, { p: .14, duration: 1 }).to(q.demo, { L: TOTAL, duration: 15, ease: 'sine.inOut' }, .5).to(q.demo, { p: .001, duration: 1.2 }, 15.2).to({}, { duration: 1.6 })
  }
  const stop = () => { const q = st.current; q.tl?.kill(); q.demo = null; q.dirty = true; setDemo(false); lockScroll(false) }
  useEffect(() => () => lockScroll(false), [])
  // the card follows Gulaabo, so every city gets its turn as the next stop
  useEffect(() => setPick(null), [hud])
  const c = CITIES[hud], last = hud === 15, showCard = near && !demo, shown = pick ?? (last ? 15 : hud + 1)
  return (
    <section className="route" id="route" ref={sec}>
      <i className="next-anchor" /><div className={'stage' + (end && last ? ' done' : '')}>
        <MapStage ref={map} onCity={setHud} onPick={i => near && !demo && setPick(i)} />
        <div className="hud" key={hud} aria-hidden="true"><b style={{ fontSize: fitLocal(c.local, Math.min(innerWidth, 560) * .86, innerWidth > 900 ? 100 : innerHeight < 700 ? 50 : 66) }}>{c.local}</b><span>{c.name} <i>{c.date}</i></span></div>
        <h2 className="sr">Live route: Gulaabo is in {c.name}</h2>
        <div className={'next' + (showCard ? ' in' : '')} inert={!showCard}>
          <NextStamp key={shown} i={shown} label={pick != null ? (pick < hud ? 'Been there' : pick === hud ? 'Here right now' : pick === hud + 1 ? 'Next stop' : 'Coming up') : last ? 'Yatra complete' : 'Next stop'} />
          <div className="next-btns"><button className="btn ink" onClick={() => setList(true)}>All 16 stops</button><button className="btn mari" onClick={play}>Play the full yatra</button></div>
        </div>
        {demo && <button className="btn ink stopbtn" onClick={stop}>Back to live</button>}
      </div>
      {list && <Stops city={hud} onClose={() => setList(false)} />}
    </section>)
}

function Stops({ city, onClose }) {
  const ref = useRef()
  useLayoutEffect(() => { ref.current.showModal(); lockScroll(true); return () => lockScroll(false) }, [])
  return <dialog className="sheet stops" ref={ref} onClose={onClose} onClick={e => e.target === ref.current && ref.current.close()} data-lenis-prevent>
    <div className="sheet-in"><h2>Jammu se Kanyakumari</h2><button className="x" onClick={() => ref.current.close()} aria-label="Close">×</button>
      <ol>{CITIES.map((c, i) => <li key={c.id} className={i < city ? 'past' : i === city ? 'now' : 'soon'}>
        <i>{i < city ? <Tick /> : i === city ? <img src="/img/front-st-sm.webp" alt="" /> : i + 1}</i><div><h3>{c.name} <span>{c.local}</span></h3><p>{c.line}</p></div><img className="lm" src={pic(c.id, 1)} alt="" loading="lazy" /><em>{c.date}</em></li>)}</ol></div>
  </dialog>
}
