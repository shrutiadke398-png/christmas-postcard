import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import litUrl from '../assets/village-lit.webp'
import type { Layout } from '../scene'
import type { Wish } from '../wishes'
import type { Caught } from './Snowflakes'
import Flake from './Flake'
import Toy from './Toy'

const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.2
  const r = 46 + (i % 3) * 14
  return { x: Math.cos(a) * r, y: Math.sin(a) * r }
})

function Holly() {
  const leaf = 'M0 0C4 -7 9 -7 13 -13C17 -9 22 -11 27 -17C30 -12 36 -13 42 -17C43 -12 49 -9 58 -10C52 -4 50 1 51 6C45 4 40 6 37 11C33 6 27 6 22 10C20 4 13 3 0 0Z'
  return (
    <svg className="holly" viewBox="-66 -34 132 60" aria-hidden="true">
      {[
        ['rotate(-14) translate(5 0)', '#2f6b45'],
        ['scale(-1 1) rotate(-14) translate(5 0)', '#2a5f3e'],
      ].map(([t, c]) => (
        <g key={t} transform={t}>
          <path d={leaf} fill={c} />
          <path d="M0 0C18 -5 36 -4 54 -8" fill="none" stroke="#a9c79d" strokeWidth="1.200" strokeLinecap="round" />
        </g>
      ))}
      {[
        [-7, 3],
        [7, 4],
        [0, -7],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="7.500" fill="#b3202c" />
          <circle cx={x - 2.4} cy={y - 2.6} r="2" fill="#f2a59c" />
        </g>
      ))}
    </svg>
  )
}

/** Snowy pines and a little cottage, sitting on the bottom edge of the card. */
function Pines() {
  const tree = (x: number, y: number, k: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-4 0h8v8h-8z" fill="#7a4a2b" />
      <path d="M0-52C6-38 14-32 20-28c-3 1-6 1-8 1 5 6 10 9 16 12-3 1-7 2-10 2 4 5 8 8 13 11-18 7-44 7-62 0 5-3 9-6 13-11-3 0-7-1-10-2 6-3 11-6 16-12-2 0-5 0-8-1 6-4 14-10 20-24z" fill="url(#c-pine)" />
      <path d="M0-52c4 9 9 15 14 19-5 0-6-3-10-2-3 3-6 0-9 2-3 0-5 0-9 0 5-4 10-10 14-19zM-22-14c10 5 14-2 20 1 8 4 12-3 24 0-4-3-8-6-10-9-9 2-15 1-24-1-3 4-6 7-10 9z" fill="#fff" />
    </g>
  )
  return (
    <svg className="scene-left" viewBox="0 0 120 84" aria-hidden="true">
      <defs>
        <radialGradient id="c-pine" cx=".35" cy=".25" r=".9"><stop stopColor="#4d8a5f" /><stop offset="1" stopColor="#1f4a34" /></radialGradient>
        <linearGradient id="c-snow" x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#d9cfe2" /></linearGradient>
      </defs>
      {tree(72, 66, 0.78)}
      {tree(36, 64, 1.06)}
      <path d="M0 84V68c18-8 34-6 52-1s40 5 68 15v2z" fill="url(#c-snow)" />
    </svg>
  )
}

function Cottage() {
  return (
    <svg className="scene-right" viewBox="0 0 120 84" aria-hidden="true">
      <defs>
        <linearGradient id="c-wall"><stop stopColor="#f3c893" /><stop offset="1" stopColor="#cf9560" /></linearGradient>
        <linearGradient id="c-roof" x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#d3c8de" /></linearGradient>
      </defs>
      <path d="M86 14h11v22H86z" fill="#a4443a" /><rect x="83" y="10" width="17" height="7" rx="3.500" fill="#fff" />
      <path d="M46 40h54v34H46z" fill="url(#c-wall)" />
      <path d="M73 12c14 8 26 18 36 30 3 5-3 9-8 6-18-6-38-6-56 0-5 3-11-1-8-6 10-12 22-22 36-30z" fill="url(#c-roof)" stroke="#c9bdd4" strokeWidth=".8" />
      <rect x="54" y="53" width="15" height="14" rx="2" fill="#ffd35c" stroke="#6b3a26" strokeWidth="2.500" /><path d="M61.500 53v14M54 60h15" stroke="#6b3a26" strokeWidth="1.600" />
      <path d="M79 74V59a6.500 6.500 0 0 1 13 0v15z" fill="#a81e2b" /><circle cx="85.500" cy="60.500" r="3" fill="none" stroke="#2f6b45" strokeWidth="2.400" /><circle cx="89.500" cy="67" r="1" fill="#ffd35c" />
      <path d="M120 84V70c-20-5-34 2-54 3S28 72 0 82v2z" fill="url(#c-snow)" />
    </svg>
  )
}

function Corner({ className }: { className: string }) {
  return (
    <svg className={`corner ${className}`} viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="#b08a3c" strokeWidth="1.400" strokeLinecap="round">
      <path d="M4 56V22C4 12 12 4 22 4H56" />
      <path d="M10 44C10 28 28 10 44 10M10 34C16 34 20 30 20 24M34 10C34 16 30 20 24 20" />
      <path fill="#b08a3c" stroke="none" d="M15 8l1.900 4.900L22 15l-5.100 2.100L15 22l-1.900-4.900L8 15l5.100-2.100z" />
    </svg>
  )
}

type Step = 'envelope' | 'picture' | 'message'

interface Props {
  caught: Caught | null
  /** Which catch this is; every catch gets a fresh card, even while the last is still fading. */
  serial: number
  wish: Wish
  layout: Layout
  onClose: () => void
}

export default function Postcard(props: Props) {
  return <AnimatePresence>{props.caught && <Opening key={props.serial} {...props} caught={props.caught} />}</AnimatePresence>
}

const INSIDE = 0.92 // the card is a little smaller while it is in the envelope

function Opening({ caught, wish, layout, onClose }: Props & { caught: Caught }) {
  const dialog = useRef<HTMLElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion()
  const [step, setStep] = useState<Step>(still ? 'message' : 'envelope')
  const skip = useRef(() => {})

  const envelopeY = useMotionValue(layout.height)
  const flap = useMotionValue(0)
  const flapLayer = useTransform(flap, (v) => (v > 90 ? 0 : 4)) // in front while closed, behind the card once open
  const seal = useMotionValue(1)
  const cardY = useMotionValue(0)
  const cardScale = useMotionValue(still ? 1 : INSIDE)
  const cardShown = useMotionValue(still ? 1 : 0)
  const turn = useMotionValue(still ? 0 : -180)

  useEffect(() => {
    const el = dialog.current!
    el.focus({ preventScroll: true })
    if (still) return
    let live = true
    const playing: { stop: () => void }[] = []
    const play = (...args: [typeof cardY, number, object]) => {
      const a = animate(...args)
      playing.push(a)
      return a
    }
    const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000))
    const H = el.offsetHeight

    const showMessage = () => {
      setStep('message')
      play(turn, 0, { duration: 0.95, ease: [0.45, 0.05, 0.25, 1] })
    }

    const run = async () => {
      // 1. The sealed envelope rises into view as the snowflake settles on it to become the seal.
      cardY.set(H * 0.4) // tucked right down: nothing shows, even with the flap open
      await pause(0.35)
      if (!live) return
      await play(envelopeY, 0, { duration: 0.85, ease: [0.2, 0.75, 0.25, 1] })
      if (!live) return
      cardShown.set(1)
      await pause(0.45)
      if (!live) return
      // 2. The seal gives and the flap opens.
      play(seal, 0, { duration: 0.18 })
      await play(flap, 180, { duration: 0.65, ease: 'easeInOut' })
      if (!live) return
      // 3. The card slides up out of the pocket...
      await play(cardY, -H * 0.3, { duration: 0.95, ease: [0.45, 0, 0.3, 1] })
      if (!live) return
      // 4. ...and the envelope drops away as the card comes forward.
      setStep('picture')
      play(envelopeY, layout.height * 1.7, { duration: 0.75, ease: [0.5, 0, 0.9, 0.6] })
      await pause(0.3)
      if (!live) return
      play(cardScale, 1, { duration: 0.7, ease: 'easeInOut' })
      await play(cardY, 0, { duration: 0.7, ease: 'easeInOut' })
      await pause(1.1)
      if (live) showMessage()
    }
    void run()

    skip.current = () => {
      if (!live) return
      live = false
      playing.forEach((a) => a.stop())
      cardShown.set(1)
      play(envelopeY, layout.height * 1.7, { duration: 0.4, ease: 'easeIn' })
      play(cardY, 0, { duration: 0.5, ease: 'easeOut' })
      play(cardScale, 1, { duration: 0.5, ease: 'easeOut' })
      showMessage()
    }
    return () => {
      live = false
      playing.forEach((a) => a.stop())
    }
    // Plays once per caught snowflake.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (step === 'message') closeButton.current?.focus({ preventScroll: true })
  }, [step])

  const tapCard = () => {
    if (step === 'message') {
      setStep('picture')
      animate(turn, -180, { duration: 0.8, ease: 'easeInOut' })
      return
    }
    skip.current()
    setStep('message')
    animate(turn, 0, { duration: 0.8, ease: 'easeInOut' })
  }

  return (
    <motion.div
      className="overlay"
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div className="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} />

      <motion.section
        ref={dialog}
        tabIndex={-1}
        className="post"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-title"
        onClick={tapCard}
        exit={{ scale: still ? 1 : 0.94, y: still ? 0 : 18, transition: { duration: 0.4, ease: 'easeIn' } }}
      >
        {!still && (
          <>
            <motion.div className="envelope envelope-back" style={{ y: envelopeY }} />
            <motion.div className="envelope envelope-flap" style={{ y: envelopeY, rotateX: flap, zIndex: flapLayer }}>
              <i className="flap-inside" />
              <i className="flap-outside" />
              <motion.span className="seal" style={{ opacity: seal }}>
                <Flake design={caught.design} />
              </motion.span>
            </motion.div>
            <motion.div className="envelope envelope-front" style={{ y: envelopeY }} />
          </>
        )}
        <div className={`pocket ${step === 'envelope' ? 'closed' : ''}`}>
          <motion.div className="slide" style={{ y: cardY, scale: cardScale, opacity: cardShown }}>
            <motion.div className="card" style={{ rotateY: turn }}>
              <div className="face message">
                <Corner className="tl" />
                <Pines />
                <Cottage />
                <div className="crest">
                  <Holly />
                  <Toy kind={wish.art} />
                </div>
                <h1 id="card-title">Merry Christmas!</h1>
                {wish.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="sign">With warm Christmas wishes ❤️</p>
              </div>
              <div className="face picture" aria-hidden="true">
                <i style={{ backgroundImage: `url(${litUrl})` }} />
              </div>
            </motion.div>
          </motion.div>
        </div>
        {step !== 'envelope' && (
          <motion.button
            ref={closeButton}
            type="button"
            className="close"
            aria-label="Close postcard"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: still ? 0 : 1 }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </motion.button>
        )}
      </motion.section>

      {!still && (
        <motion.div
          className="caught"
          style={{ width: caught.size, height: caught.size, marginLeft: -caught.size / 2, marginTop: -caught.size / 2 }}
          initial={{ x: caught.x, y: caught.y, scale: 1, rotate: 0, opacity: 1 }}
          animate={{
            x: [caught.x, caught.x, layout.width / 2, layout.width / 2],
            y: [caught.y, caught.y - 6, layout.height / 2 - 4, layout.height / 2 - 4],
            scale: [1, 1.4, 42 / caught.size, 42 / caught.size],
            rotate: [0, 20, 360, 360],
            opacity: [1, 1, 1, 0],
          }}
          transition={{ duration: 1.4, times: [0, 0.22, 0.88, 1], ease: 'easeInOut' }}
        >
          <motion.i className="caught-glow" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.1 }} />
          <Flake design={caught.design} />
          {SPARKS.map((s, i) => (
            <motion.i
              key={i}
              className="spark"
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
              animate={{ x: s.x, y: s.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.3] }}
              transition={{ duration: 0.85, delay: 0.1 + (i % 3) * 0.05, ease: 'easeOut' }}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}
