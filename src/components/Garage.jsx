import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SHAYARI } from '../data/content.js'
import { useStore } from '../store.jsx'
import { EXTRAS, GROUNDS, assets, drawAuto, drawPoster } from '../garage.js'
import { calm, honk, jiggle, lockScroll } from '../lib.js'
import { Tick } from './Art.jsx'

export function Poster({ opts, cref }) {
  const own = useRef(), ref = cref || own, key = JSON.stringify(opts)
  useEffect(() => { let on = true; assets().then(a => on && ref.current && drawPoster(ref.current, a, opts)); return () => { on = false } }, [key])
  return <canvas className="poster" ref={ref} width="1080" height="1920" role="img" aria-label={`Gulaabo with ${opts.name || 'your name'} painted on the back`} />
}
/** The back of Gulaabo with whatever this visitor painted on her. */
export function MyAuto({ className }) {
  const { s } = useStore(), ref = useRef()
  useEffect(() => { let on = true; assets().then(a => { const v = ref.current; if (!on || !v) return; const c = v.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1100, 1520); c.translate(52, 270); drawAuto(c, { name: s.name, extras: s.name ? s.extras : {}, ...a }) }); return () => { on = false } }, [s.name, s.extras])
  return <canvas className={className} ref={ref} width="1100" height="1520" role="img" aria-label={`The back of Gulaabo${s.name ? ', with ' + s.name + ' painted on it' : ''}`} />
}

export default function Garage() {
  const { s, d } = useStore(), ref = useRef(), cv = useRef(), wrap = useRef(), [tab, setTab] = useState('name'), [msg, setMsg] = useState('')
  const set = v => d({ type: 'set', v })
  useLayoutEffect(() => { ref.current.showModal(); lockScroll(true); return () => lockScroll(false) }, [])
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } jiggle(wrap.current) }, [s.extras, s.line, s.ground])
  useEffect(() => { if (!calm) gsap.from(wrap.current, { y: 500, rotate: -8, duration: .9, ease: 'back.out(1.3)' }) }, [])
  const share = async () => {
    const blob = await new Promise(r => cv.current.toBlob(r, 'image/png')), f = new File([blob], `gulaabo-${(s.name || 'yatra').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}.png`, { type: 'image/png' })
    honk()
    if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f], text: 'Gulaabo has my name on it.' }) } catch {} return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); setMsg('Saved. Now put it on your story.')
  }
  const T = ({ k, children }) => <button role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{children}</button>
  return <dialog className="garage" ref={ref} onClose={() => set({ sheet: null })} data-lenis-prevent aria-label="Gulaabo's garage">
    <button className="x" onClick={() => ref.current.close()} aria-label="Close garage">×</button>
    <div className="g-stage"><div ref={wrap} className="g-wrap"><Poster cref={cv} opts={{ name: s.name.trim(), line: SHAYARI[s.line], extras: s.extras, ground: s.ground }} /></div></div>
    <div className="g-panel">
      <div className="seg" role="tablist"><T k="name">Name</T><T k="line">Shayari</T><T k="look">Dress up</T></div>
      <div className="g-body">
        {tab === 'name' && <><label className="fld">Whose name goes on the back?<input value={s.name} maxLength={12} placeholder="Your name" autoComplete="given-name" enterKeyHint="done" onChange={e => set({ name: e.target.value })} onKeyDown={e => e.key === 'Enter' && e.target.blur()} /></label><p className="g-hint">Hindi works too. Try गुड्डू.</p></>}
        {tab === 'line' && <div className="g-lines">{SHAYARI.map((l, i) => <button key={i} aria-pressed={s.line === i} onClick={() => set({ line: i })}>{l.replace(' | ', ' ').replaceAll('{n}', s.name.trim() || 'aap')}</button>)}</div>}
        {tab === 'look' && <><div className="g-ex">{EXTRAS.map(([k, l]) => <button key={k} aria-pressed={!!s.extras[k]} onClick={() => set({ extras: { ...s.extras, [k]: !s.extras[k] } })}>{s.extras[k] && <Tick />}{l}</button>)}</div>
          <div className="g-col" role="group" aria-label="Background">{GROUNDS.map(([c], i) => <button key={c} style={{ background: c }} aria-pressed={s.ground === i} aria-label={['Pink', 'Blue', 'Yellow', 'Turquoise', 'Lime', 'Red'][i]} onClick={() => set({ ground: i })} />)}</div></>}
      </div>
      <button className="btn mari wide" onClick={share}>Share my Gulaabo</button>
      <p className="g-msg" role="status">{msg}</p>
    </div>
  </dialog>
}
