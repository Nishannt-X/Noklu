import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useGSAP } from '@gsap/react'
import { CITIES } from '../data/content.js'
import { Logo } from './Art.jsx'
import { fitLocal, localFont } from '../lib.js'
gsap.registerPlugin(MotionPathPlugin)

// The reel, retold in five seconds: boring green auto, one paint roller, one pink Gulaabo.
const BLOCKS = ['#FFC21A', '#2A35E8', '#D9F22E', '#D3122F', '#17A6BE']
const INKS = ['#D3122F', '#D9F22E', '#2A0714', '#FFC21A', '#FFF3DC']
const YS = [9, 30, 51, 72, 93]
const zig = YS.map((y, i) => (i ? 'L' : 'M') + (i % 2 ? `112 ${y} L-12 ${y}` : `-12 ${y} L112 ${y}`)).join(' ')

export default function Splash({ onDone }) {
  const ref = useRef(), tl = useRef(), [go, setGo] = useState(false)
  // hold on plain green until the auto and all eight scripts are ready, so nothing pops in late
  useEffect(() => {
    const img = new Image(); img.src = '/img/front-st.webp'
    const need = [img.decode(), document.fonts.load("60px Modak", 'HornOKPlease भारत'), ...CITIES.map(c => document.fonts.load(localFont(60), c.local))]
    Promise.race([Promise.allSettled(need), new Promise(r => setTimeout(r, 2500))]).then(() => setGo(true))
  }, [])
  useGSAP(() => {
    if (!go) return
    const $ = s => ref.current.querySelector(s), W = innerWidth, H = innerHeight
    const road = ref.current.querySelectorAll('.stroke'), city = $('.sp-city'), name = city.querySelector('b'), en = city.querySelector('small')
    road.forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l + 1, strokeDashoffset: l + 1 }) })
    gsap.set('.sp-block,.sp-city,.sp-horn b,.sp-auto,.sp-logo', { autoAlpha: 0 }); gsap.set('.sp-bore', { autoAlpha: 1 })
    // fit every city name to the screen, whatever its script
    const fit = CITIES.map(c => fitLocal(c.local, W * .84, Math.min(180, W * .24 + 60)))
    const L = gsap.utils.toArray('.sp-logo path'), letters = [L[2], L[4], L[3], L[0], L[1]]
    gsap.set('.roller', { x: -W * .3, y: H * .09 })
    gsap.to('.sp-auto img', { y: 5, duration: .07, repeat: -1, yoyo: true, ease: 'none' })

    const t = tl.current = gsap.timeline({ onComplete: onDone })
    // 1. sab boring hai
    t.from('.sp-bore span', { scale: 0, rotate: -8, duration: .4, stagger: .26, ease: 'back.out(2.2)' }, .1)
    // 2. paint it pink
    const T = 1.3, d = .27
    YS.forEach((y, i) => {
      const a = T + i * d, right = i % 2 === 0
      t.to(road[i], { strokeDashoffset: 0, duration: d, ease: 'none' }, a)
        .set('.roller', { y: H * y / 100 }, a)
        .fromTo('.roller', { x: right ? -W * .12 : W * 1.12, scaleX: right ? 1 : -1 }, { x: right ? W * 1.12 : -W * .12, duration: d, ease: 'none', immediateRender: false }, a)
    })
    t.set('.roller', { autoAlpha: 0 }, T + d * 5)
    t.to('.drip', { scaleY: 1, duration: .7, stagger: .05, ease: 'power2.in' }, T + .5)
      .set('.sp-bore', { autoAlpha: 0 }, T + d * 2.6)
    // 3. the logo, one jelly letter at a time
    const G = T + d * 5 - .12
    t.set('.sp-logo', { autoAlpha: 1 }, G)
    t.from(letters, { y: -900, scaleY: 1.7, duration: .32, stagger: .09, ease: 'power3.in' }, G)
    letters.forEach((l, i) => t.fromTo(l, { scaleX: 1.35, scaleY: .55, transformOrigin: '50% 100%' }, { scaleX: 1, scaleY: 1, duration: .75, ease: 'elastic.out(1.1,.35)', immediateRender: false }, G + .32 + i * .09))
    // 4. sixteen cities, sixteen scripts
    const C = G + 1.3, f = .085
    t.to('.sp-logo', { scale: .2, y: -H * .6, duration: .28, ease: 'back.in(1.6)' }, C - .28)
      .set('.sp-block,.sp-city,.sp-auto', { autoAlpha: 1 }, C)
      .fromTo('.sp-auto', { y: H * .6, scale: .5 }, { y: 0, scale: 1, duration: .5, ease: 'back.out(1.5)' }, C)
      .to('.sp-auto', { rotate: 4, duration: f * 2, repeat: 7, yoyo: true, ease: 'sine.inOut' }, C)
    CITIES.forEach((c, i) => t.call(() => {
      $('.sp-block').style.background = BLOCKS[i % 5]; city.style.color = INKS[i % 5]; name.textContent = c.local; en.textContent = c.name
      name.style.fontSize = fit[i] + 'px'
      city.style.transform = `rotate(${[-4, 3, -2, 5][i % 4]}deg) scale(${i % 2 ? 1 : 1.07})`
    }, null, C + i * f))
    // 5. horn ok please, then through the windshield
    const K = C + 16 * f + .06
    t.set('.sp-city', { autoAlpha: 0 }, K)
    gsap.utils.toArray('.sp-horn b').forEach((b, i) => t.call(() => { $('.sp-block').style.background = ['#D3122F', '#FFC21A', '#2A35E8'][i]; if (i) gsap.set($(`.sp-horn b:nth-child(${i})`), { autoAlpha: 0 }) }, null, K + i * .24)
      .fromTo(b, { autoAlpha: 1, scale: 2.6, rotate: [-9, 5, -5][i] }, { scale: 1, duration: .2, ease: 'power4.in', immediateRender: false }, K + i * .24)
      .to('.sp-auto', { scaleX: 1.08, scaleY: .93, duration: .06, yoyo: true, repeat: 1 }, K + i * .24 + .19))
    const Z = K + 1.1
    t.to('.sp-auto', { scale: 5, y: H * .5, duration: .55, ease: 'power3.in' }, Z)
      .fromTo('.sp-iris', { scale: 0, rotate: -80 }, { scale: 1, rotate: 20, duration: .62, ease: 'power3.in' }, Z)
      .set('.sp-auto', { autoAlpha: 0 }, Z + .6)
  }, { scope: ref, dependencies: [go] })
  const skip = () => { tl.current?.kill(); onDone() }
  return (
    <div className="splash" ref={ref} role="dialog" aria-label="Intro">
      <div className="sp-bore" aria-hidden="true"><span>saare auto</span><span><b>boring</b> hai.</span></div>
      <svg className="sp-paint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{YS.map((y, i) => <path key={y} className="stroke" d={i % 2 ? `M112 ${y - 2}Q60 ${y + 3} -12 ${y}` : `M-12 ${y - 1}Q40 ${y + 3} 112 ${y}`} />)}</svg>
      <div className="drips" aria-hidden="true">{[8, 21, 37, 52, 66, 83, 94].map((x, i) => <i key={x} className="drip" style={{ left: x + '%', top: [18, 39, 26, 44, 20, 38, 27][i] + '%', height: 60 + i % 3 * 46 }} />)}</div>
      <svg className="roller" viewBox="0 0 120 190" aria-hidden="true"><path d="M62 88V112H92V136" fill="none" stroke="#2A0714" strokeWidth="9" /><rect x="82" y="130" width="20" height="56" rx="9" fill="#FFC21A" stroke="#2A0714" strokeWidth="4" /><rect x="8" y="8" width="44" height="150" rx="14" fill="#FF4F9A" stroke="#2A0714" strokeWidth="5" /><path d="M20 26v110M34 30v80" stroke="#FF9CC6" strokeWidth="5" strokeLinecap="round" /><path d="M52 88h12" stroke="#2A0714" strokeWidth="9" /></svg>
      <Logo className="sp-logo" />
      <div className="sp-block" />
      <div className="sp-city" aria-hidden="true"><b /><small /></div>
      <div className="sp-horn" aria-hidden="true"><b>Horn</b><b>OK</b><b>Please</b></div>
      <div className="sp-auto" aria-hidden="true"><img src="/img/front-st.webp" alt="" /></div>
      <svg className="sp-iris" viewBox="-100 -100 200 200" aria-hidden="true"><polygon fill="#FF4F9A" points={Array.from({ length: 32 }, (_, i) => { const a = Math.PI * i / 16, r = i % 2 ? 78 : 100; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}` }).join(' ')} /></svg>
      <button className="sp-skip" onClick={skip}>Skip</button>
    </div>)
}
