// Arka plan sahnesi: bulut denizinin üstünde, sisli bir gökyüzü.
// Bulutlar resim değil; SVG "gürültü" filtresiyle tarayıcıda üretilir (dosya boyutu sıfıra yakın).
// Açık temada şafak, koyu temada ay ışığı. Renkler styles.css'teki --cloud-* değişkenlerinden gelir.
// Ana ekranda bulutların üstünde uzakta duran, içinden ışık sızan bir kapı görünür:
// "hiç gitmediğin ama tanıdık gelen yer" hissi için.

/** Bir bulut katmanı için filtre. top/soft: bulut tepelerinin ekrandaki yüksekliği ve yumuşaklığı. */
function CloudFilter({ id, freq, seed, octaves, light }: { id: string; freq: string; seed: number; octaves: number; light: string }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      {/* Gürültü + dikey geçiş = dalgalı bulut tepeleri */}
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={octaves} seed={seed} result="noise" />
      <feComposite in="SourceGraphic" in2="noise" operator="arithmetic" k1="0" k2="1" k3="1.35" k4="-0.58" result="sum" />
      <feColorMatrix in="sum" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  6 0 0 0 -2.7" result="shape" />
      {/* Yükseklik haritası gibi ışıklandır: tepeler aydınlık, alt kısımlar gölgede */}
      <feGaussianBlur in="shape" stdDeviation="5" result="height" />
      <feDiffuseLighting in="height" surfaceScale="10" diffuseConstant="1.5" className={light} result="lit">
        <feDistantLight azimuth="250" elevation="30" />
      </feDiffuseLighting>
      {/* Gölgeler hiç kararmasın: ışığa taban parlaklık ekle (sisli, yumuşak gölge) */}
      <feComponentTransfer in="lit" result="lit">
        <feFuncR type="linear" slope="0.5" intercept="0.52" />
        <feFuncG type="linear" slope="0.5" intercept="0.52" />
        <feFuncB type="linear" slope="0.5" intercept="0.54" />
      </feComponentTransfer>
      <feFlood className="cloud-base" result="base" />
      <feBlend in="lit" in2="base" mode="multiply" result="shaded" />
      <feComposite in="shaded" in2="shape" operator="in" />
    </filter>
  )
}

// Yıldızlar: her açılışta aynı yerde dursun diye sabit tohumla üretilir.
const STARS = (() => {
  let s = 42
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: 46 }, () => ({ x: rnd() * 400, y: rnd() * 420, r: 0.4 + rnd() * 0.9, o: 0.3 + rnd() * 0.7 }))
})()

export default function Sky({ door = false }: { door?: boolean }) {
  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-light" />

      <svg className="stars" viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice">
        {STARS.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.r} opacity={st.o} />
        ))}
      </svg>

      <svg className="clouds clouds-far" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="g-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.55" stopColor="#000" />
            <stop offset="0.8" stopColor="#fff" />
          </linearGradient>
          <CloudFilter id="f-far" freq="0.0075 0.015" seed={11} octaves={4} light="cloud-light-far" />
        </defs>
        <rect width="600" height="900" fill="url(#g-far)" filter="url(#f-far)" />
      </svg>

      <div className={'door' + (door ? ' show' : '')}>
        <div className="door-frame">
          <div className="door-light" />
        </div>
      </div>

      <svg className="clouds clouds-near" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="g-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.66" stopColor="#000" />
            <stop offset="0.92" stopColor="#fff" />
          </linearGradient>
          <CloudFilter id="f-near" freq="0.0055 0.0095" seed={4} octaves={5} light="cloud-light" />
        </defs>
        <rect width="600" height="900" fill="url(#g-near)" filter="url(#f-near)" />
      </svg>

      <div className="mist" />
      <svg className="grain">
        <filter id="f-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#f-grain)" />
      </svg>
    </div>
  )
}
