import AnimationFrame from '../AnimationFrame'
import { nPlusOne } from './text'
import './NPlusOne.css'

// One bar per trip to the database, each one starting after the one before it.
const bar = (left: number, i: number) => ({ x: left + 5 * i, y: 34 + 6 * i })
const INSTRUCTORS = 30

/**
 * Chapter 8, animation 2 (story #90). Based on Figure 8.16 (p. 180).
 *
 * Left: one query for the sections, then one per instructor, 31 trips. Right: the
 * sections, then all 30 instructors in one query, 2 trips. While playing, the left bars
 * appear one at a time; the right side is done after its second. The keyframes start
 * on the finished picture, so the paused first frame (reduced motion) shows both totals.
 */
export default function NPlusOne() {
  const left = Array.from({ length: INSTRUCTORS + 1 }, (_, i) => bar(14, i))
  const right = [bar(214, 0), bar(214, 1)]
  return (
    <AnimationFrame title={nPlusOne.title} description={nPlusOne.description}>
      <svg className="ch08-n1" viewBox="0 0 400 300">
        <line x1="200" y1="6" x2="200" y2="258" className="ch08-n1__divider" />

        {/* ── One query per instructor ── */}
        <text x="10" y="18" className="ch08-n1__head ch08-n1__head--bad">
          ONE QUERY PER INSTRUCTOR
        </text>
        {left.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y}
            width="5"
            height="4"
            className="ch08-n1__bar ch08-n1__bar--bad"
          />
        ))}
        <text x="26" y="39" className="ch08-n1__code">
          SELECT sections
        </text>
        <text x="92" y="82" className="ch08-n1__small">
          then one query for
        </text>
        <text x="92" y="94" className="ch08-n1__small">
          each of 30 instructors
        </text>
        {/* Covers the 30 instructor bars, then uncovers them one trip at a time. */}
        <rect x="12" y="39" width="172" height="180" className="ch08-n1__cover" />
        <g className="ch08-n1__total-left">
          <text x="100" y="246" className="ch08-n1__total ch08-n1__total--bad">
            31 trips
          </text>
        </g>

        {/* ── Loaded together ── */}
        <text x="210" y="18" className="ch08-n1__head">
          LOADED TOGETHER
        </text>
        <rect
          x={right[0].x}
          y={right[0].y}
          width="5"
          height="4"
          className="ch08-n1__bar ch08-n1__bar--good"
        />
        <text x="226" y="39" className="ch08-n1__code">
          SELECT sections
        </text>
        <g className="ch08-n1__second">
          <rect
            x={right[1].x}
            y={right[1].y}
            width="5"
            height="4"
            className="ch08-n1__bar ch08-n1__bar--good"
          />
          <text x="231" y="51" className="ch08-n1__code">
            SELECT instructors
          </text>
          <text x="231" y="63" className="ch08-n1__code">
            WHERE id IN (the 30 ids)
          </text>
        </g>
        <g className="ch08-n1__total-right">
          <text x="300" y="246" className="ch08-n1__total ch08-n1__total--good">
            2 trips
          </text>
        </g>

        <text x="200" y="274" className="ch08-n1__small ch08-n1__small--mid">
          each bar is one trip to the database, in the order they run
        </text>
        <text x="200" y="294" className="ch08-n1__caption">
          The same page and the same data, in 31 trips or in 2
        </text>
      </svg>
    </AnimationFrame>
  )
}
