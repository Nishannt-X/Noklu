import { useId, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DARE_MAX } from '../data/content.js'
import { calm } from '../lib.js'
import { Lock } from './Art.jsx'

const INK = '#2A0714'
// Where everyone is in each state. Crew: [x, y, tilt]. jaw, cheeks, chain, sleep: 0 to 1. look: pupils.
const POSE = {
  locked: { orange: [134, 200, 0], blue: [226, 200, 0], pink: [212, 130, 0], jaw: 0, cheeks: 0, chain: 1, sleep: 1, look: [0, 0], grip: 0 },
  verify: { orange: [92, 196, -8], blue: [226, 200, 0], pink: [240, 62, 10], jaw: 0, cheeks: 0, chain: 1, sleep: .45, look: [0, 8], grip: 0 },
  write: { orange: [62, 186, -13], blue: [299, 182, 13], pink: [242, 22, 15], jaw: .8, cheeks: 0, chain: 0, sleep: 0, look: [-7, 9], grip: 1 },
  sent: { orange: [80, 196, -9], blue: [281, 194, 9], pink: [240, 48, 12], jaw: 0, cheeks: 1, chain: 0, sleep: .28, look: [8, -5], grip: 0 },
  picked: { orange: [54, 132, -15], blue: [306, 132, 15], pink: [230, 12, 10], jaw: 1, cheeks: 0, chain: 0, sleep: 0, look: [0, -8], grip: 0 },
}
export const Buddy = ({ id, hand }) => (
  <g className={'bd bd-' + id}><g className="bd-in">
    <g className="bd-arms" fill="none" strokeLinecap="round"><path d="M-40-8Q-62-18-58-46M40-8Q62-18 58-46" stroke={INK} strokeWidth="13" /><path d="M-40-8Q-62-18-58-46M40-8Q62-18 58-46" stroke={hand} strokeWidth="6" />
      <g fill={hand} stroke={INK} strokeWidth="4"><circle cx="-58" cy="-51" r="10" /><circle cx="58" cy="-51" r="10" /></g></g>
    <image href={`/img/${id}.webp`} x="-46" y="-74" width="92" height="148" />
    {id === 'pink' && <g transform="translate(0 -69)" stroke={INK} strokeWidth="4" strokeLinejoin="round"><path d="M-27 0C-31-17-23-30 0-31 23-30 31-17 27 0Z" fill="#FFC21A" /><path d="M-28-5H28V3H-28Z" fill="#D3122F" /><circle cy="-15" r="5" fill="#FFF3DC" strokeWidth="3" /></g>}
    {[-17, 17].map(x => <g key={x} transform={`translate(${x} ${id === 'pink' ? -54 : -58})`}><circle r="13" fill="#fff" stroke={INK} strokeWidth="4" /><circle className="bd-pupil" r="5.500" fill={INK} /></g>)}
    <g className="bd-sweat" fill="#9BE4FF" stroke={INK} strokeWidth="3"><path d="M-37-88q-9 12 0 15 9-3 0-15M38-98q-9 12 0 15 9-3 0-15" /></g>
  </g></g>)
const Grip = ({ x, y, fill, flip }) => <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill={fill} stroke={INK} strokeWidth="4" strokeLinejoin="round"><path d="M-7-15C2-19 18-18 18-12 18-8 16-6 13-6 20-6 21 2 14 3 19 4 19 11 12 12 14 17 8 20-7 17Z" /></g>
const Flower = ({ x, y }) => <g transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} rx="7" ry="12" cy="-11" transform={`rotate(${a})`} fill="#FFC21A" stroke={INK} strokeWidth="2.500" />)}<circle r="5.500" fill="#D3122F" stroke={INK} strokeWidth="2" /></g>

/** The dare box: asleep in chains, wakes up, eats your dare. The crew hides behind it. */
export default function Postbox({ state, typed = 0, still }) {
  const ref = useRef(), id = useId().replace(/\W/g, ''), was = useRef(null), busy = useRef(null), peek = useRef(null), crew = useRef({ orange: {}, blue: {}, pink: {} })
  const q = s => ref.current.querySelectorAll(s)

  const pose = (p, t, tl = gsap.timeline()) => {
    const d = t ? { duration: t, ease: 'back.out(1.6)' } : { duration: 0 }
    const soft = t ? { duration: t * .6, ease: 'power2.out' } : { duration: 0 }
    for (const [i, b] of ['orange', 'blue', 'pink'].entries()) {
      const at = crew.current[b], el = q('.bd-' + b)[0], [x, y, r] = p[b], put = () => el.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${at.r})`)
      if (t) tl.to(at, { x, y, r, ...d, onUpdate: put }, i * .07)
      else { gsap.killTweensOf(at); Object.assign(at, { x, y, r }); put() }
    }
    // null leaves the chain alone while it is mid-fall
    if (p.chain !== null) { const hang = () => { gsap.set(q('.pb-chain'), { clearProps: 'all' }); gsap.set(q('.pb-chain'), { autoAlpha: p.chain }) }; t ? tl.call(hang, null, 0) : hang() }
    return tl.to(q('.pb-jaw'), { scaleY: p.jaw, svgOrigin: '180 184', autoAlpha: p.jaw ? 1 : 0, ...d }, 0)
      .to(q('.pb-cheek'), { scale: p.cheeks, transformOrigin: i => (i ? '0% 50%' : '100% 50%'), ...d }, 0)
      .to(q('.pb-lid'), { y: -50 * (1 - p.sleep), ...soft }, 0)
      .to(q('.pb-shut'), { autoAlpha: p.sleep === 1 ? 1 : 0, duration: 0 }, 0)
      .to(q('.pb-zzz'), { autoAlpha: p.sleep === 1 ? 1 : 0, duration: 0 }, 0)
      .to(q('.pb-look'), { x: p.look[0], y: p.look[1], ...soft }, 0)
      .to(q('.pb-grip'), { autoAlpha: p.grip, duration: t ? .15 : 0 }, t * .6)
      .to(q('.bd-arms,.bd-sweat'), { autoAlpha: p === POSE.picked ? 1 : 0, duration: 0 }, 0)
      .to(q('.bd-pupil'), { attr: { r: p === POSE.picked ? 3 : 5.500 }, y: p === POSE.write ? 4 : 0, duration: 0 }, 0)
  }

  useGSAP(() => {
    const p = POSE[state], from = was.current; was.current = state
    busy.current?.kill(); peek.current?.kill(); gsap.set(q('.pb-box,.pb-top,.pb-mail'), { clearProps: 'all' })
    ref.current.classList.toggle('panic', state === 'picked')
    if (calm || still || !from || from === state) { pose(p, 0); return }
    const box = q('.pb-box'), top = q('.pb-top'), tl = busy.current = gsap.timeline()
    const squash = (at, k = .08) => tl.to(box, { scaleY: 1 - k, scaleX: 1 + k * .7, svgOrigin: '180 290', duration: .09, ease: 'power2.out' }, at).to(box, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1.1,.35)' }, at + .09)
    if (state === 'write' && POSE[from].chain) {
      // the lock gives up, then the box wakes
      tl.to(q('.pb-chain'), { rotation: 7, svgOrigin: '180 200', duration: .05, repeat: 5, yoyo: true }, 0)
        .to(q('.pb-chain'), { y: 190, rotation: 24, duration: .42, ease: 'power2.in' }, .3).set(q('.pb-chain'), { autoAlpha: 0 }, .72)
      const wake = gsap.timeline(); pose({ ...p, chain: null }, .6, wake); tl.add(wake, .45); squash(.5, .14)
    } else if (state === 'sent') {
      const mail = q('.pb-mail')
      pose({ ...POSE.write, jaw: 1.15, look: [0, 10] }, .25, tl)
      tl.set(mail, { autoAlpha: 1 }, 0)
        .fromTo(mail, { x: 180, y: 330, rotation: -24, scale: 1.15 }, { y: 96, rotation: 8, duration: .5, ease: 'power2.out' }, 0)
        .to(mail, { y: 214, rotation: 0, scaleX: .62, scaleY: .3, duration: .26, ease: 'power2.in' }, .5).set(mail, { autoAlpha: 0 }, .76)
      // chomp, chew, chew, gulp
      const shut = gsap.timeline(); pose(p, .3, shut); tl.add(shut, .76); squash(.78, .16)
      for (const t of [1.25, 1.5, 1.75]) tl.to(q('.pb-cheek'), { scale: .72, duration: .1, repeat: 1, yoyo: true }, t).to(box, { scaleY: .965, svgOrigin: '180 290', duration: .1, repeat: 1, yoyo: true }, t)
      // and a small burp
      tl.to(top, { y: -30, rotation: -11, svgOrigin: '80 104', duration: .16, ease: 'power3.out' }, 2.1).to(top, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out' }, 2.28)
        .fromTo(q('.pb-puff circle'), { scale: 0, autoAlpha: 1, x: 0, y: 0, transformOrigin: '50% 50%' }, { scale: 1.3, x: i => [26, 44, 14][i], y: i => [-26, -10, -44][i], autoAlpha: 0, duration: .8, stagger: .06, ease: 'power2.out' }, 2.14)
    } else {
      pose(p, .55, tl); squash(0, .1)
      if (state === 'picked') tl.from(q('.bd-in'), { y: 90, duration: .5, stagger: .07, ease: 'back.out(2.2)' }, 0).to(top, { y: -22, rotation: 5, svgOrigin: '280 104', duration: .14 }, 0).to(top, { y: 0, rotation: 0, duration: .6, ease: 'bounce.out' }, .16)
    }
  }, { scope: ref, dependencies: [state, still] })

  // eyes follow the pen: about 24 letters to a line
  useGSAP(() => {
    if (state !== 'write' || still || calm || !typed) return
    gsap.to(q('.pb-look'), { x: (typed % 24) / 24 * 16 - 8, y: 6 + Math.min(4, typed / DARE_MAX * 5), duration: .18, overwrite: 'auto' })
  }, { dependencies: [typed, state] })

  const poke = () => {
    if (calm || busy.current?.isActive()) return
    const tl = busy.current = gsap.timeline(), p = POSE[state]
    tl.to(q('.pb-box'), { rotation: 3.500, svgOrigin: '180 290', duration: .05, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0).set(q('.pb-box'), { rotation: 0 })
    if (p.chain) {
      // one eye open, and the crew checks what that was
      tl.to(q('.pb-chain'), { rotation: -6, svgOrigin: '180 200', duration: .07, repeat: 5, yoyo: true }, 0)
      const go = (to, t) => { peek.current = pose(to, t) }
      tl.call(go, [{ ...POSE.verify, chain: null }, .3], .1).call(go, [p, .4], 1.5)
    } else tl.fromTo(q('.pb-jaw'), { autoAlpha: 1, scaleY: p.jaw, svgOrigin: '180 184' }, { scaleY: p.jaw ? .1 : 1, duration: .1, repeat: 3, yoyo: true }, 0).set(q('.pb-jaw'), { autoAlpha: p.jaw ? 1 : 0 })
  }

  return (
    <button type="button" className={'pbox s-' + state} ref={ref} onClick={poke} aria-label="The dare box. Tap to poke it.">
      <svg viewBox="0 -76 360 356" aria-hidden="true">
        <defs>
          <clipPath id={id + 'l'}><circle cx="144" cy="138" r="21" /></clipPath><clipPath id={id + 'r'}><circle cx="216" cy="138" r="21" /></clipPath>
          <clipPath id={id + 'j'}><path d="M116 184H244C244 226 214 242 180 242S116 226 116 184Z" /></clipPath>
        </defs>
        <g className="crew"><Buddy id="pink" hand="#FF76B1" /><Buddy id="orange" hand="#FF8A00" /><Buddy id="blue" hand="#7FA8FF" /></g>
        <g className="pb-box"><g className="pb-breath">
          <path d="M86 84H274V130H86Z" fill="#5B1140" stroke={INK} strokeWidth="6" />
          <path d="M82 104H278V330H82Z" fill="#FF4F9A" stroke={INK} strokeWidth="6" /><path d="M85 104H112V330H85Z" fill="#FF9CC6" /><path d="M252 104H275V330H252Z" fill="#D92E78" />
          <g className="pb-cheek"><path d="M89 172H80A25 25 0 0 0 80 222H89Z" fill="#FF9CC6" /><path d="M80 172A25 25 0 0 0 80 222" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>
          <g className="pb-cheek"><path d="M271 172H280A25 25 0 0 1 280 222H271Z" fill="#D92E78" /><path d="M280 172A25 25 0 0 1 280 222" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>
          <Flower x="117" y="248" /><Flower x="243" y="248" />
          {[['l', 144], ['r', 216]].map(([k, x]) => <g key={k} className="pb-eye">
            <circle cx={x} cy="138" r="23" fill="#fff" />
            <g clipPath={`url(#${id + k})`}><g className="pb-look"><circle cx={x} cy="138" r="11" fill={INK} /><circle cx={x + 4} cy="133" r="3.800" fill="#fff" /></g>
              <g className="pb-lid"><path d={`M${x - 26} 108h52v52h-52z`} fill="#D92E78" /><path d={`M${x - 26} 160h52`} stroke={INK} strokeWidth="6" /></g></g>
            <circle cx={x} cy="138" r="23" fill="none" stroke={INK} strokeWidth="6" />
            <path className="pb-shut" d={`M${x - 14} 140q14 11 28 0`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>)}
          <rect x="110" y="172" width="140" height="19" rx="9" fill={INK} stroke="#FFC21A" strokeWidth="5" />
          <g className="pb-jaw"><path d="M116 182C116 226 146 244 180 244S244 226 244 182Z" fill={INK} /><path d="M115 184C115 228 146 244 180 244S245 228 245 184" fill="none" stroke="#FFC21A" strokeWidth="5" />
            <g clipPath={`url(#${id}j)`}><ellipse cx="180" cy="238" rx="36" ry="17" fill="#FF4F6E" /><path d="M138 184h24v17q-12 6-24 0zM198 184h24v17q-12 6-24 0z" fill="#FFF3DC" /></g></g>
          <g className="pb-top">
            <path d="M66 92C66 38 116 14 180 14S294 38 294 92Z" fill="#D3122F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d="M84 72C90 50 106 37 126 31" stroke="#FF7D8E" strokeWidth="8" strokeLinecap="round" fill="none" />
            <text x="182" y="76" textAnchor="middle" fontFamily="Modak" fontSize="50" fill="#FFF3DC" stroke={INK} strokeWidth="8" strokeLinejoin="round" paintOrder="stroke">हिम्मत</text>
            <path d="M60 88H300V106H60Z" fill="#FFC21A" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          </g>
          <g className="pb-chain"><path d="M84 190Q132 230 180 218 228 230 276 190" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" /><path d="M84 190Q132 230 180 218 228 230 276 190" fill="none" stroke="#FFF3DC" strokeWidth="7" strokeLinecap="round" strokeDasharray="8 13" />
            <svg x="150" y="196" width="60" height="70" viewBox="0 0 60 70"><Lock /></svg></g>
          <g className="pb-puff" fill="#FFF3DC" stroke={INK} strokeWidth="3"><circle cx="270" cy="84" r="13" /><circle cx="270" cy="84" r="9" /><circle cx="270" cy="84" r="8" /></g>
          <g className="pb-grip"><Grip x="82" y="212" fill="#FF8A00" /><Grip x="278" y="208" fill="#7FA8FF" flip /></g>
        </g></g>
        <g className="pb-zzz" fontFamily="Modak" fill="#FFF3DC" stroke={INK} strokeWidth="6" paintOrder="stroke" strokeLinejoin="round"><text x="292" y="30" fontSize="26">z</text><text x="308" y="4" fontSize="34">z</text><text x="326" y="-26" fontSize="44">Z</text></g>
        <g className="pb-mail" stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d="M-56-36H56V36H-56Z" fill="#FFFBF1" /><path d="M-56-36 0 8 56-36" fill="none" /><circle cy="8" r="11" fill="#D3122F" /></g>
      </svg>
    </button>)
}
