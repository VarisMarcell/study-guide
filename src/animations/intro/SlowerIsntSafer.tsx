import type { CSSProperties } from 'react'
import AnimationFrame from '../AnimationFrame'
import { slowerIsntSafer } from './text'
import './SlowerIsntSafer.css'

/** Negative delays spread the changes out, so the paused first frame shows a full lane. */
const delay = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` })

function Change({ y, flawed = false }: { y: number; flawed?: boolean }) {
  return flawed ? (
    <rect
      x="28"
      y={y - 7}
      width="14"
      height="14"
      transform={`rotate(45 35 ${y})`}
      className="intro-slower__change intro-slower__change--flawed"
    />
  ) : (
    <rect x="28" y={y - 7} width="14" height="14" rx="2" className="intro-slower__change" />
  )
}

/**
 * Introduction, animation 2 (story #80). Based on the "slower isn't safer" argument,
 * book pp. ix–x.
 */
export default function SlowerIsntSafer() {
  return (
    <AnimationFrame title={slowerIsntSafer.title} description={slowerIsntSafer.description}>
      <svg className="intro-slower" viewBox="0 0 400 240">
        {/* Slower lane: no gates */}
        <text x="20" y="40" className="intro-slower__lane-label">
          Slower, no gates
        </text>
        <line x1="20" y1="75" x2="325" y2="75" className="intro-slower__lane" />
        <rect x="325" y="55" width="70" height="40" rx="6" className="intro-slower__prod" />
        <text x="360" y="79" className="intro-slower__prod-label">
          Production
        </text>
        <text x="20" y="112" className="intro-slower__note">
          Fewer ship, and the flaw still gets through
        </text>

        <g className="intro-slower__slow" style={delay(0)}>
          <Change y={75} />
        </g>
        <g className="intro-slower__slow" style={delay(-6)}>
          <Change y={75} flawed />
        </g>

        {/* Fast lane: gates */}
        <text x="20" y="145" className="intro-slower__lane-label">
          Fast, through gates
        </text>
        <line x1="20" y1="180" x2="325" y2="180" className="intro-slower__lane" />
        <rect x="250" y="162" width="8" height="36" className="intro-slower__gate" />
        <text x="254" y="157" className="intro-slower__gate-label">
          gates
        </text>
        <rect x="325" y="160" width="70" height="40" rx="6" className="intro-slower__prod" />
        <text x="360" y="184" className="intro-slower__prod-label">
          Production
        </text>
        <text x="20" y="232" className="intro-slower__note">
          More ship, and the gates stop the flaw
        </text>

        {[0, -2.4, -6, -8.4, -10.8].map((seconds) => (
          <g key={seconds} className="intro-slower__fast" style={delay(seconds)}>
            <Change y={180} />
          </g>
        ))}
        <g className="intro-slower__fast-flawed" style={delay(-3.6)}>
          <Change y={180} flawed />
        </g>
      </svg>
    </AnimationFrame>
  )
}
