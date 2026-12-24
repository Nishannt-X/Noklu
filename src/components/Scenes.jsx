// The far end of the road, one place at a time. Every drawing stands on y = 250; Gulaabo hides roughly x 100-300 below y 140.
const K = '#2A0714'
const S = ({ children, ...p }) => <svg viewBox="0 0 400 250" stroke={K} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" {...p}>{children}</svg>
const T = ({ children }) => <svg viewBox="0 0 200 300" stroke={K} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">{children}</svg>
const range = n => Array.from({ length: n }, (_, i) => i)

export const Palm = () => <T>
  <path d="M92 300C98 220 92 160 104 96L120 98C112 164 118 224 122 300Z" fill="#B5562B" /><path d="M97 262h24M97 226h22M97 190h19M99 154h16" strokeWidth="4" />
  <g className="fronds"><path d="M112 96C92 48 52 40 10 66 44 62 62 74 72 88 40 86 22 104 16 138 44 108 78 100 112 96Z" fill="#0F9A6B" /><path d="M112 96C132 48 162 38 192 60 164 60 148 72 142 86 172 86 190 104 192 136 168 108 142 100 112 96Z" fill="#0F9A6B" />
    <path d="M112 96C94 66 96 34 118 10 118 32 128 42 138 44 130 62 122 78 112 96Z" fill="#35C98C" /><circle cx="102" cy="104" r="10" fill="#7A3414" /><circle cx="122" cy="106" r="10" fill="#7A3414" /></g></T>
const Pine = () => <T><path d="M90 300V256H112V300" fill="#7A3414" />{[[250, 78, 92], [196, 64, 82], [146, 48, 72]].map(([y, w, h]) => <g key={y}><path d={`M101 ${y - h}L${101 + w} ${y + 14}Q101 ${y + 30} ${101 - w} ${y + 14}Z`} fill="#0F7A5C" /><path d={`M101 ${y - h}L${101 + w * .5} ${y - h * .42}Q${101 + w * .2} ${y - h * .5} ${101 + w * .1} ${y - h * .3}Q${101 - w * .2} ${y - h * .5} ${101 - w * .5} ${y - h * .42}Z`} fill="#fff" /></g>)}</T>
const Tree = () => <T><path d="M92 300V226H112V300" fill="#7A3414" /><path d="M100 96C132 92 146 116 144 134 172 140 176 182 152 196 148 226 118 240 100 228 80 240 50 226 48 196 24 182 28 140 56 134 54 114 70 94 100 96Z" fill="#35A05A" /><path d="M76 150q12-14 26-10M104 192q16 4 26-8" fill="none" stroke="#8FD46A" /></T>
const Qutub = () => <T>
  <path d="M66 300 78 214H124L136 300Z" fill="#D9713F" /><path d="M79 210 86 142H116L123 210Z" fill="#E98A50" /><path d="M87 138 91 88H111L115 138Z" fill="#D9713F" /><path d="M92 84 95 50H107L110 84Z" fill="#FFE3B8" /><path d="M94 48Q101 26 108 48Z" fill="#D9713F" />
  <path d="M84 296 92 218M101 296V218M118 296 110 218M96 206 97 146M107 206 105 146" strokeWidth="3.500" /><path d="M72 212H130M81 140H121M87 86H115" strokeWidth="11" /><path d="M75 212H127M84 140H118M90 86H112" stroke="#FFC21A" strokeWidth="4" /></T>
const Camel = () => <T>
  <path d="M62 300 66 236M86 300 84 236M136 300 134 236M158 300 154 232" stroke={K} strokeWidth="20" /><path d="M62 298 66 236M86 298 84 236M136 298 134 236M158 298 154 232" stroke="#E0A04E" strokeWidth="9" />
  <path d="M58 244C44 214 58 186 82 190 90 160 122 156 134 190 150 194 158 184 158 164V140C156 122 170 112 190 120L198 130C198 140 186 142 178 142 180 176 180 214 160 240 130 256 88 254 58 244Z" fill="#E0A04E" />
  <path d="M80 190Q106 172 136 190L132 226H84Z" fill="#D3122F" /><path d="M83 212H133" stroke="#FFC21A" /><path d="M86 226v10M99 226v10M112 226v10M126 226v10" stroke="#FFC21A" /><path d="M166 118 164 106 174 113" fill="#E0A04E" /><circle cx="180" cy="126" r="2.500" fill={K} strokeWidth="2" /><path d="M54 206Q42 222 48 238" fill="none" /><path d="M158 160 180 158" stroke="#17A6BE" strokeWidth="7" /></T>
const Cactus = () => <T><path d="M86 300V150a16 16 0 0 1 32 0V218h16V184a12 12 0 0 1 24 0V242H118V300Z" fill="#1E9E6A" /><path d="M86 262H50V214a12 12 0 0 1 24 0V238H86" fill="#1E9E6A" /><path d="M102 160v24M102 200v24M102 246v24" stroke="#9BE48A" strokeWidth="4" /><circle cx="102" cy="132" r="9" fill="#FF4F9A" /></T>
const House = ({ c, d }) => <T><path d="M24 300V104H176V300Z" fill={c} /><path d="M14 104H186L172 82H28Z" fill="#B5562B" />{[134, 204].map(y => <g key={y}><path d={`M44 ${y + 42}V${y + 14}a14 14 0 0 1 28 0V${y + 42}ZM128 ${y + 42}V${y + 14}a14 14 0 0 1 28 0V${y + 42}ZM86 ${y + 42}V${y + 14}a14 14 0 0 1 28 0V${y + 42}Z`} fill={d} /><path d={`M34 ${y + 46}H166`} stroke={K} strokeWidth="12" /><path d={`M36 ${y + 46}H164`} stroke="#FFC21A" strokeWidth="4" /></g>)}<path d="M84 300V268H116V300" fill="#5B1140" /></T>
const Towers = () => <T><path d="M20 300V146H82V300Z" fill="#8A5BE8" /><path d="M72 300V78H128V300Z" fill="#2A35E8" /><path d="M118 300V178H184V300Z" fill="#17A6BE" /><path d="M100 78V44" /><g fill="#FFC21A" stroke="none">{range(5).map(r => <path key={r} d={`M34 ${164 + r * 26}h12v11H34zM55 ${164 + r * 26}h12v11H55zM85 ${98 + r * 30}h11v12H85zM105 ${98 + r * 30}h11v12h-11zM138 ${196 + r * 22}h11v10h-11zM158 ${196 + r * 22}h11v10h-11z`} />)}</g></T>
const Net = () => <T><path d="M30 300 58 214M88 300 58 214" strokeWidth="9" /><path d="M58 214 150 60M58 214 14 150" strokeWidth="8" /><path d="M150 60 92 82M150 60 198 96M150 60 118 128M150 60 186 142" strokeWidth="5" fill="none" /><path d="M92 82Q112 150 118 128 148 178 186 142 196 122 198 96 164 124 150 118 116 118 92 82Z" fill="#FFF3DC" fillOpacity=".75" /><path d="M104 92Q136 150 180 128M118 112Q160 150 194 110M134 110Q140 150 152 158M168 112Q168 140 164 156" fill="none" strokeWidth="2.500" /><circle cx="14" cy="156" r="9" fill="#8A8073" /></T>
const Brolly = () => <T><path d="M104 296 88 150" strokeWidth="9" /><path d="M8 178C16 118 62 88 88 90 122 88 166 112 184 166Z" fill="#D3122F" /><path d="M40 176C44 126 72 98 88 90 104 96 134 116 146 169Z" fill="#FFF3DC" /><path d="M76 174C74 130 82 100 88 90 96 104 104 134 106 172Z" fill="#D3122F" /><path d="M120 298H192L180 262" fill="none" stroke="#2A35E8" strokeWidth="9" /></T>

const Peaks = () => <S>
  <path d="M-60 250 44 92 96 160 128 128 180 250Z" fill="#7C9BD6" /><path d="M220 250 292 118 322 152 362 84 470 250Z" fill="#7C9BD6" /><path d="M44 92 78 138 62 132 48 148 32 130 16 134ZM362 84 398 142 380 134 362 152 348 132 332 134Z" fill="#fff" />
  <path d="M60 250 206 14 262 104 284 84 384 250Z" fill="#5876C4" /><path d="M206 14 258 98 238 92 222 120 202 92 184 116 156 96Z" fill="#fff" /><path d="M284 84 316 138 298 130 284 142 266 112Z" fill="#fff" /><path d="M112 212 138 172M300 208 322 176" stroke="#3E5AA6" /></S>
const Dome = ({ x, y, r, c, top = 1 }) => <g><path d={`M${x - r * .86} ${y}C${x - r * 1.35} ${y - r * .8} ${x - r * .5} ${y - r * 1.25} ${x} ${y - r * 1.6} ${x + r * .5} ${y - r * 1.25} ${x + r * 1.35} ${y - r * .8} ${x + r * .86} ${y}Z`} fill={c} />{top ? <path d={`M${x} ${y - r * 1.6}V${y - r * 2.1}`} /> : null}</g>
const Golden = () => <S>
  <path d="M84 250V138H316V250Z" fill="#FFFBF1" /><path d="M96 138V82H304V138Z" fill="#FFC21A" />
  {[104, 134, 246, 276].map(x => <path key={x} d={`M${x} 130V106a10 10 0 0 1 20 0V130Z`} fill="#8E1552" strokeWidth="4" />)}<path d="M168 134V108Q168 92 184 92 192 92 200 84 208 92 216 92 232 92 232 108V134Z" fill="#8E1552" />
  <path d="M84 82H316V70H84Z" fill="#FFE27A" /><path d="M154 70V56H246V70Z" fill="#FFC21A" /><Dome x={200} y={56} r={27} c="#FFC21A" />
  {[98, 302].map(x => <Dome key={x} x={x} y={70} r={15} c="#FFE27A" />)}{[136, 264].map(x => <Dome key={x} x={x} y={70} r={9} c="#FFE27A" />)}
  <path d="M182 50Q186 28 200 20" fill="none" stroke="#FFF3DC" strokeWidth="4" />{[92, 292].map(x => <path key={x} d={`M${x} 250V178a8 8 0 0 1 16 0V250`} fill="#FFC21A" strokeWidth="4" />)}</S>
const IndiaGate = () => <S>
  <path d="M46 250V150H354V250Z" fill="#E98A50" /><path d="M46 150H354V136H46Z" fill="#FFD79A" /><path d="M62 250V186a14 14 0 0 1 28 0V250ZM310 250V186a14 14 0 0 1 28 0V250Z" fill="#7A3414" />
  <path d="M104 250V62H296V250Z" fill="#F2A65E" /><path d="M94 62H306V46H94Z" fill="#FFD79A" /><path d="M122 46V32H278V46Z" fill="#F2A65E" /><path d="M150 32V20H250V32Z" fill="#FFD79A" /><path d="M172 20Q200 2 228 20Z" fill="#F2A65E" />
  <path d="M152 250V148a48 48 0 0 1 96 0V250Z" fill="#FFE9C9" /><path d="M116 88H284" strokeWidth="4" /><text x="200" y="82" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="800" fontSize="22" fill={K} stroke="none" letterSpacing="5">INDIA</text><circle cx="126" cy="112" r="8" fill="#FFD79A" strokeWidth="4" /><circle cx="274" cy="112" r="8" fill="#FFD79A" strokeWidth="4" /></S>
const TIERS = [[9, 250, 44], [9, 206, 42], [7, 164, 40], [5, 124, 38], [3, 86, 34]]
const HawaMahal = () => <S>{TIERS.map(([n, y, h], t) => { const w = 36, x0 = 200 - n * w / 2; return <g key={t}><path d={`M${x0 - 5} ${y}V${y - h}H${x0 + n * w + 5}V${y}Z`} fill={t % 2 ? '#F0587E' : '#FF7E9C'} />{range(n).map(i => { const x = x0 + i * w; return <g key={i}><path d={`M${x + 4} ${y - h + 2}Q${x + w / 2} ${y - h - 20} ${x + w - 4} ${y - h + 2}Z`} fill="#FFB3C4" strokeWidth="4" /><path d={`M${x + 11} ${y - 4}V${y - h + 20}a7 7 0 0 1 14 0V${y - 4}Z`} fill={(i + t) % 3 ? '#8E1552' : '#FFF3DC'} strokeWidth="3.500" /></g> })}</g> })}<path d="M200 38V8" /><path d="M200 8 226 15 200 23Z" fill="#FFC21A" strokeWidth="4" /></S>
const Kite = ({ x, y, r, a, b, s = 1 }) => <g className="s-kite" style={{ animationDelay: -x / 90 + 's' }}><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M0 36Q18 74-6 104" fill="none" strokeWidth="3" /><path d="M0-34 28 0 0 34-28 0Z" fill={a} /><path d="M0-34 28 0H-28Z" fill={b} /><path d="M0 34-10 50H10Z" fill={b} /></g></g>
const Kites = () => <S><path d="M-30 250V196H30V178H92V206H146V186H214V204H262V176H318V198H372V184H440V250Z" fill="#F2A65E" />{[[44, 212], [108, 220], [282, 196], [334, 212]].map(([x, y]) => <path key={x} d={`M${x} ${y + 20}V${y + 6}a8 8 0 0 1 16 0V${y + 20}Z`} fill="#5B1140" strokeWidth="4" />)}
  <Kite x={200} y={58} r={10} a="#D3122F" b="#FFC21A" s={1.5} /><Kite x={98} y={86} r={-18} a="#2A35E8" b="#D9F22E" /><Kite x={306} y={78} r={22} a="#FF4F9A" b="#FFF3DC" s={1.100} /><Kite x={48} y={30} r={14} a="#FFC21A" b="#D3122F" s={.75} /><Kite x={362} y={26} r={-14} a="#0F9A6B" b="#FFC21A" s={.75} /></S>
const Gateway = () => <S>
  <path d="M42 250V118H358V250Z" fill="#E9B05C" /><path d="M36 118H364V104H36Z" fill="#FFE0A3" />{[62, 306].map(x => <path key={x} d={`M${x} 250V170Q${x} 152 ${x + 16} 142 ${x + 32} 152 ${x + 32} 170V250Z`} fill="#7A3414" />)}
  <path d="M112 250V74H288V250Z" fill="#F4C472" /><path d="M104 74H296V60H104Z" fill="#FFE0A3" /><path d="M150 250V152Q150 116 200 96 250 116 250 152V250Z" fill="#FFC9DE" /><path d="M128 88H272" strokeWidth="4" strokeDasharray="1 11" />
  {[118, 282].map(x => <g key={x}><path d={`M${x - 16} 250V44H${x + 16}V250Z`} fill="#E9B05C" /><path d={`M${x - 20} 44H${x + 20}`} strokeWidth="9" /><Dome x={x} y={40} r={15} c="#FFE0A3" /><path d={`M${x} 92V120M${x} 142V168`} strokeWidth="4" /></g>)}
  <path d="M152 60V46H248V60Z" fill="#E9B05C" />{[168, 200, 232].map(x => <Dome key={x} x={x} y={46} r={x === 200 ? 14 : 9} c="#FFE0A3" />)}</S>
const Church = () => <S>
  <path d="M60 250V132H340V250Z" fill="#FFFBF1" /><path d="M52 132H348V120H52Z" fill="#2A35E8" /><path d="M150 250V74Q152 58 172 54 176 34 200 28 224 34 228 54 248 58 250 74V250Z" fill="#fff" /><path d="M200 28V4M190 13H210" />
  {[86, 314].map(x => <g key={x}><path d={`M${x - 26} 250V84H${x + 26}V250Z`} fill="#fff" /><path d={`M${x - 32} 84 ${x} 44 ${x + 32} 84Z`} fill="#D3122F" /><path d={`M${x - 11} 124V106a11 11 0 0 1 22 0V124Z`} fill="#2A35E8" /><path d={`M${x - 11} 190V166a11 11 0 0 1 22 0V190Z`} fill="#17A6BE" /></g>)}
  <path d="M184 86a16 16 0 0 1 32 0V98H184Z" fill="#FFC21A" /><path d="M200 74V98" strokeWidth="4" /><path d="M150 110H250" strokeWidth="9" stroke="#2A35E8" /><path d="M182 158V134a18 18 0 0 1 36 0V158Z" fill="#17A6BE" /></S>
const Boat = () => <S>
  <path d="M-60 250V168Q-20 140 20 162 60 132 104 158 150 134 200 156 250 134 296 158 340 132 380 162 420 140 460 168V250Z" fill="#1E9E6A" /><path d="M-10 186q16-12 30-4M66 176q18-12 32-2M300 176q18-12 32-2M372 188q14-10 28-2" stroke="#8FD46A" fill="none" />
  <g className="s-bob"><path d="M22 184Q66 204 200 204T378 180Q368 238 318 246H82Q34 238 22 184Z" fill="#7A3414" /><path d="M66 202V130H334V202Z" fill="#B5562B" />{[88, 126, 256, 294].map(x => <path key={x} d={`M${x} 190V156a10 10 0 0 1 20 0V190Z`} fill="#FFE27A" strokeWidth="4" />)}
    <path d="M44 138C64 84 122 60 200 60S336 84 356 138Q200 116 44 138Z" fill="#E9B05C" /><path d="M78 124Q92 92 128 76M130 120Q138 88 162 66M200 118V62M270 120Q262 88 238 66M322 124Q308 92 272 76" fill="none" strokeWidth="3.500" /><path d="M200 60V26" /><path d="M200 26 234 35 200 45Z" fill="#D3122F" /></g></S>

/** id: a stop on the route. sea: water on the horizon. flake: snow in the air. */
export const SCENES = [
  { id: 'jammu', sky: '#A9DCF5', land: '#F3FAFF', Mid: Peaks, L: Pine, R: Pine, flake: true },
  { id: 'amritsar', sky: '#CDB6F2', land: '#FFE9C9', Mid: Golden, sea: '#17A6BE', L: Tree, R: Tree },
  { id: 'delhi', sky: '#FFC79B', land: '#9ED36A', Mid: IndiaGate, L: Qutub, R: Tree },
  { id: 'jaipur', sky: '#8FDDE8', land: '#F9CB74', Mid: HawaMahal, L: Cactus, R: () => <div style={{ scale: '-1 1' }}><Camel /></div> },
  { id: 'ahmedabad', sky: '#9CC8FF', land: '#F2D7A0', Mid: Kites, L: () => <House c="#17A6BE" d="#FFF3DC" />, R: () => <House c="#D9F22E" d="#8E1552" /> },
  { id: 'mumbai', sky: '#FF9CC6', land: '#D8C7BE', Mid: Gateway, sea: '#5B6BE0', L: Towers, R: Towers },
  { id: 'goa', sky: '#7FE0D2', land: '#FFE3A1', Mid: Church, sea: '#17A6BE', L: Palm, R: Brolly },
  { id: 'kochi', sky: '#D5F08A', land: '#7CCB73', Mid: Boat, sea: '#2BA58C', L: Net, R: Palm },
  { id: 'kanyakumari', sky: '#FFC21A', land: '#FFDF94', sun: true, sea: '#17A6BE', L: Palm, R: Palm },
]
const wave = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='66'><path d='M0 12q18-16 36 0t36 0V66H0z' fill='${c}'/><path d='M-36 12q18 16 36 0t36 0 36 0 36 0' fill='none' stroke='#2A0714' stroke-width='6'/><path d='M8 36q9-8 18 0t18 0M40 54q9-8 18 0t18 0' fill='none' stroke='#ffffff' stroke-opacity='.55' stroke-width='5' stroke-linecap='round'/></svg>`)}")`
export const Scene = ({ s, className = '' }) => <div className={'sc ' + className}>
  {s.sun && <b className="f-disc sc-mid" />}
  {s.Mid && <div className="sc-mid sc-art"><s.Mid /></div>}
  {s.sea && <i className="f-sea" style={{ backgroundImage: wave(s.sea) }} />}
  <div className="f-side l"><s.L /></div><div className="f-side r"><s.R /></div>
</div>
