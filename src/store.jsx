import { createContext, useContext, useMemo, useReducer } from 'react'
import { MILESTONES } from './data/content.js'

const q = new URLSearchParams(location.search)
const n = (k, d) => (q.has(k) ? +q.get(k) || 0 : d)
export const initial = {
  orders: n('orders', 847), city: Math.min(15, n('city', 15)), hit: null,
  cart: { orange: 0, blue: 0, pink: 0 }, soldOut: {}, flipped: {},
  dare: q.get('dare') || 'locked', dareText: '', order: null, sheet: null,
}
function reduce(s, a) {
  switch (a.type) {
    case 'set': return { ...s, ...a.v }
    case 'orders': return { ...s, orders: a.n, hit: null }
    case 'hit': { const m = MILESTONES.find(m => m.at === a.at); return { ...s, orders: a.at, hit: m } }
    case 'cart': return { ...s, cart: { ...s.cart, [a.id]: Math.max(0, s.cart[a.id] + a.d) } }
    case 'flip': return { ...s, flipped: { ...s.flipped, [a.id]: a.on ?? !s.flipped[a.id] } }
    case 'soldOut': return { ...s, soldOut: { ...s.soldOut, [a.id]: a.on }, cart: { ...s.cart, [a.id]: 0 } }
    case 'placed': {
      const orders = s.orders + 1
      return { ...s, orders, hit: MILESTONES.find(m => m.at === orders) || null, order: { no: 'NK-' + String(orders).padStart(5, '0'), phone: a.phone, boxes: a.boxes },
        cart: { orange: 0, blue: 0, pink: 0 }, dare: 'verify' }
    }
    default: return s
  }
}
const C = createContext()
export function Store({ children }) {
  const [s, d] = useReducer(reduce, initial)
  return <C.Provider value={useMemo(() => ({ s, d }), [s])}>{children}</C.Provider>
}
export const useStore = () => useContext(C)
export const boxes = c => c.orange + c.blue + c.pink
