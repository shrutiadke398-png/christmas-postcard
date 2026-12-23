import { useEffect, useRef, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import ropeUrl from '../assets/rope.webp'
import knobUrl from '../assets/knob.webp'
import { SIDE } from '../scene'

const ANCHOR = { x: 887, y: 284 }
const LENGTH = 222 // rope, anchor to knob
const REACH = 105 // the furthest it will stretch
const THRESHOLD = 52
const SPRING = { type: 'spring', stiffness: 380, damping: 15, mass: 0.7 } as const

interface Props {
  scale: number
  waiting: boolean
  onPull: () => void
}

export default function PullString({ scale, waiting, onPull }: Props) {
  const y = useMotionValue(0)
  const x = useMotionValue(0)
  const stretch = useTransform(y, (v) => (LENGTH + v) / LENGTH)
  const angle = useTransform(() => (-Math.atan2(x.get(), LENGTH + 20 + y.get()) * 180) / Math.PI)
  const drag = useRef<{ x: number; y: number; moved: boolean; fired: boolean } | null>(null)
  const pull = useRef(onPull)
  useEffect(() => {
    pull.current = onPull
  })

  const letGo = () => {
    animate(y, 0, SPRING)
    animate(x, 0, { type: 'spring', stiffness: 60, damping: 5 })
  }

  const tug = async () => {
    await animate(y, THRESHOLD + 14, { duration: 0.24, ease: 'easeIn' })
    pull.current()
    letGo()
  }

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    y.stop()
    x.stop()
    drag.current = { x: e.clientX, y: e.clientY, moved: false, fired: false }
  }

  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.x) / scale
    const dy = (e.clientY - d.y) / scale
    if (Math.hypot(dx, dy) * scale > 6) d.moved = true
    // It gives easily at first, then resists.
    y.set(dy > 0 ? REACH * (1 - Math.exp(-dy / REACH)) : Math.max(-10, dy * 0.12))
    x.set(Math.max(-70, Math.min(40, dx * 0.6)))
    if (!d.fired && y.get() > THRESHOLD) {
      d.fired = true
      pull.current()
    }
  }

  const up = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.moved && e.type === 'pointerup') void tug()
    else letGo()
  }

  return (
    <div className={`string ${waiting ? 'waiting' : ''}`} style={{ left: SIDE + ANCHOR.x, top: ANCHOR.y }}>
      <motion.div className="string-swing" style={{ rotate: angle }}>
        <motion.img src={ropeUrl} className="rope" alt="" draggable={false} style={{ scaleY: stretch }} />
        <motion.button
          type="button"
          className="knob"
          aria-label={waiting ? 'Pull the string to light up the tree' : 'Pull the string to turn off the lights and music'}
          style={{ y }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={(e) => {
            if (e.detail === 0) void tug() // keyboard and assistive tech; pointers are handled above
          }}
        >
          <img src={knobUrl} alt="" draggable={false} />
        </motion.button>
      </motion.div>
    </div>
  )
}
