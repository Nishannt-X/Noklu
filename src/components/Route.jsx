import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import MapStage, { LEN, P, TOTAL, at } from './MapStage.jsx'
import { CITIES, HONKS } from '../data/content.js'
import { PT } from '../data/map.js'
import { useStore } from '../store.jsx'
import { Tick } from './Art.jsx'
import { CityCard, HonkCard, Postcard, Stamp, pinsFor } from './Lenses.jsx'
import { calm, fitLocal, honk, lockScroll, on } from '../lib.js'
import { beat, setBeatCity } from '../sound.js'

const ez = gsap.parseEase('power2.inOut'), C = gsap.utils.clamp
const mix = (a, b, t) => a + (b - a) * t

/** Camera: whole country, zoom in and follow the auto, settle on current + next. out: 0..1 pulls back for the lenses. */
export function frame(api, p, L, idx, head = 0, bottom = 0, out = 0) {
  const [W, H] = api.size(); if (!W) return
  const wide = W > 900, top = head + 16, fitIn = (t, b) => { const f = Math.max(150, H - t - b); return { k: Math.min(W * .97 / 960, f / 1130), x: 500, y: 575, fx: wide && b < 60 && out ? W * .4 : W / 2, fy: t + f / 2 } }
  const fit = fitIn(top, head ? 90 : 20), kGo = wide ? 2.1 : 1.75
  const [ax, ay] = at(L), go = { k: kGo, x: ax, y: ay, fx: W / 2, fy: H * .58 }
  const a = P[idx], b = P[Math.min(15, idx + 1)]
  const room = H - head - bottom, dist = Math.max(60, Math.abs(a[1] - b[1]) + 60), low = H < 700
  const end = { k: C(.9, wide ? 2.2 : 1.75, Math.min(room * .62 / dist, wide ? 9 : Math.max(.95, (room * .74 - (low ? 110 : 215)) * 2 / dist), W * .5 / Math.max(50, Math.abs(a[0] - b[0])))), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, fx: wide ? W * .42 : W / 2, fy: head + room * (wide ? .55 : low ? .78 : .76) }
  const lens = fitIn(top, wide ? 30 : bottom + 6)
  const t1 = ez(C(0, 1, p / .14)), t2 = ez(C(0, 1, (p - .84) / .16)), o = {}
  for (const q in fit) o[q] = mix(mix(mix(fit[q], go[q], t1), end[q], t2), lens[q], out)
  api.render(L, o.k, o.x, o.y, o.fx, o.fy, p > .97 && idx < 15 && out < .1, head && !wide && !low ? head + 112 : 0)
}

export const NextStamp = ({ i, label = 'Next stop' }) => {
  const c = CITIES[i]
  return <div className="stampwrap"><div className="stamp">
    <div className="st-in"><small>{label}</small><b className="st-loc" lang="und">{c.local}</b><h3>{c.name}</h3><p>{c.line}</p></div>
    <div className="st-date"><b>{c.date.split(' ')[0]}</b>{c.date.split(' ')[1]}<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" /><circle cx="30" cy="30" r="20" /><path d="M-6 22q6-5 12 0t12 0 12 0 12 0 12 0 12 0M-6 32q6-5 12 0t12 0 12 0 12 0 12 0 12 0" /></svg></div>
  </div></div>
}

export default function Route() {
  const { s, d } = useStore(), sec = useRef(), map = useRef(), panel = useRef()
  const [hud, setHud] = useState(0), [near, setNear] = useState(false), [pick, setPick] = useState(null), [demo, setDemo] = useState(false), [vis, setVis] = useState(false)
  const st = useRef({ p: 0, L: LEN[s.city], idx: s.city, demo: null, out: 0 })
  const lensOn = s.lens !== 'route' && near && !demo, pins = useMemo(() => pinsFor(s), [s.lens, s.home, s.honks, s.orders, s.detour])
  const draw = () => {
    const q = st.current, api = map.current; if (!api) return
    const head = document.querySelector('.hd')?.offsetHeight || 0
    if (q.demo) return frame(api, q.demo.p, q.demo.L, 15, head, 0)
    const t = C(0, 1, (q.p - .1) / .74)
    frame(api, q.p, t >= 1 ? q.L : t * q.L, q.idx, head, (panel.current?.offsetHeight || 240) + 96, q.out)
  }
  useGSAP(() => {
    let was = false
    const tick = () => {
      const r = sec.current.getBoundingClientRect(), span = r.height - innerHeight, q = st.current, show = r.bottom > innerHeight * .4 && r.top < innerHeight * .6
      if (show !== was) { was = show; setVis(show) }
      if (r.bottom < 0 || r.top > innerHeight) return
      const target = C(0, 1, -r.top / span), np = calm ? target : Math.abs(target - q.p) < .0004 ? target : q.p + (target - q.p) * .14
      if (np !== q.p || q.dirty || q.demo) { q.p = np; q.dirty = q.anim; draw(); setNear(np > .9) } else if (sec.current.querySelector('.moving')) draw()
    }
    gsap.ticker.add(tick); draw()
    const ro = () => { st.current.dirty = true }; addEventListener('resize', ro)
    return () => { gsap.ticker.remove(tick); removeEventListener('resize', ro) }
  }, { scope: sec })
  // city update: Gulaabo drives from the old stop to the new one
  useEffect(() => {
    const q = st.current; setPick(null); if (q.idx === s.city) return
    q.anim = true; q.dirty = true
    const from = { i: q.idx, L: q.L }, o = { t: 0 }; q.idx = s.city
    const tw = gsap.to(o, { t: 1, duration: calm ? 0 : Math.min(5, 1.8 + Math.abs(s.city - from.i) * .3), ease: 'power1.inOut', onUpdate: () => { q.L = mix(from.L, LEN[s.city], o.t); q.dirty = true }, onComplete: () => { q.L = LEN[s.city]; q.anim = false; q.dirty = true } })
    return () => { tw.kill(); q.L = LEN[s.city]; q.anim = false; q.dirty = true }
  }, [s.city])
  // lens change: pull the camera back, or drop it back to Gulaabo
  useEffect(() => { const q = st.current, t = gsap.to(q, { out: lensOn ? 1 : 0, duration: calm ? 0 : .8, ease: 'power3.inOut', onUpdate: () => { q.dirty = true }, onComplete: () => { q.dirty = true } }); return () => t.kill() }, [lensOn])
  useEffect(() => { st.current.dirty = true }, [pins, pick])
  // honks ripple out of their city
  useEffect(() => {
    if (!vis) return
    const off = on('honk', ({ len }) => { const i = st.current.idx; map.current?.ripple(s.home ? PT[s.home] : P[i], 1 + len * 1.6, true) })
    let t; if (s.lens === 'honks' && near && !calm) { const K = Object.keys(HONKS); t = setInterval(() => { const k = K[Math.floor(Math.random() ** 1.6 * K.length)]; map.current?.ripple(PT[k], .5 + Math.random() * .7) }, 420) }
    return () => { off(); clearInterval(t) }
  }, [vis, s.home, s.lens, near])
  useEffect(() => { beat(s.sound && vis); return () => beat(false) }, [s.sound, vis])
  useEffect(() => setBeatCity(CITIES[hud].id), [hud])
  const play = () => {
    const q = st.current; honk(); setDemo(true); lockScroll(true); q.demo = { p: .001, L: 0 }
    q.tl = gsap.timeline({ onComplete: stop }).to(q.demo, { p: .14, duration: 1 }).to(q.demo, { L: TOTAL, duration: 15, ease: 'sine.inOut' }, .5).to(q.demo, { p: .001, duration: 1.2 }, 15.2).to({}, { duration: 1.6 })
  }
  const stop = () => { const q = st.current; q.tl?.kill(); q.demo = null; q.dirty = true; setDemo(false); lockScroll(false) }
  useEffect(() => () => lockScroll(false), [])
  const c = CITIES[hud], last = s.city === 15, show = near && !demo, shown = pick ?? (last ? 15 : s.city + 1), got = Object.keys(s.stamps).length
  const set = v => d({ type: 'set', v })
  return (
    <section className={'route' + (s.night ? ' night' : '')} id="route" ref={sec}>
      <i className="next-anchor" /><div className={'stage' + (near ? ' near' : '') + (lensOn ? ' lens' : '')}>
        <div className="stars" aria-hidden="true" />
        <MapStage ref={map} onCity={setHud} onPick={i => near && !demo && setPick(i)} pins={lensOn ? pins : []} />
        <div className="hud" key={hud} aria-hidden="true"><b style={{ fontSize: fitLocal(c.local, Math.min(innerWidth, 560) * .66, innerWidth > 900 ? 100 : innerHeight < 700 ? 50 : 66) }}>{c.local}</b><span>{c.name} <i>{c.date}</i></span></div>
        <h2 className="sr">Live route: Gulaabo is in {CITIES[s.city].name}</h2>
        <div className="mtools">
          <button onClick={() => set({ night: !s.night })} aria-pressed={s.night} aria-label="Night mode">{s.night ? <svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z" fill="currentColor" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round"><circle cx="12" cy="12" r="4.500" fill="currentColor" /><path d="M12 1.500v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.800 1.800M17.600 17.600l1.800 1.800M4.600 19.400l1.800-1.800M17.600 6.400l1.800-1.800" /></svg>}</button>
          <button onClick={() => set({ sound: !s.sound })} aria-pressed={s.sound} aria-label="City beats"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.500v5h4l5 4.500V5L7 9.500z" fill="currentColor" />{s.sound ? <path d="M15.500 9a4 4 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}</svg></button>
        </div>
        <div className={'next' + (show ? ' in' : '')} ref={panel} inert={!show}>
          <div className="seg" role="tablist" aria-label="Map view">{[['route', 'Route'], ['honks', 'Honks'], ['cities', 'Cities']].map(([k, l]) => <button key={k} role="tab" aria-selected={s.lens === k} onClick={() => { set({ lens: k }); setPick(null) }}>{l}</button>)}</div>
          {s.lens === 'honks' ? <HonkCard /> : s.lens === 'cities' ? <CityCard /> : <>
            {pick != null && pick < s.city ? <Postcard key={pick} i={pick} /> : <NextStamp key={shown} i={shown} label={pick != null ? (pick === s.city ? 'Here right now' : pick === s.city + 1 ? 'Next stop' : 'Coming up') : last ? 'Yatra complete' : 'Next stop'} />}
            <div className="next-btns"><button className="btn ink" onClick={() => set({ sheet: 'passport' })}>Passport {got}/16</button><button className="btn mari" onClick={play}>Play the full trip</button></div></>}
        </div>
        {demo && <button className="btn ink stopbtn" onClick={stop}>Back to live</button>}
      </div>
    </section>)
}

export function Passport() {
  const { s, d } = useStore(), ref = useRef(), city = s.city
  useLayoutEffect(() => { ref.current.showModal(); lockScroll(true); return () => lockScroll(false) }, [])
  return <dialog className="sheet stops" ref={ref} onClose={() => d({ type: 'set', v: { sheet: null } })} onClick={e => e.target === ref.current && ref.current.close()} data-lenis-prevent>
    <div className="sheet-in"><h2>Yatra passport</h2><button className="x" onClick={() => ref.current.close()} aria-label="Close">×</button>
      <p className="ps-sub">Collect a stamp at every stop. Meet Gulaabo in person and scan her QR for a gold one.</p>
      <ol>{CITIES.map((c, i) => <li key={c.id} className={i < city ? 'past' : i === city ? 'now' : 'soon'}>
        <i>{i < city ? <Tick /> : i === city ? <img src="/img/front-st-sm.webp" alt="" /> : i + 1}</i><div><h3>{c.name}</h3><p>{i < city ? c.note : c.line}</p></div>
        {s.stamps[c.id] ? <Stamp c={c} met={s.stamps[c.id] === 'met'} /> : i <= city ? <button className="po-btn" onClick={() => d({ type: 'stamp', id: c.id })} aria-label={`Stamp ${c.name}`}>Stamp</button> : <em>{c.date}</em>}</li>)}</ol></div>
  </dialog>
}
