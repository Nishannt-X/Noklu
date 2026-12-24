import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { MILESTONES } from './data/content.js'

const q = new URLSearchParams(location.search)
const n = (k, d) => (q.has(k) ? +q.get(k) || 0 : d)
// the fun stuff is remembered on this device; orders and phone numbers never are
const KEEP = ['name', 'line', 'extras', 'ground', 'home', 'honks', 'stamps', 'vote', 'detour']
let saved = {}; try { saved = JSON.parse(localStorage.getItem('nk-play') || '{}') } catch {}
const hour = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date())
export const initial = {
  orders: n('orders', 847), city: Math.min(15, n('city', 8)), hit: null,
  cart: { orange: 0, blue: 0, pink: 0 }, soldOut: {}, flipped: {},
  dare: q.get('dare') || 'locked', dareText: '', order: null, sheet: null,
  lens: q.get('lens') || 'route', tab: q.get('tab') || 'mine', night: q.has('night') ? q.get('night') !== '0' : hour >= 18 || hour < 6, sound: false,
  name: '', line: 0, extras: { mala: true }, ground: 0, home: '', honks: 0, stamps: {}, vote: null, detour: null, ...saved,
}
function reduce(s, a) {
  switch (a.type) {
    case 'set': return { ...s, ...a.v }
    case 'orders': return { ...s, orders: a.n, hit: null }
    case 'hit': return { ...s, orders: a.at, hit: MILESTONES.find(m => m.at === a.at) }
    case 'cart': return { ...s, cart: { ...s.cart, [a.id]: Math.max(0, s.cart[a.id] + a.d) } }
    case 'flip': return { ...s, flipped: { ...s.flipped, [a.id]: a.on ?? !s.flipped[a.id] } }
    case 'soldOut': return { ...s, soldOut: { ...s.soldOut, [a.id]: a.on }, cart: { ...s.cart, [a.id]: 0 } }
    case 'honk': return { ...s, honks: s.honks + 1 }
    case 'stamp': return { ...s, stamps: { ...s.stamps, [a.id]: a.met ? 'met' : s.stamps[a.id] || 'seen' } }
    case 'placed': {
      const orders = s.orders + 1
      return { ...s, orders, hit: MILESTONES.find(m => m.at === orders) || null, order: { no: 'NK-' + String(orders).padStart(5, '0'), phone: a.phone, boxes: a.boxes },
        cart: { orange: 0, blue: 0, pink: 0 }, dare: 'verify', tab: 'mine' }
    }
    default: return s
  }
}
const C = createContext()
export function Store({ children }) {
  const [s, d] = useReducer(reduce, initial)
  useEffect(() => { try { localStorage.setItem('nk-play', JSON.stringify(Object.fromEntries(KEEP.map(k => [k, s[k]])))) } catch {} }, KEEP.map(k => s[k]))
  return <C.Provider value={useMemo(() => ({ s, d }), [s])}>{children}</C.Provider>
}
export const useStore = () => useContext(C)
export const boxes = c => c.orange + c.blue + c.pink
