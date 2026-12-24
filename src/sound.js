let ac, master
const ctx = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createDynamicsCompressor(); master.connect(ac.destination) } ac.resume(); return ac }

function reeds(t, detune = 1) {
  const g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 2100; l.connect(g).connect(master)
  const os = [392, 494].map(f => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .96, t); o.frequency.linearRampToValueAtTime(f * detune, t + .05); o.connect(l); o.start(t); return o })
  return { g, os }
}
/** The classic auto horn: peep-peeeep. */
export function honk() {
  try { ctx(); const n = ac.currentTime + .02
    for (const [s, d] of [[0, .13], [.19, .34]]) { const { g, os } = reeds(n + s); g.gain.setValueAtTime(0, n + s); g.gain.linearRampToValueAtTime(.09, n + s + .015); g.gain.setValueAtTime(.09, n + s + d - .03); g.gain.linearRampToValueAtTime(0, n + s + d); os.forEach(o => o.stop(n + s + d)) }
  } catch {}
}
/** Hold to honk. Returns a function that lets go. */
export function holdHorn() {
  try { ctx(); const t = ac.currentTime, { g, os } = reeds(t)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .02)
    os.forEach(o => o.frequency.linearRampToValueAtTime(o.frequency.value * 1.09, t + 3))
    return () => { const e = ac.currentTime; g.gain.cancelScheduledValues(e); g.gain.setTargetAtTime(0, e, .03); os.forEach(o => o.stop(e + .25)) }
  } catch { return () => {} }
}

// City beats. D low dhol, T high slap, c shaker, digits pluck a note from the scale. 16 steps a bar.
const B = {
  bhangra: [104, 'D..TD.T.D..TD.T.', 'c.c.c.c.c.c.c.c.', '0..2..4.5..4..2.', [0, 2, 4, 7, 9, 12]],
  pahadi: [84, 'D...T...D.D.T...', '..c...c...c...c.', '4...2.0...2.4...', [0, 2, 4, 7, 9, 12]],
  desert: [96, 'D.T.D.TTD.T.D.T.', 'c..cc..cc..cc..c', '0.1.3...3.1.0...', [0, 1, 4, 5, 7, 8]],
  garba: [118, 'D..T.TD..T.TD.T.', 'c.c.c.c.c.c.c.c.', '0.2.4.2.0.2.5.4.', [0, 2, 4, 5, 7, 9]],
  tasha: [128, 'D.TTD.TTD.TTDTTT', 'cccccccccccccccc', '....4.......5...', [0, 2, 3, 5, 7, 10]],
  goa: [102, 'D...T..DD...T...', '..c...c...c...cc', '0..4..2.0..4..5.', [0, 4, 7, 9, 12, 16]],
  mridangam: [108, 'D.TDT.TD.TD.T.TT', 'c...c...c...c...', '0.1.2.3.5.3.2.1.', [0, 1, 4, 5, 7, 11]],
}
const FOR = { jammu: 'pahadi', dharamshala: 'pahadi', amritsar: 'bhangra', delhi: 'bhangra', jaipur: 'desert', kota: 'desert', ahmedabad: 'garba', vadodara: 'garba', mumbai: 'tasha', pune: 'tasha', goa: 'goa' }
let timer, step = 0, next = 0, city = 'mumbai'
function hit(k, t, scale) {
  const g = ac.createGain(); g.connect(master)
  if (k === 'c' || k === 'T') {
    const n = ac.createBufferSource(), b = ac.createBuffer(1, 2400, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 2400; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 2400) ** 3
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = k === 'c' ? 7000 : 1500; n.buffer = b; g.gain.value = k === 'c' ? .07 : .4; n.connect(f).connect(g); n.start(t); return
  }
  const o = ac.createOscillator(); o.connect(g)
  if (k === 'D') { o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(58, t + .13); g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.start(t); o.stop(t + .3) }
  else { o.type = 'triangle'; o.frequency.value = 294 * 2 ** (scale[+k] / 12); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.start(t); o.stop(t + .45) }
}
export const setBeatCity = id => { city = id }
export function beat(on) {
  clearInterval(timer); timer = null; if (!on) return
  try { ctx(); step = 0; next = ac.currentTime + .08
    timer = setInterval(() => { const [bpm, ...tr] = B[FOR[city] || 'mridangam'], sc = tr.pop()
      while (next < ac.currentTime + .12) { tr.forEach(p => { const k = p[step % 16]; if (k !== '.') hit(k, next, sc) }); step++; next += 15 / bpm } }, 40)
  } catch {}
}
