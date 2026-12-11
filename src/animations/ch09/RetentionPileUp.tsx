import AnimationFrame from '../AnimationFrame'
import { retentionPileUp } from './text'
import './RetentionPileUp.css'

const BASE = 230
const PER_ROW = 170 / 30000
const px = (rows: number) => rows * PER_ROW
const YEARS = Array.from({ length: 10 }, (_, i) => {
  const year = i + 1
  const total = 3000 * year
  const current = Math.min(total, 6000)
  return { year, current, former: total - current }
})
const barX = (i: number) => 52 + i * 34

/**
 * Chapter 9, animation 1 (story #91). Based on Figure 9.3 (p. 197).
 *
 * Bars grow one year at a time: current members level off at about 6,000 while former
 * members pile up to 24,000 of 30,000 rows. Former members are hatched as well as
 * colored. The keyframes start on the finished chart, so the paused first frame
 * (reduced motion) shows all ten years.
 */
export default function RetentionPileUp() {
  return (
    <AnimationFrame title={retentionPileUp.title} description={retentionPileUp.description}>
      <svg className="ch09-ret" viewBox="0 0 400 298">
        <defs>
          <pattern id="ch09-ret-hatch" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" className="ch09-ret__hatch-bg" />
            <path d="M -1 1 l 2 -2 M 0 6 l 6 -6 M 5 7 l 2 -2" className="ch09-ret__hatch-line" />
          </pattern>
        </defs>

        <rect x="10" y="10" width="12" height="12" className="ch09-ret__current" />
        <text x="28" y="20" className="ch09-ret__legend">
          current members, always about 6,000
        </text>
        <rect x="10" y="30" width="12" height="12" className="ch09-ret__former" />
        <text x="28" y="40" className="ch09-ret__legend">
          former members whose bank details were kept
        </text>

        {[0, 10000, 20000, 30000].map((v) => (
          <g key={v}>
            <line x1="46" y1={BASE - px(v)} x2="392" y2={BASE - px(v)} className="ch09-ret__grid" />
            <text x="42" y={BASE - px(v) + 4} className="ch09-ret__axis ch09-ret__axis--y">
              {v.toLocaleString('en-US')}
            </text>
          </g>
        ))}

        {YEARS.map(({ year, current, former }, i) => (
          <g key={year} className={`ch09-ret__bar ch09-ret__grow-${14 + i * 5}`}>
            <rect
              x={barX(i)}
              y={BASE - px(current)}
              width="24"
              height={px(current)}
              className="ch09-ret__current"
            />
            {former > 0 && (
              <rect
                x={barX(i)}
                y={BASE - px(current + former)}
                width="24"
                height={px(former)}
                className="ch09-ret__former"
              />
            )}
          </g>
        ))}
        {YEARS.map(({ year }, i) => (
          <text key={year} x={barX(i) + 12} y="246" className="ch09-ret__axis ch09-ret__axis--x">
            {`Y${year}`}
          </text>
        ))}

        <g className="ch09-ret__at-66">
          <text x="54" y="80" className="ch09-ret__callout">
            Year 10: 24,000 of 30,000 rows
          </text>
          <text x="54" y="96" className="ch09-ret__legend">
            belong to former members
          </text>
        </g>

        <text x="200" y="272" className="ch09-ret__caption ch09-ret__caption--1">
          Current members level off at about 6,000
        </text>
        <text x="200" y="272" className="ch09-ret__caption ch09-ret__caption--2">
          Former members keep piling up, 3,000 a year
        </text>
        <text x="200" y="292" className="ch09-ret__note">
          A copy taken in Year 10 holds five times the accounts the center needs.
        </text>
      </svg>
    </AnimationFrame>
  )
}
