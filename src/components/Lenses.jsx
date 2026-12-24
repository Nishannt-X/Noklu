import { CITIES, CITY_NAME, DETOURS, HONKS, ORDERS_BY, num } from '../data/content.js'
import { PT } from '../data/map.js'
import { useStore } from '../store.jsx'
import { emit } from '../lib.js'

const sort = o => Object.entries(o).sort((a, b) => b[1] - a[1])
export const honkTotals = s => { const o = { ...HONKS }; if (s.home) o[s.home] = (o[s.home] || 0) + s.honks; return sort(o) }
export const orderTotals = s => sort(Object.fromEntries(Object.entries(ORDERS_BY).map(([k, v]) => [k, Math.round(v * s.orders)])))
const detours = s => sort(Object.fromEntries(Object.entries(DETOURS).map(([k, v]) => [k, v + (s.detour === k ? 1 : 0)])))

const LEFT = { mumbai: 'lft', ahmedabad: 'lft', goa: 'lft', pune: 'pn' }
/** What each lens pins on the map. */
export function pinsFor(s) {
  if (s.lens === 'honks') { const T = honkTotals(s), m = T[0][1]; return T.map(([id, n], i) => ({ id, pt: PT[id], el: <div className={'heat' + (id === s.home ? ' me' : '')} style={{ '--z': (16 + 40 * Math.sqrt(n / m)).toFixed(0) + 'px' }}><i />{(i < 5 || id === s.home) && <span className={LEFT[id]}>{CITY_NAME[id]}</span>}</div> })).reverse() }
  if (s.lens === 'cities') { const T = orderTotals(s), m = T[0][1] || 1; return [...T.map(([id, n], i) => ({ id, pt: PT[id], el: <div className={'tower' + (i ? '' : ' top')} style={{ '--z': (8 + 74 * n / m).toFixed(0) + 'px' }}><i />{i < 5 && <span className={LEFT[id]}>{CITY_NAME[id]}</span>}</div> })).reverse(), ...Object.keys(DETOURS).map(id => ({ id: 'd-' + id, pt: PT[id], el: <div className={'det' + (s.detour === id ? ' on' : '')}>?</div> }))] }
  return []
}

export function HonkCard() {
  const { s, d } = useStore(), T = honkTotals(s), [a, b] = T
  return <div className="lcard"><h3>{CITY_NAME[a[0]]} is louder than {CITY_NAME[b[0]]}</h3>
    <ol className="bars">{T.slice(0, 3).map(([id, n]) => <li key={id} className={id === s.home ? 'me' : ''}><span>{CITY_NAME[id]}</span><i style={{ '--v': n / a[1] }} /><b>{num(n)}</b></li>)}</ol>
    <div className="from"><label>I’m honking from <select value={s.home} onChange={e => { d({ type: 'set', v: { home: e.target.value, honks: s.home === e.target.value ? s.honks : 0 } }); emit('home') }}><option value="">pick a city</option>{Object.keys(HONKS).sort().map(k => <option key={k} value={k}>{CITY_NAME[k]}</option>)}</select></label><span>{s.home ? `${s.honks} from you` : ''}</span></div>
    <p className="tip">{s.home ? 'Now hold the horn below. Longer is louder.' : 'Sample honks for now. Yours are real.'}</p></div>
}
export function CityCard() {
  const { s, d } = useStore(), T = orderTotals(s), m = T[0][1] || 1, D = detours(s)
  return <div className="lcard"><h3>Top city gets an extra stop</h3>
    <ol className="bars">{T.slice(0, 3).map(([id, n]) => <li key={id}><span>{CITY_NAME[id]}</span><i style={{ '--v': n / m }} /><b>{num(n)}</b></li>)}</ol>
    <div className="votes" role="group" aria-label="Vote for one detour after Goa"><p>One detour after Goa. You pick.</p>{D.map(([id, n]) => <button key={id} aria-pressed={s.detour === id} onClick={() => d({ type: 'set', v: { detour: s.detour === id ? null : id } })}>{CITY_NAME[id]}<b>{num(n)}</b></button>)}</div>
    <p className="tip">Sample numbers.</p></div>
}
/** Tap a visited city: the crew's postcard from that day. */
export function Postcard({ i }) {
  const { s, d } = useStore(), c = CITIES[i], st = s.stamps[c.id]
  return <div className={'post k' + i % 5}><div className="po-pic" aria-hidden="true"><b>{c.local}</b><img src="/img/front-st-sm.webp" alt="" /></div>
    <div className="po-txt"><small>Postcard, {c.date}</small><h3>{c.name}</h3><p>{c.note}</p>
      {st ? <Stamp c={c} met={st === 'met'} /> : <button className="po-btn" onClick={() => d({ type: 'stamp', id: c.id })}>Stamp my passport</button>}</div></div>
}
export const Stamp = ({ c, met }) => <span className={'pstamp' + (met ? ' met' : '')} role="img" aria-label={met ? `Met Gulaabo in ${c.name}` : `${c.name} stamped`}><b>{c.local}</b><i>{met ? 'Met Gulaabo' : c.date}</i></span>
