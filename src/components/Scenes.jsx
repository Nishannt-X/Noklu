// a stop's landmark photo, for the map card and the stops list
export const pic = (id, sm) => `/img/lm/${id}${sm ? '-sm' : ''}.webp`

// The end of the road: Kanyakumari, in small flat shapes either side of Gulaabo, drawn like the jelly crew.
// Every shape stands on y = 260. One thick ink outline round the whole thing, two or three flat colours inside.
const K = '#2A0714', C = '#FFF6E0', Y = '#FFC21A', O = '#FF8A00', D = '#DE2436', T = '#17A6BE', S = '#F2A65E'
const Art = ({ children }) => <svg viewBox="-10 -10 220 270"><g stroke={K} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round">{children}</g><g>{children}</g></svg>
const Box = ({ x, y, w, h = 260 - y, c, r = 0 }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />
// pointed arch, standing on y
const Arch = ({ x, y = 260, w, h, c = K }) => <path d={`M${x - w / 2} ${y}V${y - h + w * .55}Q${x - w / 2} ${y - h + w * .18} ${x} ${y - h}Q${x + w / 2} ${y - h + w * .18} ${x + w / 2} ${y - h + w * .55}V${y}Z`} fill={c} />
// onion dome sitting on y, with its spike
const Dome = ({ x, y, r, c, t = Y }) => <g><rect x={x - 2.5} y={y - r * 2.15} width="5" height={r} rx="2.5" fill={t} /><path d={`M${x - r * .8} ${y}C${x - r * 1.35} ${y - r * .7} ${x - r * .6} ${y - r * 1.15} ${x} ${y - r * 1.65}C${x + r * .6} ${y - r * 1.15} ${x + r * 1.35} ${y - r * .7} ${x + r * .8} ${y}Z`} fill={c} /></g>
const Row = ({ n, x, dx, y, w, h, c }) => Array.from({ length: n }, (_, i) => <Arch key={i} x={x + i * dx} y={y} w={w} h={h} c={c} />)

const Statue = () => <Art><circle cx="100" cy="8" r="12" fill={T} /><path d="M74 78Q56 86 58 120L66 188H134L142 120Q144 86 126 78Z" fill={T} /><path d="M100 78H126Q144 86 142 120L134 188H100Z" fill="#0F8AA3" /><path d="M78 40Q78 14 100 14 122 14 122 40V54Q122 66 100 66 78 66 78 54Z" fill="#6FD3DC" /><path d="M78 30Q80 12 100 12 120 12 122 30 100 22 78 30Z" fill="#0F8AA3" /><path d="M78 48Q88 56 100 50 112 56 122 48 124 84 100 100 76 84 78 48Z" fill={C} /><circle cx="91" cy="39" r="4" fill={K} /><circle cx="109" cy="39" r="4" fill={K} />
  <path d="M70 132 40 104V74" fill="none" stroke={K} strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><path d="M36 72V56M44 72V56" stroke={K} strokeWidth="20" strokeLinecap="round" /><path d="M70 132 40 104V74" fill="none" stroke="#6FD3DC" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /><path d="M36 72V56M44 72V56" stroke="#6FD3DC" strokeWidth="7" strokeLinecap="round" /><Box x={104} y={118} w={34} h={22} r={3} c={Y} /><path d="M84 122 92 186M112 152 108 186" stroke="#0B5C73" strokeWidth="6" strokeLinecap="round" /><Box x={42} y={186} w={116} h={12} c={C} /><Box x={50} y={198} w={100} c="#0B7F97" /><Row n={3} x={72} dx={28} y={248} w={15} h={34} c={C} /></Art>
const Rock = () => <Art><Dome x={112} y={92} r={25} c={D} />{[78, 146].map(x => <Dome key={x} x={x} y={122} r={13} c={D} />)}<Box x={84} y={90} w={56} h={34} c={O} /><Box x={62} y={120} w={100} h={62} c={D} /><Box x={58} y={116} w={108} h={10} c={C} /><Row n={3} x={84} dx={28} y={176} w={16} h={36} /><path d="M-6 260Q2 214 42 206 54 176 84 180H156Q180 182 184 206 206 222 208 260Z" fill={S} /><path d="M120 180H156Q180 182 184 206 206 222 208 260H150Q160 214 120 180Z" fill="#E08A3E" /></Art>

const wave = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='66'><path d='M0 12q18-16 36 0t36 0V66H0z' fill='${c}'/><path d='M-36 12q18 16 36 0t36 0 36 0 36 0' fill='none' stroke='#2A0714' stroke-width='6'/><path d='M8 36q9-8 18 0t18 0M40 54q9-8 18 0t18 0' fill='none' stroke='#ffffff' stroke-opacity='.55' stroke-width='5' stroke-linecap='round'/></svg>`)}")`
export const Kanyakumari = () => <>
  <b className="f-disc" /><div className="f-side l"><Statue /></div><div className="f-side r"><Rock /></div>
  <i className="f-sea" style={{ backgroundImage: wave(T) }} />
</>
