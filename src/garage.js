// Paints a custom Gulaabo on canvas. One painter for the live preview, the shared poster and the footer.
const imgs = {}
export const load = src => imgs[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
export const EXTRAS = [['mala', 'Mala'], ['nimbu', 'Nimbu mirchi'], ['horns', 'Loudspeakers'], ['lights', 'Disco lights'], ['luggage', 'Jelly luggage'], ['kite', 'Stuck kite']]
export const GROUNDS = [['#FF4F9A', '#FF76B1'], ['#2A35E8', '#4650F2'], ['#FFC21A', '#FFD75F'], ['#17A6BE', '#38BBD0'], ['#D9F22E', '#E7FA6B'], ['#D3122F', '#E32B47']]
const INK = '#2A0714', CREAM = '#FFF3DC'
const font = px => `${px}px Modak, 'Baloo 2', sans-serif`
function chunky(c, t, x, y, px, fill, lw = px * .16, drop = px * .07) {
  c.font = font(px); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  c.lineWidth = lw; c.strokeStyle = INK; if (drop) { c.strokeText(t, x, y + drop) } c.strokeText(t, x, y); c.fillStyle = fill; c.fillText(t, x, y)
}
const fit = (c, t, w, max) => { c.font = font(100); return Math.min(max, w / Math.max(1, c.measureText(t).width) * 100) }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
const inked = (c, fill, lw = 7) => { c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke() }
function flower(c, x, y, r, col = '#FFC21A', eye = '#D3122F') { for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + Math.cos(i * 1.047) * r * .62, y + Math.sin(i * 1.047) * r * .62, r * .5, r * .36, i * 1.047, 0, 7); inked(c, col, 4) } c.beginPath(); c.arc(x, y, r * .3, 0, 7); inked(c, eye, 3) }

/** Draws in Gulaabo's own space: the back photo is 995 x 1155, origin at its top left. */
export function drawAuto(c, { name, extras = {}, rear, pouches }) {
  const E = extras
  if (E.kite) { c.save(); c.translate(820, -120); c.rotate(.3); c.beginPath(); c.moveTo(0, -105); c.lineTo(82, 0); c.lineTo(0, 105); c.lineTo(-82, 0); c.closePath(); inked(c, '#17A6BE', 8); c.beginPath(); c.moveTo(0, -105); c.lineTo(82, 0); c.lineTo(0, 0); c.closePath(); inked(c, '#D9F22E', 6); c.beginPath(); c.moveTo(0, 105); c.lineTo(-24, 146); c.lineTo(24, 146); c.closePath(); inked(c, '#D3122F', 6); c.restore(); c.beginPath(); c.moveTo(805, -20); c.quadraticCurveTo(730, 20, 770, 70); c.lineWidth = 5; c.strokeStyle = CREAM; c.stroke() }
  if (E.luggage) { [[pouches[0], 300, -.34], [pouches[2], 660, .3], [pouches[1], 480, .04]].forEach(([p, x, r]) => { c.save(); c.translate(x, 60); c.rotate(r); c.drawImage(p, -92, -250, 184, 294); c.restore() }) }
  if (E.horns) [[-1, 235], [1, 760]].forEach(([d, x]) => { c.save(); c.translate(x, 42); c.scale(d, 1); c.beginPath(); c.moveTo(-14, -34); c.lineTo(66, -98); c.lineTo(66, 50); c.lineTo(-14, -6); c.closePath(); inked(c, '#FFC21A', 8); c.beginPath(); c.ellipse(68, -24, 22, 76, 0, 0, 7); inked(c, '#D3122F', 8); c.beginPath(); c.ellipse(70, -24, 8, 26, 0, 0, 7); inked(c, CREAM, 5); rr(c, -46, -42, 36, 44, 9); inked(c, CREAM, 7); c.restore() })
  // wheels, then the real photo
  c.fillStyle = '#160309'; [130, 720].forEach(x => { rr(c, x, 1080, 145, 118, 18); c.fill() })
  c.drawImage(rear, 0, 0)
  if (E.lights) { const cols = ['#D9F22E', '#17A6BE', '#FFC21A', '#FFF3DC', '#FF9CC6']; for (let i = 0; i <= 15; i++) { const t = i / 15, x = 120 + t * 760, y = 578 + Math.sin(t * Math.PI * 5) ** 2 * 16; c.save(); c.shadowColor = cols[i % 5]; c.shadowBlur = 42; c.beginPath(); c.ellipse(x, y, 14, 19, 0, 0, 7); c.fillStyle = cols[i % 5]; c.fill(); c.restore(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke() } }
  if (E.mala) { for (let i = 0; i <= 30; i++) { const t = i / 30, x = 118 + t * 760, y = 150 + Math.sin(t * Math.PI) * 330; c.beginPath(); c.arc(x, y, 25, 0, 7); inked(c, i % 2 ? '#FF8A00' : '#FFC21A', 5) } flower(c, 498, 492, 52, '#D3122F', '#FFC21A') }
  // name board, painted over the grille
  if (name) {
    rr(c, 236, 688, 530, 214, 34); inked(c, '#D3122F', 9); rr(c, 254, 706, 494, 178, 24); inked(c, '#FFC21A', 6)
    for (let i = 0; i < 17; i++) for (const y of [706, 884]) { c.beginPath(); c.arc(276 + i * 28, y, 11, 0, 7); inked(c, '#5B1140', 0.01) }
    flower(c, 244, 700, 40, CREAM); flower(c, 758, 700, 40, CREAM); flower(c, 244, 892, 40, '#17A6BE', '#FFC21A'); flower(c, 758, 892, 40, '#17A6BE', '#FFC21A')
    const px = fit(c, name, 420, 150); chunky(c, name, 501, 800, px, CREAM)
  }
  if (E.nimbu) { c.beginPath(); c.moveTo(852, 985); c.lineTo(852, 1200); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); for (const [y, r] of [[1040, .5], [1062, -.5], [1110, .5], [1132, -.5]]) { c.save(); c.translate(852, y); c.rotate(r); c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(r > 0 ? 62 : -62, -14, r > 0 ? 84 : -84, 24); c.quadraticCurveTo(r > 0 ? 50 : -50, 18, 0, 14); c.closePath(); inked(c, '#1E9E4A', 5); c.restore() } c.beginPath(); c.ellipse(852, 1198, 46, 40, 0, 0, 7); inked(c, '#FFE23A', 7) }
}
export async function assets() {
  const [rear, ...pouches] = await Promise.all(['/img/rear-st.webp', '/img/orange.webp', '/img/blue.webp', '/img/pink.webp'].map(load)); await document.fonts.load("80px Modak", 'Aअ'); return { rear, pouches }
}
/** 1080 x 1920, story size. */
export function drawPoster(cv, a, { name, line, extras, ground = 0 }) {
  const c = cv.getContext('2d'), W = 1080, H = 1920, [g1, g2] = GROUNDS[ground]; if (cv.width !== W) { cv.width = W; cv.height = H }
  c.clearRect(0, 0, W, H); c.fillStyle = g1; c.fillRect(0, 0, W, H); c.fillStyle = g2
  for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(W / 2, 1130); c.arc(W / 2, 1130, 1700, i * Math.PI / 12, (i + 1) * Math.PI / 12); c.fill() }
  c.fillStyle = INK; c.fillRect(0, 1560, W, 360); for (let x = 0; x < W; x += 72) { c.fillStyle = x / 72 % 2 ? CREAM : '#FFC21A'; c.fillRect(x, 1560, 72, 16) }
  const parts = line.replaceAll('{n}', name || 'aap').split('|').map(s => s.trim()), top = ['#FFC21A', '#D9F22E', '#D3122F', '#FFC21A', '#D3122F', '#FFC21A'][ground]
  let y = 190; parts.forEach((t, i) => { const px = fit(c, t, 960, i ? 118 : 138); chunky(c, t, W / 2, y + px * .4, px, i ? CREAM : top); y += px * 1.04 })
  c.save(); const s = .86; c.translate(W / 2 - 995 * s / 2, 640); c.scale(s, s); drawAuto(c, { name, extras, ...a }); c.restore()
  chunky(c, 'noklu Bharat Yatra', W / 2, 1772, 74, '#FFC21A', 0.01, 0); c.font = "700 34px 'Baloo 2', sans-serif"; c.fillStyle = CREAM; c.fillText('Jammu to Kanyakumari. 16 cities, one pink auto.', W / 2, 1838)
}
