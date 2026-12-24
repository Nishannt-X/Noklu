import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { calm, goTo, honk, jiggle } from '../lib.js'
export default function Footer() {
  const ref = useRef(), a = useRef()
  useGSAP(() => { if (calm) return
    gsap.from('.f-auto', { scale: 2.3, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: a.current, start: 'top bottom', endTrigger: ref.current, end: 'bottom bottom', scrub: .6 } })
    gsap.to('.f-auto img', { y: 2.500, duration: .09, repeat: -1, yoyo: true, ease: 'sine.inOut' })
  }, { scope: ref })
  return <footer className="foot" ref={ref}>
    <div className="f-sun" aria-hidden="true" />
    <h2><span lang="hi">फिर मिलेंगे</span><small>See you in your city</small></h2>
    <div className="f-road" aria-hidden="true"><i /></div>
    <button className="f-auto" ref={a} onClick={() => { honk(); jiggle(a.current.firstChild) }} aria-label="Horn OK please. Tap to honk."><img src="/img/rear-st.webp" alt="The back of Gulaabo, painted with noklu and Horn OK Please" /></button>
    <nav><button onClick={() => goTo('#jelly')}>Pre-order</button><button onClick={() => goTo('#route')}>Route</button><button onClick={() => goTo('#dare')}>Dare box</button><a href="https://www.instagram.com/noklu.in/" target="_blank" rel="noreferrer">Instagram</a></nav>
  </footer>
}
