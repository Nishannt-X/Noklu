// The far end of the road, one place at a time: each landmark inked in the site's colours, traced from a real photo.
// It stands on the left; Gulaabo drives on the right, so nothing hides behind her. sea: water on the horizon. flake: snow in the air.
export const SCENES = [
  { id: 'jammu', sky: '#A9DCF5', land: '#F3FAFF', flake: true },
  { id: 'dharamshala', sky: '#BFE3F2', land: '#8FCB5E' },
  { id: 'amritsar', sky: '#CDB6F2', land: '#FFE9C9', sea: '#17A6BE' },
  { id: 'delhi', sky: '#FF9F8A', land: '#9ED36A' },
  { id: 'jaipur', sky: '#8FDDE8', land: '#F9CB74' },
  { id: 'kota', sky: '#FFD98A', land: '#C9B27A' },
  { id: 'ahmedabad', sky: '#9CC8FF', land: '#F2D7A0' },
  { id: 'vadodara', sky: '#F7B6C9', land: '#8FC765' },
  { id: 'mumbai', sky: '#FF9CC6', land: '#D8C7BE', sea: '#5B6BE0' },
  { id: 'pune', sky: '#FFB65C', land: '#CDB59A' },
  { id: 'goa', sky: '#5CCFC4', land: '#FFE3A1' },
  { id: 'bangalore', sky: '#9BC4F5', land: '#86C96B' },
  { id: 'pondicherry', sky: '#FFD23F', land: '#F6E2B8' },
  { id: 'kochi', sky: '#D5F08A', land: '#7CCB73', sea: '#2BA58C' },
  { id: 'trivandrum', sky: '#8ED8C0', land: '#E8C98B' },
  { id: 'kanyakumari', sky: '#FFC21A', land: '#FFDF94', sun: true, sea: '#17A6BE' },
]
export const pic = (id, sm) => `/img/lm/${id}${sm ? '-sm' : ''}.webp`
export const ink = id => `/img/ft/${id}.webp`
const wave = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='66'><path d='M0 12q18-16 36 0t36 0V66H0z' fill='${c}'/><path d='M-36 12q18 16 36 0t36 0 36 0 36 0' fill='none' stroke='#2A0714' stroke-width='6'/><path d='M8 36q9-8 18 0t18 0M40 54q9-8 18 0t18 0' fill='none' stroke='#ffffff' stroke-opacity='.55' stroke-width='5' stroke-linecap='round'/></svg>`)}")`
export const Scene = ({ s, className = '' }) => <div className={'sc ' + className}>
  {s.sun && <b className="f-disc sc-mid" />}
  <div className="sc-mid sc-art"><img src={ink(s.id)} alt="" /></div>
  {s.sea && <i className="f-sea" style={{ backgroundImage: wave(s.sea) }} />}
</div>
