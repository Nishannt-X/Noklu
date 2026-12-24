import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Buddy } from './Postbox.jsx'
import { SCENES, Scene } from './Scenes.jsx'
import { CITIES } from '../data/content.js'
import { calm, fitLocal, goTo, honk, jiggle, localFont } from '../lib.js'

const INK = '#2A0714'
// The crew sits in the rear photo's own pixels, tucked behind it
const CREW = [['orange', '#FF8A00', 34, 470, -24], ['blue', '#7FA8FF', 961, 470, 24], ['pink', '#FF76B1', 640, 4, 9]]

const STAY = 3400

// ?place=goa opens the footer on that stop
const first = Math.max(0, SCENES.findIndex(s => s.id === new URLSearchParams(location.search).get('place')))

export default function Footer() {
  const ref = useRef(), a = useRef(), last = SCENES.length - 1
  // one place every few seconds, Jammu to Kanyakumari and round again, only while the footer is on screen
  const [[now, was], step] = useState([calm ? last : first, null]), s = SCENES[now], c = CITIES.find(x => x.id === s.id)
  useEffect(() => {
    if (calm) return
    let t; const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(() => document.hidden || step(([n]) => [(n + 1) % SCENES.length, n]), STAY) }, { threshold: .35 })
    io.observe(ref.current); return () => { clearInterval(t); io.disconnect() }
  }, [])
  // she drives past the old place and the next one comes up over the horizon
  useGSAP(() => {
    if (calm || was == null) return
    const q = gsap.utils.selector(ref)
    gsap.timeline({ onComplete: () => step(([n]) => [n, null]) })
      .to(q('.sc.old .sc-mid'), { yPercent: 115, duration: .55, ease: 'power2.in' }, 0).to(q('.sc.old .f-sea'), { y: 70, duration: .5, ease: 'power1.in' }, .1)
      .to(q('.sc.old .f-side.l'), { x: () => -innerWidth / 2, scale: 1.5, duration: .6, ease: 'power2.in' }, 0).to(q('.sc.old .f-side.r'), { x: () => innerWidth / 2, scale: 1.5, duration: .6, ease: 'power2.in' }, 0)
      .from(q('.sc.new .f-sea'), { y: 70, duration: .5, ease: 'power2.out' }, .5)
      .from(q('.sc.new .sc-mid'), { yPercent: 115, duration: .8, ease: 'back.out(1.1)' }, .5)
      .from(q('.sc.new .f-side.l'), { x: () => innerWidth * .2, scale: 0, duration: .7, ease: 'back.out(1.3)' }, .55).from(q('.sc.new .f-side.r'), { x: () => -innerWidth * .2, scale: 0, duration: .7, ease: 'back.out(1.3)' }, .62)
      .fromTo(q('.f-stone'), { scale: .5, rotate: -14 }, { scale: 1, rotate: 0, transformOrigin: '50% 100%', duration: .7, ease: 'elastic.out(1,.45)' }, .55)
      .from(q('h2 small b'), { yPercent: 80, opacity: 0, duration: .35, ease: 'back.out(2)' }, .55)
  }, { scope: ref, dependencies: [now] })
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
  return <footer className="foot" ref={ref} style={{ backgroundColor: s.sky }}>
    <div className="f-sun" aria-hidden="true" />
    <h2><span lang="hi" data-t="फिर मिलेंगे">फिर मिलेंगे</span><small>See you in <b key={now}>{c.name}</b></small></h2>
    <div className="f-land" aria-hidden="true">{was != null && <Scene key={was} s={SCENES[was]} className="old" />}<Scene key={now} s={s} className="new" /></div>
    {s.flake && <div className="f-snow" aria-hidden="true" />}
    <div className="f-road" aria-hidden="true" style={{ backgroundColor: s.land }}><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path className="f-kerb" d="M44 0 -8 100M56 0 108 100" /><path d="M44 0H56L108 100H-8Z" fill={INK} /></svg><i /></div>
    <svg className="f-stone" viewBox="0 0 120 130" role="img" aria-label={`Milestone: ${c.name}, ${c.date}`} stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M10 126V58C10 24 32 6 60 6S110 24 110 58V126Z" fill="#FFFBF1" /><path d="M10 58C10 24 32 6 60 6S110 24 110 58Z" fill="#FFC21A" />
      <g stroke="none" textAnchor="middle" fill={INK}><text x="60" y="48" style={{ font: localFont(fitLocal(now === last ? 'कन्याकुमारी' : c.local, 78, 24)) }}>{now === last ? 'कन्याकुमारी' : c.local}</text>{now === last ? <text x="60" y="100" fontFamily="Modak" fontSize="40">0 km</text> : <><text x="60" y="92" fontFamily="Modak" fontSize="34">{c.date.split(' ')[0]}</text><text x="60" y="113" style={{ font: localFont(19) }}>{c.date.split(' ')[1]}</text></>}</g></svg>
    <button className="f-auto" ref={a} onClick={toot} aria-label="Horn OK please. Tap to honk.">
      <svg className="f-crew" viewBox="0 0 995 1155" aria-hidden="true">{CREW.map(([id, hand, x, y, r]) => <g key={id} className={'fc fc-' + id}><g className="fj"><g transform={`translate(${x} ${y}) rotate(${r}) scale(2.9)`}><Buddy id={id} hand={hand} /></g></g></g>)}</svg>
      <img src="/img/rear-st.webp" alt="The back of Gulaabo, painted with noklu and Horn OK Please" /></button>
    <nav><button onClick={() => goTo('#jelly')}>Pre-order</button><button onClick={() => goTo('#route')}>Route</button><button onClick={() => goTo('#dare')}>Dare box</button><a href="https://www.instagram.com/noklu.in/" target="_blank" rel="noreferrer">Instagram</a></nav>
    <a className="f-credit" href="/credits.html">Photo credits</a>
  </footer>
}
