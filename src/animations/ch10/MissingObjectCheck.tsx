import AnimationFrame from '../AnimationFrame'
import { missingObjectCheck } from './text'
import './MissingObjectCheck.css'

/**
 * Chapter 10, animation 1 (story #92). Based on Figure 10.5 (p. 229) and the fix in
 * Figure 10.15 (p. 239).
 *
 * Priya's request moves down the left track: the URL changes from 5001 to 5002, the
 * route check passes, the record check is never asked, the query runs and clinic 31's
 * row comes back. Below the line, the clinic in the query turns it into 404 Not Found.
 * The keyframes start on the finished picture, so the paused first frame (reduced
 * motion) shows the whole story.
 */
export default function MissingObjectCheck() {
  return (
    <AnimationFrame title={missingObjectCheck.title} description={missingObjectCheck.description}>
      <svg className="ch10-obj" viewBox="0 0 400 350">
        <text x="10" y="16" className="ch10-obj__head">
          PRIYA, USER 77, CLINIC 12
        </text>

        {/* The request travels down this track. */}
        <line x1="16" y1="40" x2="16" y2="220" className="ch10-obj__track" />

        {/* ── The URL ── */}
        <rect x="28" y="26" width="362" height="28" className="ch10-obj__box" />
        <text x="38" y="45" className="ch10-obj__code ch10-obj__url-old">
          bookings.example/appointments/5001
        </text>
        <text x="38" y="45" className="ch10-obj__code ch10-obj__url-new">
          bookings.example/appointments/<tspan className="ch10-obj__strong">5002</tspan>
        </text>

        {/* ── Route check: passes ── */}
        <rect x="28" y="68" width="362" height="38" className="ch10-obj__box" />
        <text x="38" y="84" className="ch10-obj__small">
          ROUTE CHECK
        </text>
        <text x="38" y="99" className="ch10-obj__text">
          Signed-in clinic user?
        </text>
        <g className="ch10-obj__route-ok">
          <path d="M 300 88 l 5 5 l 9 -10" className="ch10-obj__tick" />
          <text x="320" y="93" className="ch10-obj__text ch10-obj__text--good">
            passes
          </text>
        </g>

        {/* ── Record check: never asked ── */}
        <rect
          x="28"
          y="114"
          width="362"
          height="38"
          className="ch10-obj__box ch10-obj__box--skipped"
        />
        <text x="38" y="130" className="ch10-obj__small">
          RECORD CHECK
        </text>
        <text x="38" y="145" className="ch10-obj__text">
          Row 5002 in clinic 12?
        </text>
        <text
          x="380"
          y="139"
          className="ch10-obj__text ch10-obj__text--bad ch10-obj__end ch10-obj__never"
        >
          never asked
        </text>

        {/* ── The query ── */}
        <rect x="28" y="160" width="362" height="26" className="ch10-obj__box ch10-obj__query" />
        <text x="38" y="177" className="ch10-obj__code">
          SELECT * FROM appointments WHERE id = 5002
        </text>

        {/* ── What came back ── */}
        <g className="ch10-obj__leak">
          <rect
            x="28"
            y="194"
            width="362"
            height="44"
            className="ch10-obj__box ch10-obj__box--bad"
          />
          <text x="38" y="211" className="ch10-obj__text ch10-obj__text--bad">
            Returned to Maple Street Dental (clinic 12)
          </text>
          <text x="38" y="229" className="ch10-obj__code">
            5002 · clinic 31 · patient 914 · 09:30 knee rehab
          </text>
        </g>

        <line x1="10" y1="252" x2="390" y2="252" className="ch10-obj__divider" />

        {/* ── The fix: the clinic in the query ── */}
        <text x="10" y="270" className="ch10-obj__head">
          WITH THE CLINIC IN THE QUERY
        </text>
        <g className="ch10-obj__fix">
          <text x="10" y="290" className="ch10-obj__code">
            … WHERE id = 5002 <tspan className="ch10-obj__strong">AND clinic_id = 12</tspan>
          </text>
        </g>
        <g className="ch10-obj__fix-result">
          <rect
            x="250"
            y="298"
            width="140"
            height="24"
            className="ch10-obj__box ch10-obj__box--good"
          />
          <path d="M 260 309 l 4 4 l 8 -9" className="ch10-obj__tick" />
          <text x="278" y="315" className="ch10-obj__text ch10-obj__text--good">
            404 Not Found
          </text>
          <text x="10" y="315" className="ch10-obj__small">
            12 from her verified token
          </text>
        </g>

        <circle r="6" className="ch10-obj__token" />

        <text x="200" y="342" className="ch10-obj__caption ch10-obj__caption--1">
          Nothing asks whose row 5002 is
        </text>
        <text x="200" y="342" className="ch10-obj__caption ch10-obj__caption--2">
          Check the record, not just the route
        </text>
      </svg>
    </AnimationFrame>
  )
}
