import { useEffect } from 'react'
import { useReducedMotion, useSpring, useTransform } from 'framer-motion'

const SOFT = { stiffness: 40, damping: 18 }

/** The scene leans very slightly with the mouse; near snow moves more than the village. */
export function useDrift() {
  const still = useReducedMotion()
  const x = useSpring(0, SOFT)
  const y = useSpring(0, SOFT)
  useEffect(() => {
    if (still || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      if (e.buttons) return // hold steady while the string is being pulled
      x.set(0.5 - e.clientX / window.innerWidth)
      y.set(0.5 - e.clientY / window.innerHeight)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [still, x, y])
  return {
    far: { x: useTransform(x, (v) => v * 16), y: useTransform(y, (v) => v * 9), scale: 1.022 },
    near: { x: useTransform(x, (v) => v * 46), y: useTransform(y, (v) => v * 24) },
  }
}
