import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { calm } from '../lib.js'

// A pouch you can squeeze: the photo is mapped on a soft spring mesh, so it bulges, stretches and sloshes.
const NX = 11, NY = 15, N = NX * NY, PAD = .22
const VS = 'attribute vec2 p,u;attribute float s;varying vec2 v;varying float h;void main(){v=u;h=s;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}'
const FS = 'precision mediump float;varying vec2 v;varying float h;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(c.rgb*(1.+h)+c.a*max(h,0.)*.35,c.a);}'

const JellyPouch = forwardRef(function JellyPouch({ src, alt, still }, api) {
  const cv = useRef(), sim = useRef(null), [ok, setOk] = useState(!calm && !still)
  useImperativeHandle(api, () => ({ kick: (x = 0, y = -.05) => sim.current?.kick(x, y), el: () => cv.current }), [])
  useEffect(() => {
    if (!ok) return
    const c = cv.current, gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true }); if (!gl) return setOk(false)
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr)
    const at = (n, size, off) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 20, off) }
    const idx = []; for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) { const a = y * NX + x; idx.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX) }
    const vb = gl.createBuffer(), ib = gl.createBuffer(), V = new Float32Array(N * 5)
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
    at('p', 2, 0); at('u', 2, 8); at('s', 1, 16); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), img = new Image()
    let raf = 0, ready = false, grab = null, seen = true, dead = false
    const S = 1 / (1 + PAD * 2), hx = i => (i % NX) / (NX - 1), hy = i => Math.floor(i / NX) / (NY - 1)
    function step() {
      for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) {
        const x = i % NX, y = (i / NX) | 0; let ax = 0, ay = 0, n = 0
        if (x) { ax += ox[i - 1]; ay += oy[i - 1]; n++ } if (x < NX - 1) { ax += ox[i + 1]; ay += oy[i + 1]; n++ } if (y) { ax += ox[i - NX]; ay += oy[i - NX]; n++ } if (y < NY - 1) { ax += ox[i + NX]; ay += oy[i + NX]; n++ }
        let fx = (ax / n - ox[i]) * .34 - ox[i] * .022, fy = (ay / n - oy[i]) * .34 - oy[i] * .022
        if (grab) {
          const dx = hx(i) - grab.x, dy = (hy(i) - grab.y) * 1.6, d2 = dx * dx + dy * dy, w = Math.exp(-d2 / .035), r = Math.sqrt(d2) + .02, b = .075 * grab.p * Math.exp(-d2 / .09)
          fx += (grab.dx - ox[i]) * w * .34 + dx / r * b * .09; fy += (grab.dy - oy[i]) * w * .34 + dy / r * b * .09
        }
        vx[i] = (vx[i] + fx) * .955; vy[i] = (vy[i] + fy) * .955
      }
      let e = 0; for (let i = 0; i < N; i++) { ox[i] += vx[i]; oy[i] += vy[i]; e += Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(ox[i]) * .1 } return e
    }
    function draw() {
      for (let i = 0; i < N; i++) { const l = i % NX ? i - 1 : i, r = (i + 1) % NX ? i + 1 : i, x = hx(i), y = hy(i); V.set([(x + ox[i] + PAD) * S, (y + oy[i] + PAD) * S, x, y, Math.max(-.22, Math.min(.3, (ox[r] - ox[l]) * 1.3))], i * 5) }
      gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
    }
    const loop = () => { raf = 0; if (!ready || dead) return; const e = step(); draw(); if (seen && (grab || e > .004)) raf = requestAnimationFrame(loop) }
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop) }
    const size = () => { const r = Math.min(2, devicePixelRatio); c.width = c.clientWidth * r; c.height = c.clientHeight * r; wake() }
    img.onload = () => { if (dead) return
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      ready = true; size() }
    img.src = src
    // the cap end moves more than the base, so it sways like a full pouch
    const kick = (x, y) => { for (let i = 0; i < N; i++) { const q = 1 - hy(i) * .75, m = Math.sin(hy(i) * 5 + hx(i) * 2); vx[i] += x * q * .5 + m * Math.abs(y) * .16; vy[i] += y * q * .35 } wake() }
    sim.current = { kick }
    const pos = e => { const b = c.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) / S - PAD, ((e.clientY - b.top) / b.height) / S - PAD] }
    const down = e => { const [x, y] = pos(e); grab = { x, y, dx: 0, dy: 0, p: 1, sx: x, sy: y, moved: 0 }; if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId); wake() }
    const move = e => { if (!grab) return; const [x, y] = pos(e), k = v => Math.tanh(v * 1.8) / 2.2; grab.dx = k(x - grab.sx); grab.dy = k(y - grab.sy); grab.moved = Math.max(grab.moved, Math.hypot(x - grab.sx, y - grab.sy)) }
    const up = () => { if (grab) { c.dataset.dragged = grab.moved > .05 ? '1' : ''; grab = null; wake() } }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    let ly = scrollY, lt = 0; const sc = () => { const d = scrollY - ly; ly = scrollY; if (seen && Math.abs(d) > 3 && performance.now() - lt > 60) { lt = performance.now(); kick(0, Math.max(-.02, Math.min(.02, -d * .0005))) } }
    let lg = null; const tilt = e => { if (!seen || e.gamma == null) return; if (lg != null && Math.abs(e.gamma - lg) > 1.5) kick(Math.max(-.02, Math.min(.02, (e.gamma - lg) * .003)), 0); lg = e.gamma }
    addEventListener('scroll', sc, { passive: true }); addEventListener('deviceorientation', tilt)
    const ro = new ResizeObserver(size); ro.observe(c); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }); io.observe(c)
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('scroll', sc); removeEventListener('deviceorientation', tilt); gl.getExtension('WEBGL_lose_context')?.loseContext(); sim.current = null }
  }, [ok, src])
  // a remount needs a new canvas once its context is gone
  return ok ? <canvas key={src} className="jpouch" ref={cv} role="img" aria-label={alt} /> : <img ref={cv} src={src} alt={alt} />
})
export default JellyPouch
