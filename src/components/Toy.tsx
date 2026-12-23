import type { ReactNode } from 'react'

/** Little clay toys, lit from the upper left like everything else in the village. */
const Clay = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <radialGradient id={id} cx=".36" cy=".28" r=".85">
    <stop stopColor={from} />
    <stop offset="1" stopColor={to} />
  </radialGradient>
)
const Eyes = ({ y, gap = 8 }: { y: number; gap?: number }) => (
  <>
    <circle cx={50 - gap} cy={y} r="2.600" fill="#2b1a14" />
    <circle cx={50 + gap} cy={y} r="2.600" fill="#2b1a14" />
  </>
)

const TOYS: Record<string, ReactNode> = {
  candy: (
    <>
      <defs>
        <linearGradient id="t-cane" x1="0" x2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#dccbbd" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d="M40 90V34a17 17 0 0 1 34 0v7" stroke="url(#t-cane)" strokeWidth="15" />
        <path d="M40 90V34a17 17 0 0 1 34 0v7" stroke="#c4262f" strokeWidth="15" strokeLinecap="butt" strokeDasharray="8 10" />
        <path d="M36 86V33a20 20 0 0 1 14-18" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" />
      </g>
      <path d="M40 62c-10-10-20-7-19 0s11 7 19 0c10-10 20-7 19 0s-11 7-19 0z" fill="#2f6b45" />
      <path d="M40 62l-8 17M40 62l9 16" stroke="#2f6b45" strokeWidth="5" strokeLinecap="round" />
      <circle cx="40" cy="62" r="5" fill="#3f8259" />
    </>
  ),
  gingerbread: (
    <>
      <defs><Clay id="t-ginger" from="#d9935a" to="#96552c" /></defs>
      <path d="M50 8a18 18 0 0 1 14 29c12-1 22 0 22 8s-10 9-20 9c0 9 11 20 11 29 0 10-13 12-18 3l-9-15-9 15c-5 9-18 7-18-3 0-9 11-20 11-29-10 0-20-1-20-9s10-9 22-8A18 18 0 0 1 50 8z" fill="url(#t-ginger)" stroke="#8a4c27" />
      <g fill="none" stroke="#fff6e6" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round">
        <path d="M43 31q7 6 14 0M20 41q3 4 0 8M80 41q-3 4 0 8M26 78l5 4 4-3 4 5M74 78l-5 4-4-3-4 5" />
      </g>
      <Eyes y={22} gap={6.5} />
      <circle cx="50" cy="47" r="3.500" fill="#c4262f" />
      <circle cx="50" cy="58" r="3.500" fill="#2f6b45" />
    </>
  ),
  teddy: (
    <>
      <defs><Clay id="t-bear" from="#c98f5d" to="#85532f" /></defs>
      <g fill="url(#t-bear)">
        <circle cx="31" cy="17" r="10" /><circle cx="69" cy="17" r="10" />
        <ellipse cx="35" cy="87" rx="13" ry="10" /><ellipse cx="65" cy="87" rx="13" ry="10" />
        <ellipse cx="50" cy="69" rx="24" ry="23" />
        <ellipse cx="25" cy="63" rx="8" ry="14" transform="rotate(28 25 63)" /><ellipse cx="75" cy="63" rx="8" ry="14" transform="rotate(-28 75 63)" />
        <ellipse cx="50" cy="31" rx="25" ry="22" />
      </g>
      <ellipse cx="50" cy="39" rx="11" ry="8.500" fill="#f0d3ae" />
      <ellipse cx="50" cy="35.500" rx="4" ry="3" fill="#2b1a14" />
      <path d="M45 41q5 4 10 0" fill="none" stroke="#2b1a14" strokeWidth="1.800" strokeLinecap="round" />
      <Eyes y={28} gap={11} />
      <path d="M50 55c-9-8-19-6-18 1s11 6 18-1c9-8 19-6 18 1s-11 6-18-1z" fill="#c4262f" />
      <circle cx="50" cy="55" r="4" fill="#e2524f" />
    </>
  ),
  globe: (
    <>
      <defs>
        <radialGradient id="t-glass" cx=".35" cy=".3" r=".8">
          <stop stopColor="#dff0ff" /><stop offset=".6" stopColor="#6d92cc" /><stop offset="1" stopColor="#304b86" />
        </radialGradient>
        <linearGradient id="t-base" x2="0" y2="1"><stop stopColor="#c23a35" /><stop offset="1" stopColor="#7c1a20" /></linearGradient>
      </defs>
      <path d="M22 76h56l6 14q1 4-4 4H20q-5 0-4-4z" fill="url(#t-base)" />
      <circle cx="50" cy="44" r="36" fill="url(#t-glass)" />
      <path d="M18 60q16-8 32-3t32 3a36 36 0 0 1-64 0z" fill="#fff" />
      <path d="M50 22l10 14h-5l9 12h-6l9 12H33l9-12h-6l9-12h-5z" fill="#2f6b45" />
      <path d="M50 14l2.400 5 5.500.7-4 3.800 1 5.500-4.900-2.700-4.900 2.700 1-5.500-4-3.800 5.500-.7z" fill="#ffd257" />
      <g fill="#fff"><circle cx="28" cy="38" r="2" /><circle cx="72" cy="33" r="2.300" /><circle cx="68" cy="50" r="1.700" /><circle cx="33" cy="24" r="1.700" /><circle cx="26" cy="51" r="1.600" /></g>
      <path d="M23 35q5-14 17-19" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  bell: (
    <>
      <defs><Clay id="t-gold" from="#ffe28a" to="#b9791c" /></defs>
      <circle cx="50" cy="85" r="8" fill="#9c6114" />
      <path d="M50 22c21 0 23 19 25 35 1 10 6 14 9 19 2 4-1 6-5 6H21c-4 0-7-2-5-6 3-5 8-9 9-19 2-16 4-35 25-35z" fill="url(#t-gold)" />
      <path d="M22 72h56" stroke="#a86c18" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 58q0-17 8-25" fill="none" stroke="#fff7d6" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 20C38 6 22 8 24 18s17 10 26 2C62 6 78 8 76 18s-17 10-26 2z" fill="#c4262f" />
      <circle cx="50" cy="19" r="6" fill="#e2524f" />
    </>
  ),
  tree: (
    <>
      <defs><Clay id="t-tree" from="#4d8a5f" to="#1f4a34" /></defs>
      <path d="M43 80h14v13H43z" fill="#7a4a2b" />
      <g fill="url(#t-tree)">
        <path d="M50 46c10 14 20 22 34 28 5 3 1 9-5 8-19 4-39 4-58 0-6 1-10-5-5-8 14-6 24-14 34-28z" />
        <path d="M50 28c8 12 16 19 27 25 4 3 1 8-4 7-15 3-31 3-46 0-5 1-8-4-4-7 11-6 19-13 27-25z" />
        <path d="M50 12c6 10 12 15 20 20 4 3 1 7-3 6-11 3-23 3-34 0-4 1-7-3-3-6 8-5 14-10 20-20z" />
      </g>
      <g fill="none" stroke="#f6c552" strokeWidth="3.400" strokeLinecap="round"><path d="M36 38q16 6 28-4M29 60q23 7 43-6M22 81q30 6 56-8" /></g>
      <g fill="#d8392f"><circle cx="43" cy="49" r="3.800" /><circle cx="60" cy="66" r="4" /><circle cx="36" cy="71" r="4" /></g>
      <path d="M50 1l3.600 7.400 8 1.100-5.800 5.700 1.400 8.100-7.200-3.900-7.200 3.900 1.400-8.100-5.800-5.700 8-1.100z" fill="#ffc94f" />
    </>
  ),
  mug: (
    <>
      <defs><Clay id="t-mug" from="#e2574b" to="#8f1c24" /></defs>
      <path d="M70 48c18-5 23 8 17 18-4 7-12 10-20 9" fill="none" stroke="#a82a2c" strokeWidth="8" strokeLinecap="round" />
      <path d="M18 40h56v36c0 11-7 17-17 17H35c-10 0-17-6-17-17z" fill="url(#t-mug)" />
      <ellipse cx="46" cy="40" rx="28" ry="8.500" fill="#f8ead6" />
      <ellipse cx="46" cy="41" rx="23" ry="6" fill="#6b3a22" />
      <g fill="#fffaf0" stroke="#e8d5c4" strokeWidth=".8"><rect x="31" y="31" width="14" height="11" rx="4" transform="rotate(-10 38 36)" /><rect x="47" y="32" width="13" height="10" rx="4" transform="rotate(12 53 37)" /></g>
      <path d="M46 56l2.500 5.500 6 .6-4.500 4 1.300 6-5.300-3.100-5.300 3.100 1.300-6-4.500-4 6-.6z" fill="#fff3dc" />
      <path d="M36 23c-5-6 5-9 0-16M54 23c-5-6 5-9 0-16" fill="none" stroke="#c9b49c" strokeWidth="3.500" strokeLinecap="round" />
    </>
  ),
  mitten: (
    <>
      <defs><Clay id="t-mit" from="#4f8d63" to="#1f4a34" /></defs>
      <path d="M28 66V34c0-17 9-26 22-26s22 9 22 26v3c6-7 18-4 17 5-1 8-11 14-17 24z" fill="url(#t-mit)" />
      <rect x="22" y="64" width="54" height="24" rx="11" fill="#f8ead6" />
      <path d="M34 68v16M44 68v16M54 68v16M64 68v16" stroke="#dcc6ac" strokeWidth="3" strokeLinecap="round" />
      <g stroke="#fff6e6" strokeWidth="3.600" strokeLinecap="round"><path d="M49 24v24M38.600 30l20.800 12M59.400 30l-20.800 12" /></g>
    </>
  ),
  star: (
    <>
      <defs><Clay id="t-star" from="#ffe08a" to="#d98f22" /></defs>
      <path d="M50 9l12.500 25 27.500 4-20 19.500 5 27.500-25-13-25 13 5-27.500L10 38l27.500-4z" fill="url(#t-star)" stroke="#e5a336" strokeWidth="8" strokeLinejoin="round" />
      <path d="M50 9l12.500 25 27.500 4-20 19.500 5 27.500-25-13-25 13 5-27.500L10 38l27.500-4z" fill="url(#t-star)" />
      <path d="M50 14v38L28 80M50 52L15 40" fill="none" stroke="#fff1bd" strokeOpacity=".7" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  candle: (
    <>
      <defs>
        <linearGradient id="t-wax"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#dcc5ae" /></linearGradient>
        <radialGradient id="t-halo"><stop stopColor="#ffe08a" stopOpacity=".9" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="50" cy="20" r="22" fill="url(#t-halo)" />
      <rect x="40" y="35" width="20" height="46" rx="5" fill="url(#t-wax)" />
      <path d="M50 36v-7" stroke="#4a2f22" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M50 6c8 9 9 14 7 19-3 6-11 6-14 0-2-5-1-10 7-19z" fill="#f7a02c" /><path d="M50 15c4 5 4 8 3 10-2 3-5 3-6 0-1-2-1-5 3-10z" fill="#fff0b8" />
      <path d="M50 80c-12-13-27-11-36-5 5 1 6 4 6 8 8-3 11 1 14 5 5-3 10-4 16-4zM50 80c12-13 27-11 36-5-5 1-6 4-6 8-8-3-11 1-14 5-5-3-10-4-16-4z" fill="#2f6b45" />
      <g fill="#c4262f"><circle cx="43" cy="81" r="6" /><circle cx="57" cy="81" r="6" /><circle cx="50" cy="88" r="6" /></g>
    </>
  ),
  robin: (
    <>
      <defs><Clay id="t-bird" from="#a9805f" to="#64452f" /><Clay id="t-breast" from="#f0693f" to="#b8311f" /></defs>
      <path d="M42 84v9M57 84v9" stroke="#5b3a22" strokeWidth="4" strokeLinecap="round" />
      <path d="M76 58l18-7-5 17z" fill="#64452f" />
      <ellipse cx="50" cy="54" rx="33" ry="34" fill="url(#t-bird)" />
      <ellipse cx="46" cy="62" rx="23" ry="25" fill="#f3e4cf" />
      <path d="M46 34c18 0 23 12 22 23s-12 15-22 15-22-5-22-15 4-23 22-23z" fill="url(#t-breast)" />
      <path d="M40 45l6 9 6-9z" fill="#e9a23a" />
      <circle cx="35" cy="42" r="3" fill="#2b1a14" /><circle cx="58" cy="42" r="3" fill="#2b1a14" />
      <path d="M24 29q23-14 50 1Q66 5 41 9 27 12 24 29z" fill="#2f6b45" />
      <path d="M22 30q26-13 54 1" fill="none" stroke="#fff6e6" strokeWidth="7" strokeLinecap="round" />
      <circle cx="42" cy="8" r="6" fill="#fff6e6" />
    </>
  ),
}

export default function Toy({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {TOYS[kind]}
    </svg>
  )
}
