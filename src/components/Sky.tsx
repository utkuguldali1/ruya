// Arka plan: sisli gökyüzü ve yavaşça süzülen bulutlar. Sadece görsel, tıklanamaz.
export default function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-glow" />
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />
      <div className="cloud c4" />
      <div className="haze" />
    </div>
  )
}
