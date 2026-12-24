import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { calm, honk, jiggle } from '../lib.js'
import { useStore } from '../store.jsx'
import { MyAuto } from './Garage.jsx'
export default function Footer() {
  const { s, d } = useStore(), ref = useRef(), a = useRef()
  useGSAP(() => { if (calm) return
    gsap.from('.f-auto', { scale: 2, yPercent: 40, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'bottom bottom', scrub: .6 } })
    gsap.to('.f-auto canvas', { y: 2.5, duration: .09, repeat: -1, yoyo: true, ease: 'sine.inOut' })
  }, { scope: ref })
  return <footer className="foot" ref={ref}>
    <div className="f-sun" aria-hidden="true" />
    <h2><span lang="hi">फिर मिलेंगे</span><small>See you in your city{s.name.trim() ? ', ' + s.name.trim() : ''}</small></h2>
    <div className="f-road" aria-hidden="true"><i /></div>
    <button className="f-auto" ref={a} onClick={() => { honk(); jiggle(a.current.firstChild) }} aria-label="Horn OK please. Tap to honk."><MyAuto /></button>
    <div className="f-cta"><button className="btn mari" onClick={() => d({ type: 'set', v: { sheet: 'garage' } })}>{s.name.trim() ? 'Repaint Gulaabo' : 'Put your name on her'}</button><a href="https://www.instagram.com/noklu.in/" target="_blank" rel="noreferrer">Instagram</a></div>
  </footer>
}
