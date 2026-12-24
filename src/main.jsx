import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '@fontsource/modak/latin-400.css'
import '@fontsource/modak/devanagari-400.css'
import '@fontsource/modak/latin-ext-400.css'
import '@fontsource/gajraj-one/latin-400.css'
import '@fontsource/gajraj-one/devanagari-400.css'
import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/baloo-2/devanagari-800.css'
import '@fontsource/baloo-paaji-2/gurmukhi-800.css'
import '@fontsource/baloo-bhai-2/gujarati-800.css'
import '@fontsource/baloo-tamma-2/kannada-800.css'
import '@fontsource/baloo-thambi-2/tamil-800.css'
import '@fontsource/baloo-chettan-2/malayalam-800.css'
import '@fontsource/kalam/latin-700.css'
import '@fontsource-variable/anek-latin/standard.css'
import './styles.css'
import { CITIES } from './data/content.js'
import { Store, useStore } from './store.jsx'
import { calm, setLenis } from './lib.js'
import { Trim } from './components/Art.jsx'
import Splash from './components/Splash.jsx'
import Header, { HitMoment } from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Dock from './components/Dock.jsx'
import Garage from './components/Garage.jsx'
import Route, { Passport } from './components/Route.jsx'
import Products from './components/Products.jsx'
import Dare from './components/Dare.jsx'
import Footer from './components/Footer.jsx'
import Checkout, { CartBar } from './components/Checkout.jsx'
import { StatesPanel, StatesSheet } from './components/States.jsx'
gsap.registerPlugin(ScrollTrigger, useGSAP)

function Site() {
  const { s, d } = useStore()
  const skip = calm || new URLSearchParams(location.search).has('nosplash')
  const [splash, setSplash] = useState(!skip), [ready, setReady] = useState(skip)
  const end = useCallback(() => { setSplash(false); setReady(true) }, [])
  useEffect(() => {
    if (calm) return
    const l = new Lenis({ lerp: .12 }), t = x => l.raf(x * 1000); setLenis(l); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(t); l.destroy(); setLenis(null) }
  }, [])
  useEffect(() => { document.documentElement.style.overflow = splash ? 'hidden' : ''; if (splash) scrollTo(0, 0) }, [splash])
  // the QR on Gulaabo opens ?met=pune
  useEffect(() => { const m = new URLSearchParams(location.search).get('met'); if (CITIES.some(c => c.id === m)) { d({ type: 'stamp', id: m, met: true }); d({ type: 'set', v: { sheet: 'passport' } }); setSplash(false); setReady(true) } }, [])
  useEffect(() => { document.fonts.ready.then(() => ScrollTrigger.refresh()) }, [])
  return <>
    <Header />
    <main><Hero ready={ready} /><Trim /><Route /><Trim flip /><Products /><Trim /><Dare /></main>
    <Trim flip /><Footer />
    <CartBar />{!splash && <Dock />}
    {(s.sheet === 'cart' || s.sheet === 'placed') && <Checkout />}{s.sheet === 'garage' && <Garage />}{s.sheet === 'passport' && <Passport />}
    {s.hit && !s.sheet && <HitMoment key={s.hit.at} hit={s.hit} onDone={() => d({ type: 'set', v: { hit: null } })} />}
    <StatesPanel onSplash={() => { setReady(false); setSplash(true) }} />
    {splash && <Splash onDone={end} />}
    <div className="grain" aria-hidden="true" />
  </>
}
function App() {
  const [h, set] = useState(location.hash)
  useEffect(() => { const f = () => { set(location.hash); if (location.hash.startsWith('#/')) scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return <Store>{h === '#/states' ? <StatesSheet /> : <Site />}</Store>
}
const el = document.getElementById('root')
;(el._root ||= createRoot(el)).render(<App />)
