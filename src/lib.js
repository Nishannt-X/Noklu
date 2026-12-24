import gsap from 'gsap'
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
let ac
// the classic auto horn: two square-ish reeds, peep-peeeep
export function honk() {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume()
    const t = ac.currentTime + .02
    for (const [s, len] of [[0, .13], [.19, .34]]) for (const f of [392, 494]) {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter()
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t + s); o.frequency.linearRampToValueAtTime(f, t + s + .04)
      l.type = 'lowpass'; l.frequency.value = 2100
      g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(.09, t + s + .015); g.gain.setValueAtTime(.09, t + s + len - .03); g.gain.linearRampToValueAtTime(0, t + s + len)
      o.connect(l).connect(g).connect(ac.destination); o.start(t + s); o.stop(t + s + len)
    }
  } catch {}
}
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
export function goTo(sel) {
  const el = document.querySelector(sel); if (!el) return
  const off = -(document.querySelector('.hd')?.offsetHeight || 0) + 2
  if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.3 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: calm ? 'auto' : 'smooth' })
}
export const lockScroll = on => { on ? lenis?.stop() : lenis?.start() }
