import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { jiggle } from './lib.js'
gsap.registerPlugin(MotionPathPlugin)

export const JELLY = { orange: ['#FF8A00', '#F0420F'], blue: ['#8A5BE8', '#5B2FC4'], pink: ['#FF5FA8', '#E3127E'] }
const CUT = 12.2 // % of the pouch photo taken up by the cap
const el = (cls, parent, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.append(e); return e }
const blob = id => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5C72 3 93 16 94 42 96 72 84 95 52 95 20 96 5 78 6 48 7 20 26 7 50 5Z" fill="${JELLY[id][0]}" stroke="#2A0714" stroke-width="6"/><path d="M14 62C20 82 34 89 52 88 74 88 86 74 87 52 78 68 62 74 46 73 32 73 22 69 14 62Z" fill="${JELLY[id][1]}" opacity=".75"/><path d="M24 40C26 27 34 20 46 18" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/><circle cx="62" cy="19" r="4.500" fill="#fff" opacity=".9"/></svg>`

/** The jelly drops into the open back: rear squashes, nose lifts, then it all settles. */
function land(cart, id, first) {
  if (first) {
    dispatchEvent(new Event('cart-land'))
    gsap.killTweensOf('.hd .ca-body,.hd .ca-gate')
    gsap.timeline().to('.hd .ca-body', { svgOrigin: '21 56', rotate: -13, duration: .1, ease: 'power2.out' }).to('.hd .ca-body', { rotate: 0, duration: 1, ease: 'elastic.out(1.2,.3)' })
    gsap.fromTo('.hd .ca-gate', { svgOrigin: '4 41', rotate: 38 }, { rotate: 0, duration: 1.1, ease: 'elastic.out(1.4,.25)' })
  }
  const r = cart.getBoundingClientRect()
  for (let i = 0; i < (first ? 5 : 1); i++) {
    const s = el('jl-drop', document.body); s.style.background = JELLY[id][i % 2]
    gsap.set(s, { x: r.left + r.width / 2, y: r.top + r.height / 3 })
    gsap.to(s, { x: `+=${gsap.utils.random(-34, 26)}`, duration: .5, ease: 'none' })
    gsap.timeline({ onComplete: () => s.remove() }).to(s, { y: '-=14', duration: .16, ease: 'power2.out' }).to(s, { y: '+=44', scale: .3, duration: .34, ease: 'power2.in' })
  }
}

/** Throws one jelly and its droplets from a screen point into the auto. */
export function fling(id, x, y, size) {
  const bed = document.querySelector('.hd .ca-bed'); if (!bed) return
  const b = bed.getBoundingClientRect(), tx = b.left + b.width / 2, ty = b.top + b.height * .3
  for (let i = 0; i < 6; i++) {
    const w = i ? size * [.3, .22, .26, .16, .2][i - 1] : size, j = el('jl-fly', document.body, blob(id)), off = i ? gsap.utils.random(-22, 22) : 0
    j.style.width = w + 'px'
    gsap.set(j, { xPercent: -50, yPercent: -50, x, y })
    // up out of the spout, over, then in through the open tailgate from the left
    const path = [{ x, y }, { x: x - 14 + off, y: y - Math.min(110, Math.max(20, (y - ty) * .45)) + off }, { x: tx - 74, y: ty + 12 + off * .4 }, { x: tx, y: ty }]
    gsap.timeline({ delay: i * .035, onComplete: () => { j.remove(); land(bed, id, !i) } })
      .to(j, { motionPath: { path, curviness: 1.1 }, duration: .62, ease: 'power1.in' }, 0)
      .to(j, { rotate: i ? 300 : 200, duration: .62, ease: 'none' }, 0)
      .fromTo(j, { scaleX: .8, scaleY: 1.25 }, { scaleX: 1.15, scaleY: .9, duration: .16, ease: 'sine.inOut' }, 0)
      .to(j, { scale: 15 / size, duration: .46, ease: 'power1.in' }, .16)
  }
}

/**
 * Pre-order: squeeze the pouch, pop its cap, squirt the jelly into the auto, drop the cap back on.
 * Works on a stand-in over the real pouch so nothing is clipped by the card. Returns a cleanup.
 */
export function openPouch(img, id, done) {
  const box = img.parentElement, r = box.getBoundingClientRect(), h = Math.min(r.height, 430), w = h * img.naturalWidth / img.naturalHeight
  const root = el('jl', document.body), pack = el('jl-pack', root), jelly = el('jl-jelly', pack, blob(id)), size = w * .46
  const part = clip => { const i = new Image(); i.src = img.src; i.alt = ''; i.style.clipPath = clip; pack.append(i); return i }
  const body = part(`inset(${CUT}% 0 0 0)`), cap = part(`inset(0 0 ${100 - CUT}% 0)`)
  gsap.set(root, { width: w, height: h })
  gsap.set(pack, { transformOrigin: '50% 90%' })
  gsap.set(cap, { transformOrigin: '50% 6%' })
  gsap.set(jelly, { width: size, left: '50%', top: CUT + 2 + '%', xPercent: -50, yPercent: -100, scaleX: .3, scaleY: 0, transformOrigin: '50% 100%' })
  const follow = () => { const q = box.getBoundingClientRect(); gsap.set(root, { x: q.left + (q.width - w) / 2, y: q.top + (q.height - h) / 2 }) }
  follow(); gsap.ticker.add(follow); img.style.visibility = 'hidden'
  const end = () => { gsap.ticker.remove(follow); tl.kill(); root.remove(); img.style.visibility = ''; done() }
  const tl = gsap.timeline({ onComplete: () => { end(); jiggle(img) } })
  // squeeze
  tl.to(pack, { scaleX: 1.16, scaleY: .8, duration: .17, ease: 'power2.out' })
    // cap off
    .to(pack, { scaleX: .92, scaleY: 1.1, duration: .13, ease: 'power3.out' }, .17)
    .to(cap, { y: -h * .52, duration: .42, ease: 'power2.out' }, .17)
    .to(cap, { x: -w * .42, duration: .42, ease: 'none' }, .17)
    .to(cap, { rotate: -540, duration: .84, ease: 'none' }, .17)
    // jelly out
    .to(jelly, { scaleX: .55, scaleY: 1.35, duration: .16, ease: 'power2.out' }, .2)
    .to(jelly, { scaleX: 1.05, scaleY: 1, y: -h * .05, duration: .12, ease: 'sine.inOut' }, .36)
    .to(pack, { scaleX: 1.1, scaleY: .88, duration: .12 }, .36)
    .call(() => { const q = jelly.getBoundingClientRect(); jelly.remove(); fling(id, q.left + q.width / 2, q.top + q.height / 2, size) }, null, .48)
    // kick back, a bit emptier
    .to(pack, { scaleX: .9, scaleY: 1.04, rotate: -7, duration: .1, ease: 'power3.out' }, .48)
    .to(pack, { scaleX: 1, scaleY: 1, rotate: 0, duration: .5, ease: 'elastic.out(1,.4)' }, .58)
    // cap back on
    .to(cap, { x: 0, duration: .42, ease: 'none' }, .59)
    .to(cap, { y: 0, duration: .42, ease: 'power2.in' }, .59)
    .set(cap, { rotate: 0 }, 1.01)
    .to(pack, { scaleX: 1.07, scaleY: .92, duration: .07 }, 1.01)
  return { end, again: () => { const q = body.getBoundingClientRect(); fling(id, q.left + q.width / 2, q.top + q.height * CUT / 100, size * .8) } }
}
