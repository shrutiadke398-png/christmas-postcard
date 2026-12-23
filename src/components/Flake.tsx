/** Clay snowflakes, sculpted and lit to match the illustration by tools/build_flakes.py. */
import f1 from '../assets/flake-1.webp'
import f2 from '../assets/flake-2.webp'
import f3 from '../assets/flake-3.webp'
import f4 from '../assets/flake-4.webp'
import f5 from '../assets/flake-5.webp'
import f6 from '../assets/flake-6.webp'

const ART = [f1, f2, f3, f4, f5, f6]
export const DESIGNS = ART.length

export default function Flake({ design }: { design: number }) {
  return <img className="flake-art" src={ART[design % DESIGNS]} width="256" height="256" alt="" draggable={false} />
}
