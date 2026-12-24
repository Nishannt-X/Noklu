import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Buddy } from './Postbox.jsx'
import { calm, goTo, honk, jiggle } from '../lib.js'

const INK = '#2A0714'
const Palm = ({ side }) => (
  <svg className={'f-palm ' + side} viewBox="0 0 200 300" aria-hidden="true" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
    <path d="M92 300C98 220 92 160 104 96L120 98C112 164 118 224 122 300Z" fill="#B5562B" /><path d="M97 262h24M97 226h22M97 190h19M99 154h16" strokeWidth="4" />
    <g className="fronds"><path d="M112 96C92 48 52 40 10 66 44 62 62 74 72 88 40 86 22 104 16 138 44 108 78 100 112 96Z" fill="#0F9A6B" /><path d="M112 96C132 48 162 38 192 60 164 60 148 72 142 86 172 86 190 104 192 136 168 108 142 100 112 96Z" fill="#0F9A6B" />
      <path d="M112 96C94 66 96 34 118 10 118 32 128 42 138 44 130 62 122 78 112 96Z" fill="#35C98C" /><circle cx="102" cy="104" r="10" fill="#7A3414" /><circle cx="122" cy="106" r="10" fill="#7A3414" /></g>
  </svg>)
// The crew sits in the rear photo's own pixels, tucked behind it
const CREW = [['orange', '#FF8A00', 34, 470, -24], ['blue', '#7FA8FF', 961, 470, 24], ['pink', '#FF76B1', 640, 4, 9]]

export default function Footer() {
  const ref = useRef(), a = useRef()
  useGSAP(() => { if (calm) return
    const st = { trigger: a.current, start: 'top bottom', endTrigger: ref.current, end: 'bottom bottom', scrub: .6 }
    gsap.from('.f-auto', { scale: 2.3, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: st })
    // once she has pulled in, everyone pops out to wave
    gsap.timeline({ scrollTrigger: st }).from('.fc-orange', { x: 330, duration: .16, ease: 'back.out(1.8)' }, .7).from('.fc-blue', { x: -330, duration: .16, ease: 'back.out(1.8)' }, .76).from('.fc-pink', { y: 330, duration: .16, ease: 'back.out(1.8)' }, .82).set({}, {}, 1)
    gsap.to('.f-auto img', { y: 2.500, duration: .09, repeat: -1, yoyo: true, ease: 'sine.inOut' })
  }, { scope: ref })
  const toot = () => {
    honk(); jiggle(a.current.querySelector('img')); if (calm) return
    gsap.fromTo(ref.current.querySelectorAll('.fj'), { y: 0 }, { keyframes: { y: [0, -90, 0], easeEach: 'sine.inOut' }, duration: .5, stagger: .07, overwrite: true })
  }
  return <footer className="foot" ref={ref}>
    <div className="f-sun" aria-hidden="true" />
    <h2><span lang="hi" data-t="फिर मिलेंगे">फिर मिलेंगे</span><small>See you in your city</small></h2>
    <div className="f-land" aria-hidden="true"><b className="f-disc" /><i className="f-sea" /><Palm side="l" /><Palm side="r" /></div>
    <div className="f-road" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path className="f-kerb" d="M44 0 -8 100M56 0 108 100" /><path d="M44 0H56L108 100H-8Z" fill={INK} /></svg><i /></div>
    <svg className="f-stone" viewBox="0 0 120 130" role="img" aria-label="Milestone: Kanyakumari, 0 km" stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M10 126V58C10 24 32 6 60 6S110 24 110 58V126Z" fill="#FFFBF1" /><path d="M10 58C10 24 32 6 60 6S110 24 110 58Z" fill="#FFC21A" />
      <g stroke="none" textAnchor="middle" fill={INK}><text x="60" y="47" fontFamily="Modak" fontSize="17.500">कन्याकुमारी</text><text x="60" y="100" fontFamily="Modak" fontSize="40">0 km</text></g></svg>
    <button className="f-auto" ref={a} onClick={toot} aria-label="Horn OK please. Tap to honk.">
      <svg className="f-crew" viewBox="0 0 995 1155" aria-hidden="true">{CREW.map(([id, hand, x, y, r]) => <g key={id} className={'fc fc-' + id}><g className="fj"><g transform={`translate(${x} ${y}) rotate(${r}) scale(2.9)`}><Buddy id={id} hand={hand} /></g></g></g>)}</svg>
      <img src="/img/rear-st.webp" alt="The back of Gulaabo, painted with noklu and Horn OK Please" /></button>
    <nav><button onClick={() => goTo('#jelly')}>Pre-order</button><button onClick={() => goTo('#route')}>Route</button><button onClick={() => goTo('#dare')}>Dare box</button><a href="https://www.instagram.com/noklu.in/" target="_blank" rel="noreferrer">Instagram</a></nav>
  </footer>
}
