import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Layout } from '../scene'
import Flake, { DESIGNS } from './Flake'

export interface Caught {
  id: number
  design: number
  x: number
  y: number
  size: number
}

/** left (% of width), size, seconds to fall, starting point of the fall (0 top, 1 bottom) */
const FLAKES = [
  { left: 14, size: 74, fall: 34, at: 0.3 },
  { left: 76, size: 66, fall: 40, at: 0.62 },
  { left: 42, size: 62, fall: 37, at: 0.08 },
  { left: 88, size: 76, fall: 31, at: 0.22 },
  { left: 26, size: 64, fall: 42, at: 0.72 },
  { left: 60, size: 70, fall: 35, at: 0.44 },
  { left: 6, size: 62, fall: 39, at: 0.52 },
  { left: 68, size: 72, fall: 33, at: 0.9 },
]

interface Props {
  layout: Layout
  catchable: boolean
  caughtId: number | null
  onCatch: (c: Caught) => void
}

function Snowflakes({ layout, catchable, caughtId, onCatch }: Props) {
  // A caught flake starts again from the top of the sky.
  const [falls, setFalls] = useState<Record<number, number>>({})
  const flakes = FLAKES.slice(0, layout.width < 700 ? 5 : 8)
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<number | null>(null)
  useEffect(() => {
    const id = last.current
    last.current = caughtId
    if (id === null || caughtId !== null) return
    setFalls((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }))
    const buttons = box.current!.querySelectorAll('button')
    buttons[(id + 1) % buttons.length].focus({ preventScroll: true })
  }, [caughtId])

  return (
    <div ref={box} className={`flakes ${catchable ? 'catchable' : ''}`} style={{ '--h': `${layout.height}px` } as CSSProperties}>
      {flakes.map((f, id) => {
        const again = falls[id] ?? 0
        return (
          <div
            key={`${id}-${again}`}
            className="flake"
            style={
              {
                left: `${f.left}%`,
                animationDuration: `${f.fall}s`,
                animationDelay: `${again ? 0 : -f.at * f.fall}s`,
                '--rest': f.at * 0.8,
                visibility: caughtId === id ? 'hidden' : undefined,
              } as CSSProperties
            }
          >
            <button
              type="button"
              disabled={!catchable}
              aria-label="Catch this snowflake"
              style={{ width: f.size + 24, height: f.size + 24, animationDuration: `${7 + (id % 3) * 2}s` }}
              onClick={(e) => {
                const b = e.currentTarget.getBoundingClientRect()
                onCatch({ id, design: id % DESIGNS, x: b.left + b.width / 2, y: b.top + b.height / 2, size: f.size })
              }}
            >
              <Flake design={id % DESIGNS} />
              <i className="twinkle" style={{ animationDelay: `${-id * 1.1}s` }} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default memo(Snowflakes)
