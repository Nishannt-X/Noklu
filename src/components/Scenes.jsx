// The far end of the road, one place at a time: a real photo of each landmark, cut out like a sticker.
// cap: widest it may get, in vw. x: which part of the photo sits behind Gulaabo. sea: water on the horizon. flake: snow in the air.
export const SCENES = [
  { id: 'jammu', sky: '#A9DCF5', land: '#F3FAFF', cap: 205, flake: true },
  { id: 'dharamshala', sky: '#BFE3F2', land: '#8FCB5E', cap: 165 },
  { id: 'amritsar', sky: '#CDB6F2', land: '#FFE9C9', cap: 112, sea: '#17A6BE' },
  { id: 'delhi', sky: '#FF9F8A', land: '#9ED36A', cap: 90 },
  { id: 'jaipur', sky: '#8FDDE8', land: '#F9CB74', cap: 106 },
  { id: 'kota', sky: '#FFD98A', land: '#C9B27A', cap: 124 },
  { id: 'ahmedabad', sky: '#9CC8FF', land: '#F2D7A0', cap: 104 },
  { id: 'vadodara', sky: '#F7B6C9', land: '#8FC765', cap: 190, x: 42 },
  { id: 'mumbai', sky: '#FF9CC6', land: '#D8C7BE', cap: 112, sea: '#5B6BE0' },
  { id: 'pune', sky: '#FFB65C', land: '#CDB59A', cap: 160 },
  { id: 'goa', sky: '#5CCFC4', land: '#FFE3A1', cap: 98 },
  { id: 'bangalore', sky: '#9BC4F5', land: '#86C96B', cap: 175 },
  { id: 'pondicherry', sky: '#FFD23F', land: '#F6E2B8', cap: 108 },
  { id: 'kochi', sky: '#D5F08A', land: '#7CCB73', cap: 128, sea: '#2BA58C' },
  { id: 'trivandrum', sky: '#8ED8C0', land: '#E8C98B', cap: 102 },
  { id: 'kanyakumari', sky: '#FFC21A', land: '#FFDF94', cap: 112, sun: true, sea: '#17A6BE' },
]
export const pic = (id, sm) => `/img/lm/${id}${sm ? '-sm' : ''}.webp`
const wave = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='66'><path d='M0 12q18-16 36 0t36 0V66H0z' fill='${c}'/><path d='M-36 12q18 16 36 0t36 0 36 0 36 0' fill='none' stroke='#2A0714' stroke-width='6'/><path d='M8 36q9-8 18 0t18 0M40 54q9-8 18 0t18 0' fill='none' stroke='#ffffff' stroke-opacity='.55' stroke-width='5' stroke-linecap='round'/></svg>`)}")`
export const Scene = ({ s, className = '' }) => <div className={'sc ' + className}>
  {s.sun && <b className="f-disc sc-mid" />}
  <div className="sc-mid sc-art"><img src={pic(s.id)} alt="" style={{ maxWidth: s.cap + 'vw', translate: (s.x ? 50 - s.x : 0) + '%' }} /></div>
  {s.sea && <i className="f-sea" style={{ backgroundImage: wave(s.sea) }} />}
</div>
