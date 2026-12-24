import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PRICE, inr } from '../data/content.js'
import { Burst } from './Art.jsx'
import { calm, goTo, honk, jiggle } from '../lib.js'

export default function Hero({ ready }) {
  const ref = useRef(), auto = useRef()
  useGSAP(() => {
    if (!ready || calm) return
    gsap.timeline()
      .from('.h-hi', { scaleY: 0, scaleX: 1.5, transformOrigin: '50% 100%', duration: 1, ease: 'elastic.out(1,.42)' })
      .from('.h-en span', { y: 90, scaleY: 1.8, opacity: 0, duration: .9, stagger: .06, ease: 'elastic.out(1,.5)' }, .15)
      .from('.h-auto', { x: '-130vw', duration: 1.25, ease: 'power3.out' }, .2)
      .from('.h-auto .lean', { rotate: -9, duration: 1.1, ease: 'elastic.out(1.4,.3)' }, 1.1)
      .from('.h-pouch', { y: 260, scale: .3, rotate: 200, duration: 1, stagger: .1, ease: 'back.out(1.6)' }, .8)
      .from('.hero .burst', { scale: 0, rotate: -140, duration: .8, ease: 'back.out(2)' }, 1.15)
      .from('.h-foot > *', { y: 60, opacity: 0, duration: .6, stagger: .08, ease: 'back.out(1.7)' }, .9)
  }, { scope: ref, dependencies: [ready] })
  useGSAP(() => {
    if (calm) return
    gsap.to('.h-auto .rumble', { y: 3, duration: .09, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: .5 } })
      .to('.h-drive', { xPercent: 120, yPercent: 12, rotate: 5, ease: 'power2.in' }, 0)
      .to('.h-title', { yPercent: -50, ease: 'none' }, 0)
      .to('.pp1', { yPercent: -160, rotate: -60, ease: 'none' }, 0).to('.pp2', { yPercent: -90, rotate: 70, ease: 'none' }, 0).to('.pp3', { yPercent: -210, rotate: 40, ease: 'none' }, 0)
      .to('.rays', { rotate: 40, scale: 1.2, ease: 'none' }, 0)
  }, { scope: ref })
  const toot = () => {
    honk(); jiggle(auto.current)
    const p = ref.current.querySelector('.peep'); gsap.fromTo(p, { scale: 0, rotate: -20, opacity: 1 }, { scale: 1, rotate: 6, duration: .45, ease: 'back.out(3)' }); gsap.to(p, { opacity: 0, delay: 1.1, duration: .2 })
  }
  return (
    <section className="hero" id="top" ref={ref}>
      <div className="rays" aria-hidden="true" />
      <h1 className="h-title" aria-label="NoKlu Bharat Yatra" onClick={e => jiggle(e.currentTarget)}>
        <span className="h-hi" aria-hidden="true">भारत</span>
        <span className="h-en" aria-hidden="true">{[...'Yatra'].map((c, i) => <span key={i}>{c}</span>)}</span>
      </h1>
      <div className="h-scene">
        <div className="pp1 pp"><img className="h-pouch" src="/img/orange.webp" alt="" /></div>
        <div className="pp2 pp"><img className="h-pouch" src="/img/blue.webp" alt="" /></div>
        <div className="pp3 pp"><img className="h-pouch" src="/img/pink.webp" alt="" /></div>
        <div className="h-drive"><button className="h-auto" onClick={toot} aria-label="Gulaabo the pink auto. Tap to honk.">
          <span className="lean" ref={auto}><img className="rumble" src="/img/front-st.webp" width="895" height="1354" alt="" /></span>
          <span className="puffs" aria-hidden="true"><i /><i /><i /></span>
        </button><b className="peep" aria-hidden="true">Peep peep!</b></div>
        <Burst fill="var(--lime)" n={15}><span className="price"><b>{inr(PRICE)}</b>box of 6</span></Burst>
      </div>
      <div className="road" aria-hidden="true" />
      <div className="h-foot">
        <p>One pink auto. 16 cities.<br />Jammu to Kanyakumari from 2 Jan.</p>
        <div><button className="btn mari" onClick={() => goTo('.deckwrap', -8)}>Pre-order the box</button></div>
      </div>
    </section>)
}
