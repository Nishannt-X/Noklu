import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useStore } from '../store.jsx'
import { calm, emit, goTo } from '../lib.js'
import { holdHorn } from '../sound.js'

const I = {
  map: <path d="M3 7l7-3 8 3 7-3v17l-7 3-8-3-7 3zM10 4v17M18 7v17" />,
  jelly: <path d="M11 3h6v4M11 3v4M8 7h12l1.500 17h-15zM8 15q3-3 6 0t6 0" />,
  dare: <path d="M6 25V11a8 6 0 0 1 16 0v14zM10 13h8M3 25h22" />,
  garage: <path d="M4 25V11l10-7 10 7v14M8 25V15h12v10M8 20h12" />,
}
const Tab = ({ k, label, on, onClick }) => <button className={'dk' + (on ? ' on' : '')} onClick={onClick} aria-current={on || undefined}><svg viewBox="0 0 28 28" width="25" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{I[k]}</svg>{label}</button>

export default function Dock() {
  const { s, d } = useStore(), [at, setAt] = useState(''), horn = useRef(), pow = useRef(), hold = useRef(null)
  useEffect(() => {
    const f = () => { let c = ''; for (const id of ['route', 'jelly', 'dare']) if ((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * .5) c = id; setAt(c); document.body.dataset.at = c }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [])
  const down = e => {
    if (hold.current) return; e.preventDefault?.()
    const rel = holdHorn(), t0 = performance.now(), el = horn.current
    const tick = calm ? null : gsap.to(el, { rotate: 5, scale: 1.12, duration: .05, repeat: -1, yoyo: true })
    pow.current.textContent = 'P'; gsap.set(pow.current, { opacity: 1, y: 0, scale: 1 })
    const grow = setInterval(() => { const t = (performance.now() - t0) / 1000; pow.current.textContent = 'P' + 'O'.repeat(Math.min(11, 1 + Math.floor(t * 5))) + 'M'; if (t > 3) up() }, 70)
    const up = () => {
      if (!hold.current) return; hold.current = null; clearInterval(grow); rel(); tick?.kill()
      const len = Math.min(3, (performance.now() - t0) / 1000)
      gsap.to(el, { rotate: 0, scale: 1, duration: .7, ease: 'elastic.out(1.2,.3)' })
      gsap.to(pow.current, { y: -90 - len * 40, scale: 1.3 + len * .3, opacity: 0, duration: .8, ease: 'power2.out' })
      if (!calm) { const r = document.createElement('i'); r.className = 'hornring'; el.parentNode.append(r); gsap.fromTo(r, { scale: .5, opacity: 1 }, { scale: 3 + len * 3, opacity: 0, duration: .8, onComplete: () => r.remove() }) }
      d({ type: 'honk' }); emit('honk', { len })
    }
    hold.current = up; addEventListener('pointerup', up, { once: true }); addEventListener('pointercancel', up, { once: true }); addEventListener('blur', up, { once: true })
  }
  const key = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down({}) } }
  return (
    <nav className="dock" aria-label="Sections">
      <Tab k="map" label="Map" on={at === 'route'} onClick={() => goTo('.next-anchor')} />
      <Tab k="jelly" label="Jelly" on={at === 'jelly'} onClick={() => goTo('.deckwrap', -8)} />
      <div className="hornslot"><b className="pow" ref={pow} aria-hidden="true" />
        <button className="horn" ref={horn} onPointerDown={down} onKeyDown={key} onKeyUp={() => hold.current?.()} onContextMenu={e => e.preventDefault()} aria-label="Hold to honk">
          <svg viewBox="0 0 64 64" width="46" aria-hidden="true" stroke="#2A0714" strokeWidth="3.500" strokeLinejoin="round"><path d="M24 26 52 11v40L24 37z" fill="#FFC21A" /><ellipse cx="52" cy="31" rx="6" ry="20.500" fill="#D3122F" /><circle cx="14.500" cy="31.500" r="11" fill="#2A0714" /><path d="M9 28q3-4 7-3" stroke="#FFF3DC" fill="none" strokeLinecap="round" /></svg></button></div>
      <Tab k="dare" label="Dare" on={at === 'dare'} onClick={() => goTo('#dare')} />
      <Tab k="garage" label="Garage" on={s.sheet === 'garage'} onClick={() => d({ type: 'set', v: { sheet: 'garage' } })} />
    </nav>)
}
