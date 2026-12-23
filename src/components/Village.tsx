import { memo, useMemo } from 'react'
import { motion } from 'framer-motion'
import litUrl from '../assets/village-lit.webp'
import offUrl from '../assets/village-off.webp'
import lights from '../lights.json'
import { PLATE_H, PLATE_W, SIDE, random, stageStyle, type Layout } from '../scene'
import type { Phase } from '../App'
import Gifts from './Gifts'

const STRAND = 0.62 // seconds for light to run along one strand
const STEP = 0.42 // the next strand starts before the last one finishes
const START = 0.25
const STAR_AT = START + lights.strands.length * STEP + 0.3
export const LIGHTING_SECONDS = STAR_AT + 2

/** Smooth path through the traced points of a garland strand. */
function strandPath(pts: number[][]) {
  let d = `M${pts[0].join(' ')}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]]
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`
  }
  return d
}
const PATHS = lights.strands.map(strandPath)
const [STAR_X, STAR_Y] = lights.star

/** Runs the lit picture along the garland, strand by strand, then the star. */
function LightReveal() {
  return (
    <svg className="reveal" viewBox="230 420 480 760" aria-hidden="true">
      <defs>
        <radialGradient id="soft">
          <stop offset=".45" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="lit-mask" maskUnits="userSpaceOnUse" x="230" y="420" width="480" height="760">
          {[
            [66, 0.07],
            [58, 0.1],
            [50, 0.14],
            [42, 0.2],
            [34, 0.3],
            [25, 1],
          ].map(([w, o]) =>
            PATHS.map((d, i) => (
              <motion.path
                key={`${w}-${i}`}
                d={d}
                fill="none"
                stroke="#fff"
                strokeOpacity={o}
                strokeWidth={w}
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { duration: STRAND, delay: START + i * STEP, ease: 'easeInOut' },
                  opacity: { duration: 0.12, delay: START + i * STEP },
                }}
              />
            )),
          )}
          {lights.bulbs.map(([x, y], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r="30"
              fill="url(#soft)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: START + ((1110 - y) / 500) * lights.strands.length * STEP }}
            />
          ))}
          <motion.circle
            cx={STAR_X}
            cy={STAR_Y}
            r="125"
            fill="url(#soft)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: STAR_AT }}
          />
        </mask>
      </defs>
      <image href={litUrl} x={-SIDE} y="0" width={PLATE_W} height={PLATE_H} mask="url(#lit-mask)" />
    </svg>
  )
}

function Glints() {
  const glints = useMemo(() => {
    const r = random(11)
    const onStrands = lights.strands.flatMap((s) =>
      s.filter((_, i) => i % 2 === 1).map(([x, y]) => ({ x: x + r() * 10 - 5, y: y + r() * 8 - 4, size: 20 + r() * 16 })),
    )
    return [...onStrands, ...lights.bulbs.map(([x, y]) => ({ x, y, size: 34 }))].map((g) => ({
      ...g,
      duration: 2.6 + r() * 3.4,
      delay: -r() * 6,
    }))
  }, [])
  return glints.map((g, i) => (
    <i
      key={i}
      className="glint"
      style={{
        left: SIDE + g.x,
        top: g.y,
        width: g.size,
        height: g.size,
        animationDuration: `${g.duration}s`,
        animationDelay: `${g.delay}s`,
      }}
    />
  ))
}

/** The lantern, eaves and fence bulbs already glow in the picture; these make them flicker. */
const HOUSE = [
  [598, 428, 150], [590, 234, 60], [632, 232, 60], [675, 214, 60], [770, 196, 60], [822, 203, 60], [869, 188, 60],
  [90, 866, 64], [136, 840, 64], [180, 838, 64], [275, 806, 72],
]

function HouseLights() {
  return (
    <>
      <i className="window-glow" style={{ left: SIDE + 700 }} />
      {HOUSE.map(([x, y, size], i) => (
        <i
          key={i}
          className={i ? 'house-light' : 'house-light lantern'}
          style={{
            left: SIDE + x,
            top: y,
            width: size,
            height: size,
            animationDuration: `${3.4 + ((i * 7) % 5) * 0.7}s`,
            animationDelay: `${-i * 1.3}s`,
          }}
        />
      ))}
    </>
  )
}

interface Props {
  layout: Layout
  phase: Phase
  onGift: () => void
  onReady: () => void
}

function Village({ layout, phase, onGift, onReady }: Props) {
  const on = phase !== 'dark'
  return (
    <div
      className="stage"
      style={stageStyle(layout)}
    >
      <img
        src={offUrl}
        width={PLATE_W}
        height={PLATE_H}
        draggable={false}
        fetchPriority="high"
        onLoad={onReady}
        alt="A snowy Christmas village at night, with a decorated tree, wrapped gifts and a cosy cottage with glowing windows"
      />
      {phase === 'lighting' && <LightReveal />}
      <motion.img
        src={litUrl}
        width={PLATE_W}
        height={PLATE_H}
        draggable={false}
        alt=""
        initial={false}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ duration: on ? LIGHTING_SECONDS - 2 : 1.1, delay: on ? 1.6 : 0, ease: 'easeInOut' }}
      />
      <motion.div
        className="glow"
        initial={false}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ duration: on ? 2.6 : 0.8, delay: on ? STAR_AT - 1.2 : 0 }}
      >
        <i className="tree-glow" style={{ left: SIDE + STAR_X, top: 860 }} />
        <i className="star-glow" style={{ left: SIDE + STAR_X, top: STAR_Y }} />
        {on && <Glints />}
      </motion.div>
      <HouseLights />
      <Gifts ready={phase === 'lit'} onOpen={onGift} />
    </div>
  )
}

export default memo(Village)
