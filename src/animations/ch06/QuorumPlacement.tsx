import AnimationFrame from '../AnimationFrame'
import { quorumPlacement } from './text'
import './QuorumPlacement.css'

const SIZE = 36

/** One computer: a box with three lines and dots. Failed computers get a filled box with a cross. */
function Computer({ x, y, failCls }: { x: number; y: number; failCls?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={SIZE} height={SIZE} rx="5" className="ch06-quo__pc" />
      {[11, 18, 25].map((dy) => (
        <g key={dy}>
          <line x1={x + 7} y1={y + dy} x2={x + 22} y2={y + dy} className="ch06-quo__pc-line" />
          <circle cx={x + 28} cy={y + dy} r="1.6" className="ch06-quo__pc-dot" />
        </g>
      ))}
      {failCls && (
        <g className={`ch06-quo__fail ${failCls}`}>
          <rect x={x} y={y} width={SIZE} height={SIZE} rx="5" className="ch06-quo__fail-box" />
          <line x1={x + 10} y1={y + 10} x2={x + 26} y2={y + 26} className="ch06-quo__fail-x" />
          <line x1={x + 26} y1={y + 10} x2={x + 10} y2={y + 26} className="ch06-quo__fail-x" />
        </g>
      )}
    </g>
  )
}

function Result({
  y,
  ok,
  lines,
  cls,
}: {
  y: number
  ok: boolean
  lines: [string, string, string]
  cls: string
}) {
  return (
    <g className={cls}>
      <circle cx="284" cy={y - 4} r="7" className={ok ? 'ch06-quo__ok' : 'ch06-quo__bad'} />
      {ok ? (
        <path d={`M 280.5 ${y - 4} l 2.5 2.5 l 4.5 -5`} className="ch06-quo__icon" />
      ) : (
        <path d={`M 281 ${y - 7} l 6 6 M 287 ${y - 7} l -6 6`} className="ch06-quo__icon" />
      )}
      <text x="296" y={y} className="ch06-quo__res-head">
        {lines[0]}
      </text>
      <text x="296" y={y + 17} className="ch06-quo__res">
        {lines[1]}
      </text>
      <text
        x="296"
        y={y + 32}
        className={`ch06-quo__res ${ok ? 'ch06-quo__res--ok' : 'ch06-quo__res--bad'}`}
      >
        {lines[2]}
      </text>
    </g>
  )
}

/**
 * Chapter 6, animation 1 (story #88). Based on Figures 6.4 and 6.5 (pp. 114–115).
 *
 * Top row: five computers in one building; the building fails and takes three at once,
 * so the quorum is lost. Bottom row: two, two, and one across three zones; zone a fails
 * and three remain. Failure is shown by a filled box with a cross, not by color alone.
 * The keyframes start on the finished picture, so the paused first frame (reduced
 * motion) shows both outcomes.
 */
export default function QuorumPlacement() {
  const top = [24, 70, 116, 162, 208]
  return (
    <AnimationFrame title={quorumPlacement.title} description={quorumPlacement.description}>
      <svg className="ch06-quo" viewBox="0 0 400 262">
        <text x="10" y="16" className="ch06-quo__head ch06-quo__head--bad">
          FIVE IN ONE BUILDING
        </text>
        <rect x="10" y="24" width="256" height="70" rx="8" className="ch06-quo__group" />
        {top.map((x, i) => (
          <Computer key={x} x={x} y={32} failCls={i < 3 ? 'ch06-quo__fail--top' : undefined} />
        ))}
        <text x="138" y="87" className="ch06-quo__small ch06-quo__small--mid">
          one building
        </text>
        <Result
          y={46}
          ok={false}
          lines={['building fails', '2 of 5 left:', 'no quorum']}
          cls="ch06-quo__res--top"
        />

        <text x="10" y="122" className="ch06-quo__head">
          TWO, TWO, AND ONE ACROSS THREE ZONES
        </text>
        {[
          { x: 10, w: 96, label: 'zone a', pcs: [18, 62] },
          { x: 112, w: 96, label: 'zone b', pcs: [120, 164] },
          { x: 214, w: 52, label: 'zone c', pcs: [222] },
        ].map((z) => (
          <g key={z.label}>
            <rect x={z.x} y="130" width={z.w} height="70" rx="8" className="ch06-quo__group" />
            {z.pcs.map((x) => (
              <Computer
                key={x}
                x={x}
                y={138}
                failCls={z.label === 'zone a' ? 'ch06-quo__fail--zone' : undefined}
              />
            ))}
            <text x={z.x + z.w / 2} y="193" className="ch06-quo__small ch06-quo__small--mid">
              {z.label}
            </text>
          </g>
        ))}
        <Result
          y={152}
          ok
          lines={['zone a fails', '3 of 5 left:', 'quorum holds']}
          cls="ch06-quo__res--zone"
        />

        <text x="200" y="230" className="ch06-quo__caption ch06-quo__caption--1">
          Every change needs 3 of 5 to save it
        </text>
        <text x="200" y="230" className="ch06-quo__caption ch06-quo__caption--2">
          One building fails, and three go down together
        </text>
        <text x="200" y="230" className="ch06-quo__caption ch06-quo__caption--3">
          Across three zones, losing one still leaves three
        </text>
        <text x="200" y="252" className="ch06-quo__small ch06-quo__small--mid">
          Copies protect only when they do not share what fails.
        </text>
      </svg>
    </AnimationFrame>
  )
}
