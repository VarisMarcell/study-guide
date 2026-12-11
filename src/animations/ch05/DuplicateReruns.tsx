import AnimationFrame from '../AnimationFrame'
import { duplicateReruns } from './text'
import './DuplicateReruns.css'

type Step = {
  x: number
  y: number
  w: number
  h?: number
  lines: string[]
  dup?: boolean
  cls: string
}

/** The two rows of Figure 5.1 (p. 91). */
const STEPS: Step[] = [
  { x: 10, y: 28, w: 112, lines: ['workflow fails'], cls: 'a0' },
  { x: 142, y: 28, w: 122, lines: ['completion event'], cls: 'a1' },
  { x: 284, y: 28, w: 106, lines: ['one rerun'], cls: 'a2' },
  { x: 10, y: 108, w: 112, h: 72, lines: ['workflow fails', 'as jobs shut down'], cls: 'b0' },
  { x: 142, y: 108, w: 122, lines: ['completion event'], cls: 'b1' },
  { x: 142, y: 150, w: 122, lines: ['a second copy'], dup: true, cls: 'b2' },
  { x: 284, y: 108, w: 106, lines: ['rerun'], cls: 'b3' },
  { x: 284, y: 150, w: 106, lines: ['second rerun'], dup: true, cls: 'b4' },
]

/**
 * Chapter 5, animation 1 (story #87). Based on Figure 5.1 (p. 91), the CircleCI incident.
 *
 * The top row builds one failure into one rerun; the bottom row builds the same failure
 * into two events and two reruns. Duplicates have a thick dashed border as well as their
 * color. The keyframes start on the finished picture, so the paused first frame (reduced
 * motion) shows both rows and the total.
 */
export default function DuplicateReruns() {
  return (
    <AnimationFrame title={duplicateReruns.title} description={duplicateReruns.description}>
      <svg className="ch05-dup" viewBox="0 0 400 300">
        <text x="10" y="18" className="ch05-dup__head">
          WHAT SHOULD HAPPEN
        </text>
        <text x="10" y="98" className="ch05-dup__head">
          WHAT HAPPENED AFTER THE CHANGE
        </text>

        {STEPS.map((s) => {
          const h = s.h ?? 30
          return (
            <g key={s.cls} className={`ch05-dup__step ch05-dup__step--${s.cls}`}>
              <rect
                x={s.x}
                y={s.y}
                width={s.w}
                height={h}
                rx="6"
                className={`ch05-dup__box${s.dup ? ' ch05-dup__box--dup' : ''}`}
              />
              {s.lines.map((line, i) => (
                <text
                  key={line}
                  x={s.x + s.w / 2}
                  y={s.y + h / 2 + 4 + (i - (s.lines.length - 1) / 2) * 16}
                  className={`ch05-dup__label${i > 0 ? ' ch05-dup__label--sub' : ''}`}
                >
                  {line}
                </text>
              ))}
            </g>
          )
        })}

        {/* arrows: top row, then the fork in the bottom row */}
        <g className="ch05-dup__arrows">
          <line x1="122" y1="43" x2="140" y2="43" className="ch05-dup__step--a1" />
          <line x1="264" y1="43" x2="282" y2="43" className="ch05-dup__step--a2" />
          <line x1="122" y1="144" x2="140" y2="123" className="ch05-dup__step--b1" />
          <line x1="122" y1="144" x2="140" y2="165" className="ch05-dup__step--b2" />
          <line x1="264" y1="123" x2="282" y2="123" className="ch05-dup__step--b3" />
          <line x1="264" y1="165" x2="282" y2="165" className="ch05-dup__step--b4" />
        </g>

        <g className="ch05-dup__total">
          <rect x="10" y="198" width="380" height="44" rx="6" className="ch05-dup__total-box" />
          <text x="24" y="227" className="ch05-dup__total-num">
            33,135
          </text>
          <text x="112" y="225" className="ch05-dup__total-text">
            duplicate workflows in 38 projects
          </text>
        </g>

        <text x="200" y="272" className="ch05-dup__caption ch05-dup__caption--1">
          One failure, one event, one rerun
        </text>
        <text x="200" y="272" className="ch05-dup__caption ch05-dup__caption--2">
          A race published the event twice
        </text>
        <text x="200" y="272" className="ch05-dup__caption ch05-dup__caption--3">
          Every copy started another rerun
        </text>
        <text x="200" y="292" className="ch05-dup__note">
          A rerun that fails the same way can publish copies of its own.
        </text>
      </svg>
    </AnimationFrame>
  )
}
