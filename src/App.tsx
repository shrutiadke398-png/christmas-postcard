import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { stageStyle, useLayout } from './scene'
import { useDrift } from './useDrift'
import { useAudio } from './useAudio'
import PullString from './components/PullString'
import Village, { LIGHTING_SECONDS } from './components/Village'
import Snowfall from './components/Snowfall'
import Snowflakes, { type Caught } from './components/Snowflakes'
import Postcard from './components/Postcard'
import { WISHES } from './wishes'
import MusicToggle from './components/MusicToggle'

export type Phase = 'dark' | 'lighting' | 'lit'

const HINTS = {
  dark: 'Christmas magic is waiting...\nPull the string to light up the tree!',
  lit: 'Catch a snowflake to receive a little Christmas wish!',
}

export default function App() {
  const layout = useLayout()
  const audio = useAudio()
  const drift = useDrift()
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState<Phase>('dark')
  const [caught, setCaught] = useState<Caught | null>(null)
  const [catches, setCatches] = useState(0)

  /** The string is the only switch: one pull starts the lights and music, the next ends both. */
  const flipSwitch = useCallback(() => {
    if (phase === 'dark') {
      audio.start()
      setPhase('lighting')
    } else {
      audio.stop()
      setPhase('dark')
    }
  }, [phase, audio.start, audio.stop])

  useEffect(() => {
    if (phase !== 'lighting') return
    const t = setTimeout(() => setPhase('lit'), LIGHTING_SECONDS * 1000)
    return () => clearTimeout(t)
  }, [phase])

  const close = useCallback(() => setCaught(null), [])

  const hint = phase === 'lighting' ? null : HINTS[phase]

  return (
    <main className={`app ${phase} ${ready ? 'ready' : ''}`}>
      <div className="world" inert={caught !== null}>
        <motion.div className="plane" style={drift.far}>
          <Village layout={layout} phase={phase} onGift={audio.chime} onReady={() => setReady(true)} />
        </motion.div>
        <motion.div className="plane still" style={drift.near}>
          <Snowfall width={layout.width} height={layout.height} />
        </motion.div>
        <Snowflakes
          layout={layout}
          catchable={phase === 'lit'}
          caughtId={caught?.id ?? null}
          onCatch={(c) => {
            setCaught(c)
            setCatches((n) => n + 1)
          }}
        />
        {/* in front of the drifting snowflakes, so they never get in the way of a pull */}
        <motion.div className="plane still" style={drift.far}>
          <div className="stage" style={stageStyle(layout)}>
            <PullString scale={layout.scale} waiting={phase === 'dark'} onPull={flipSwitch} />
          </div>
        </motion.div>
        <div className="hint" aria-live="polite">
          <AnimatePresence mode="wait">
            {ready && hint && !caught && (
              <motion.p
                key={hint}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.4 } }}
                exit={{ opacity: 0, transition: { duration: 0.35 } }}
              >
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Postcard caught={caught} serial={catches} wish={WISHES[Math.max(0, catches - 1) % WISHES.length]} layout={layout} onClose={close} />
      {phase !== 'dark' && (
        <div className="controls">
          <MusicToggle muted={audio.muted} onToggle={audio.toggle} />
        </div>
      )}
    </main>
  )
}
