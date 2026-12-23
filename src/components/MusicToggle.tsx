import { motion } from 'framer-motion'

export default function MusicToggle({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <motion.button
      type="button"
      className="toggle"
      aria-label="Christmas music"
      aria-pressed={!muted}
      title={muted ? 'Turn music on' : 'Turn music off'}
      onClick={onToggle}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 1 }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 17.500V6.200l10-2v11.300" />
        <ellipse cx="6.700" cy="17.500" rx="2.500" ry="2" fill="currentColor" />
        <ellipse cx="16.700" cy="15.500" rx="2.500" ry="2" fill="currentColor" />
        {muted && <path d="M3.500 3.500l17 17" />}
      </svg>
    </motion.button>
  )
}
