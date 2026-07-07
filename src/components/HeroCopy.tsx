/** Hero wordmark — chars are individually animatable for the boot type-in */
export function HeroCopy() {
  return (
    <div className="hero-copy pointer-events-none absolute left-1/2 top-[9vh] z-20 w-full -translate-x-1/2 text-center">
      <h1 className="display-head text-[min(7vw,84px)] leading-none text-ink" aria-label="ORBITAL">
        {'ORBITAL'.split('').map((ch, i) => (
          <span key={i} className="hero-char inline-block">
            {ch}
          </span>
        ))}
      </h1>
      <p className="hero-sub micro-label type-caret mt-3 text-[11px]">
        // AN X-RAY OF THE SPACE ECONOMY — RAW MATERIAL TO END MARKET
      </p>
    </div>
  )
}
