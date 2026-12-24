import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
gsap.registerPlugin(MotionPathPlugin)

const INK = '#2A0714', SIX = ['orange', 'blue', 'pink', 'orange', 'blue', 'pink']
const el = (cls, parent, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.append(e); return e }
const svg = s => `<svg viewBox="0 0 160 130" aria-hidden="true" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`
const BACK = svg('<path d="M18 50 30 26H130L142 50Z" fill="#F2B56B"/><path d="M16 48H144V74H16Z" fill="#5B1140"/>')
const FRONT = svg(`<path d="M14 52H146V120Q146 126 140 126H20Q14 126 14 120Z" fill="#FF4F9A"/><path d="M14 112H146" stroke="#FFC21A" stroke-width="7" stroke-linecap="butt"/><path d="M14 52H146V120Q146 126 140 126H20Q14 126 14 120Z" fill="none"/>
  <rect x="34" y="62" width="92" height="40" rx="9" fill="#FFF3DC" stroke-width="4"/>
  <path class="bx-l" d="M14 44H80V54H14Z" fill="#FFC21A"/><path class="bx-r" d="M80 44H146V54H80Z" fill="#FFC21A"/>`)

/** The box drops into the open back: rear squashes, nose lifts, then it all settles. */
function land(bed) {
  dispatchEvent(new Event('cart-land'))
  gsap.killTweensOf('.hd .ca-body,.hd .ca-gate')
  gsap.timeline().to('.hd .ca-body', { svgOrigin: '21 56', rotate: -13, duration: .1, ease: 'power2.out' }).to('.hd .ca-body', { rotate: 0, duration: 1, ease: 'elastic.out(1.2,.3)' })
  gsap.fromTo('.hd .ca-gate', { svgOrigin: '4 41', rotate: 38 }, { rotate: 0, duration: 1.1, ease: 'elastic.out(1.4,.25)' })
  const r = bed.getBoundingClientRect()
  for (let i = 0; i < 6; i++) {
    const s = el('bx-dot', document.body); s.style.background = ['#FF8A00', '#8A5BE8', '#FF76B1'][i % 3]
    gsap.set(s, { x: r.left + r.width / 2, y: r.top })
    gsap.to(s, { x: `+=${gsap.utils.random(-38, 28)}`, duration: .5, ease: 'none' })
    gsap.timeline({ onComplete: () => s.remove() }).to(s, { y: '-=14', duration: .16, ease: 'power2.out' }).to(s, { y: '+=44', scale: .3, duration: .34, ease: 'power2.in' })
  }
}

/**
 * Pre-order: two of each pouch hop into one box, the box shuts, and the box goes into the cart.
 * quick: a second tap while one is packing sends a box that is already shut. Returns a cleanup.
 */
export function packBox(card, done, quick) {
  const bed = document.querySelector('.hd .ca-bed'); if (!bed) { done?.(); return { end() {} } }
  const root = el('bx', document.body), box = el('bx-in', root)
  el('bx-lay', box, BACK)
  const ps = SIX.map((id, i) => { const p = new Image(); p.src = `/img/${id}.webp`; p.alt = ''; p.className = 'bx-p'; box.append(p); gsap.set(p, { left: [17, 57, 97][i % 3] + (i > 2 ? 6 : 0), xPercent: 0, y: -190, x: [-46, 0, 46][i % 3], rotate: [-40, 14, 40][i % 3], scale: 1.25, opacity: 0 }); return p })
  const front = el('bx-lay', box, FRONT), tag = el('bx-tag', box, '<b>0</b> of 6'), num = tag.firstChild
  const l = front.querySelector('.bx-l'), r = front.querySelector('.bx-r')
  const follow = () => { const q = card.getBoundingClientRect(), h = innerHeight; gsap.set(root, { x: q.left + q.width / 2 - 80, y: Math.min(h - 260, Math.max(250, q.top + q.height * .4)) }) }
  follow(); gsap.ticker.add(follow)
  const shut = () => { tag.innerHTML = '<b>6</b> pouches' }
  let over = false
  const end = () => { if (over) return; over = true; gsap.ticker.remove(follow); tl.kill(); root.remove(); done?.() }
  const tl = gsap.timeline(), T = quick ? .22 : 1.72
  tl.fromTo(box, { scale: 0, rotate: -14 }, { scale: 1, rotate: 0, duration: .34, ease: 'back.out(2)' }, 0)
  if (quick) { shut(); ps.forEach(p => p.remove()) } else {
    gsap.set(l, { svgOrigin: '14 52', rotate: -140 }); gsap.set(r, { svgOrigin: '146 52', rotate: 140 })
    ps.forEach((p, i) => {
      const t = .22 + i * .1 + (i > 2 ? .14 : 0)
      tl.to(p, { opacity: 1, duration: .06 }, t).to(p, { x: 0, y: 0, rotate: [-7, 0, 7][i % 3], scale: 1, duration: .36, ease: 'power2.in' }, t)
        .to(p, { y: -7, duration: .08, yoyo: true, repeat: 1 }, t + .36)
        .call(() => { num.textContent = i + 1 }, null, t + .36)
        .fromTo(box, { scaleY: .92, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: .1, immediateRender: false }, t + .36)
    })
    tl.to(ps, { y: 46, duration: .16, ease: 'power2.in' }, 1.34)
      .to(l, { rotate: 0, duration: .2, ease: 'power2.in' }, 1.4).to(r, { rotate: 0, duration: .2, ease: 'power2.in' }, 1.45)
      .call(shut, null, 1.6).fromTo(box, { scaleY: .82, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, 1.62)
  }
  tl.call(() => {
    gsap.ticker.remove(follow)
    const b = bed.getBoundingClientRect(), x = +gsap.getProperty(root, 'x'), y = +gsap.getProperty(root, 'y'), tx = b.left + b.width / 2 - 80, ty = b.top - 65
    // up, over, then down into the open back from the left
    gsap.timeline({ onComplete: () => { land(bed); end() } })
      .to(root, { motionPath: { path: [{ x, y }, { x: x - 26, y: y - Math.max(20, (y - ty) * .5) }, { x: tx - 60, y: ty - 6 }, { x: tx, y: ty }], curviness: 1.1 }, duration: .66, ease: 'power1.in' }, 0)
      .to(box, { scale: .15, duration: .66, ease: 'power1.in' }, 0).to(box, { rotate: 360, duration: .66, ease: 'power1.inOut' }, 0)
  }, null, T + .12)
  return { end }
}
