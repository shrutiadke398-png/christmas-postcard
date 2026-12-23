import { memo, useMemo, type CSSProperties } from 'react'
import { random } from '../scene'

/** Three depths: far flakes are small, slow and faint; near ones larger and quicker. */
const DEPTHS = [
  { share: 0.55, size: [2, 3.2], fall: [19, 27], opacity: [0.35, 0.6] },
  { share: 0.32, size: [3.6, 5.2], fall: [13, 18], opacity: [0.55, 0.8] },
  { share: 0.13, size: [6.5, 9.5], fall: [9, 12], opacity: [0.4, 0.55] },
]

function Snowfall({ width, height }: { width: number; height: number }) {
  const count = width < 700 ? 44 : width < 1200 ? 62 : 84
  const flakes = useMemo(() => {
    const r = random(2025)
    const within = ([a, b]: number[]) => a + r() * (b - a)
    return DEPTHS.flatMap((d) =>
      Array.from({ length: Math.round(count * d.share) }, () => {
        const size = within(d.size)
        const fall = within(d.fall)
        return {
          left: `${r() * 104 - 2}%`,
          width: size,
          height: size,
          opacity: within(d.opacity),
          animationName: `fall-${1 + Math.floor(r() * 3)}`,
          animationDuration: `${fall}s`,
          animationDelay: `${-r() * fall}s`,
          '--rest': r(),
          '--drift': `${(r() - 0.4) * size * 14}px`,
        } as CSSProperties
      }),
    )
  }, [count])
  return (
    <div className="snowfall" aria-hidden="true" style={{ '--h': `${height}px` } as CSSProperties}>
      {flakes.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  )
}

export default memo(Snowfall)
