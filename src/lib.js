import gsap from 'gsap'
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export { honk } from './sound.js'
export function jiggle(el) {
  if (!el || calm) return
  gsap.killTweensOf(el, 'scaleX,scaleY')
  gsap.fromTo(el, { scaleX: 1.16, scaleY: .84 }, { scaleX: 1, scaleY: 1, duration: 1, ease: 'elastic.out(1.1,.28)' })
}
const LOCAL = "'Baloo 2','Baloo Paaji 2','Baloo Bhai 2','Baloo Tamma 2','Baloo Thambi 2','Baloo Chettan 2'"
export const localFont = px => `800 ${px}px ${LOCAL}`
const cx = document.createElement('canvas').getContext('2d')
/** Biggest size at which a city name, in any script, still fits the width. */
export const fitLocal = (t, w, max) => { cx.font = localFont(100); return Math.min(max, w / cx.measureText(t).width * 100) }
let lenis; export const setLenis = l => (lenis = l)
export function goTo(sel, extra = 0) {
  const el = document.querySelector(sel); if (!el) return
  const off = -(document.querySelector('.hd')?.offsetHeight || 0) + 2 + extra
  if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.3 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: calm ? 'auto' : 'smooth' })
}
export const lockScroll = on => { on ? lenis?.stop() : lenis?.start() }

// tiny event bus: the horn lives in the dock, the ripples live on the map
export const bus = new EventTarget()
export const emit = (t, detail) => bus.dispatchEvent(new CustomEvent(t, { detail }))
export const on = (t, f) => { const h = e => f(e.detail); bus.addEventListener(t, h); return () => bus.removeEventListener(t, h) }
