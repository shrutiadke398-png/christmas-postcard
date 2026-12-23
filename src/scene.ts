import { useLayoutEffect, useState } from 'react'

/** Geometry is in pixels of the supplied 937 x 1678 illustration. The plates extend it by SIDE each way. */
export const SIDE = 935
export const PLATE_W = 937 + SIDE * 2
export const PLATE_H = 1678

const TREE_X = 466
const KEEP_RIGHT = 912 // the string's red knob must never be cropped

export interface Layout {
  width: number
  height: number
  scale: number
  left: number
  top: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function layoutFor(width: number, height: number): Layout {
  const aspect = width / height
  // Portrait shows the full height of the picture; wide screens move in a little closer.
  const visible = PLATE_H - clamp((aspect - 0.7) / 0.6, 0, 1) * 298
  const scale = Math.max(height / visible, width / PLATE_W)
  const seenW = width / scale
  const seenH = height / scale
  const x = clamp(Math.max(TREE_X - seenW / 2, KEEP_RIGHT - seenW), -SIDE, 937 + SIDE - seenW)
  const y = clamp(Math.min(PLATE_H - 112 - seenH, 245), 0, PLATE_H - seenH) // brass mount at y = 260
  return { width, height, scale, left: -(x + SIDE) * scale, top: -y * scale }
}

export function useLayout(): Layout {
  const read = () => layoutFor(document.documentElement.clientWidth, window.innerHeight)
  const [layout, setLayout] = useState(read)
  useLayoutEffect(() => {
    const update = () => setLayout(read())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return layout
}

/** Places a layer drawn in the picture's pixels onto the screen. */
export const stageStyle = ({ left, top, scale }: Layout) => ({
  width: PLATE_W,
  height: PLATE_H,
  transform: `translate(${left}px, ${top}px) scale(${scale})`,
})

/** Small seeded generator, so particle fields are stable between renders. */
export function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
