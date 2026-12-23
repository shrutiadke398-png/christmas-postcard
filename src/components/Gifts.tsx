import { useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import litUrl from '../assets/village-lit.webp'
import gifts from '../gifts.json'
import { PLATE_H, PLATE_W, SIDE } from '../scene'
import Toy from './Toy'

type GiftShape = (typeof gifts)[number]
const TOY = 128
const SPARKS = [-68, -40, -8, 30, 62]

/**
 * Each gift is the picture's own pixels, cut along a traced outline. At rest the cut-out is
 * invisible and the picture shows; when tapped it hops, and a toy floats up from behind it.
 */
function Gift({ gift, index, ready, onOpen }: { gift: GiftShape; index: number; ready: boolean; onOpen: () => void }) {
  const [open, setOpen] = useState(false)
  const hop = useAnimationControls()
  const still = useReducedMotion()
  const timer = useRef(0)

  const surprise = () => {
    if (open) return
    onOpen()
    setOpen(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), 2900)
    if (!still) {
      void hop.start({
        rotate: [0, -4, 4, -3, 2, 0],
        scale: [1, 1.07, 1.05, 1.07, 1.03, 1],
        opacity: [1, 1, 1, 1, 1, 0],
        transition: { duration: 0.75, ease: 'easeInOut' },
      })
    }
  }

  return (
    <div className="gift" style={{ left: SIDE + gift.x, top: gift.y, width: gift.w, height: gift.h, zIndex: open ? 9 : index }}>
      <AnimatePresence>
        {open && (
          <motion.div
            className="toy"
            style={{ width: TOY, height: TOY, left: gift.w / 2 - TOY / 2, top: 0 }}
            initial={{ y: 24, scale: still ? 1 : 0.2, opacity: 0, rotate: -8 }}
            animate={{ y: -TOY * 0.92, scale: 1, opacity: 1, rotate: 0 }}
            exit={{ y: -TOY * 1.15, opacity: 0, transition: { duration: 0.6, ease: 'easeIn' } }}
            transition={still ? { duration: 0.2 } : { type: 'spring', stiffness: 90, damping: 11, delay: 0.22 }}
          >
            <i className="toy-glow" />
            <div className="toy-bob">
              <Toy kind={gift.toy} />
            </div>
            {!still &&
              SPARKS.map((x, i) => (
                <motion.i
                  key={x}
                  className="spark"
                  initial={{ x: 0, y: 30, opacity: 0, scale: 0.5 }}
                  animate={{ x, y: -46 - (i % 2) * 24, opacity: [0, 1, 0], scale: [0.5, 2, 0.6] }}
                  transition={{ duration: 1.1, delay: 0.25 + i * 0.05, ease: 'easeOut' }}
                />
              ))}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        aria-label={gift.label}
        disabled={!ready}
        onClick={surprise}
        initial={{ opacity: 0 }}
        animate={hop}
        style={{
          clipPath: `polygon(${gift.outline.map(([x, y]) => `${x}px ${y}px`).join(',')})`,
          backgroundImage: `url(${litUrl})`,
          backgroundSize: `${PLATE_W}px ${PLATE_H}px`,
          backgroundPosition: `${-(SIDE + gift.x)}px ${-gift.y}px`,
        }}
      />
      {ready && !open && <i className="glint gift-glint" style={{ animationDelay: `${index * 2.3}s` }} />}
    </div>
  )
}

export default function Gifts({ ready, onOpen }: { ready: boolean; onOpen: () => void }) {
  return (
    <div className="gifts">
      {gifts.map((g, i) => (
        <Gift key={g.id} gift={g} index={i} ready={ready} onOpen={onOpen} />
      ))}
    </div>
  )
}
