// Everyone aboard Gulaabo. Drawn over front-st.webp in that photo's own pixels, so seats line up at any size.
const AUTO = '/img/front-st.webp'
const Photo = p => <image href={AUTO} width="895" height="1354" {...p} />
export default function Riders() {
  return (
    <svg className="riders" viewBox="0 0 895 1354" aria-hidden="true">
      <defs>
        <clipPath id="r-glass"><path d="M296 78 602 94C690 102 738 128 757 176L791 393 208 387Q190 385 193 360L230 130Q238 82 296 78Z" /></clipPath>
        <clipPath id="r-wiper"><path d="M752 203 759 208 650 398 624 398Z" /></clipPath>
        <clipPath id="r-door"><path d="M-600-500H160V260L150 370 137 480 135 566 62 552 22 556V760H-600Z" /></clipPath>
        <clipPath id="r-mirror"><path d="M40 100 140 96 146 205 176 268 172 288 146 280 104 246 50 246Z" /></clipPath>
      </defs>
      <g clipPath="url(#r-glass)">
        <g className="rd rd-blue"><image href="/img/blue.webp" x="484" y="164" width="266" height="424" transform="rotate(7 590 390)" /></g>
        <g className="rd rd-orange"><image href="/img/orange.webp" x="222" y="160" width="258" height="415" transform="rotate(-6 360 390)" /></g>
        {/* the photo's own reflections, back over the passengers */}
        <Photo opacity=".1" />
        <path d="M250 60H330L230 400H150ZM350 60H374L274 400H250Z" fill="#fff" opacity=".16" />
      </g>
      <Photo clipPath="url(#r-wiper)" />
      <g clipPath="url(#r-door)"><g className="rd rd-pink"><g transform="rotate(-32 190 600)">
        <image href="/img/pink.webp" x="40" y="125" width="300" height="477" />
        <g transform="translate(0 30)" stroke="#2A0714" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
          <path d="M108 142C96 92 118 52 190 50 264 52 284 92 272 142Z" fill="#FFC21A" />
          <path d="M106 128H274V152H106Z" fill="#D3122F" />
          <path d="M96 156C104 138 250 138 270 152 244 178 124 186 96 156Z" fill="#2A0714" />
          <circle cx="190" cy="104" r="15" fill="#FFF3DC" />
        </g>
      </g></g></g>
      <Photo clipPath="url(#r-mirror)" />
      <g className="rd-hand" fill="#FF76B1" stroke="#2A0714" strokeWidth="8" strokeLinejoin="round"><path d="M124 420C122 404 150 396 180 402 200 406 200 424 184 426 202 430 200 448 182 448 196 454 192 470 176 469 184 478 176 488 162 486 132 484 124 470 124 420Z" /><path d="M184 426H164M182 448H162M176 469H160" fill="none" strokeLinecap="round" /></g>
    </svg>)
}
