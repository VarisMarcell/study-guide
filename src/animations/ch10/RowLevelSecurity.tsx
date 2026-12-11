import AnimationFrame from '../AnimationFrame'
import { rowLevelSecurity } from './text'
import './RowLevelSecurity.css'

const chips = [
  { id: 5001, clinic: 12 },
  { id: 5002, clinic: 31 },
  { id: 5003, clinic: 12 },
  { id: 5004, clinic: 31 },
]

/** Query box, policy box and result box for one lane, joined by a dashed track. */
function Lane({ y, policy }: { y: number; policy: string }) {
  return (
    <>
      <line x1="120" y1={y + 20} x2="280" y2={y + 20} className="ch10-rls__track" />
      <rect x="10" y={y} width="110" height="40" className="ch10-rls__box" />
      <text x="16" y={y + 17} className="ch10-rls__code">
        SELECT id, reason
      </text>
      <text x="16" y={y + 31} className="ch10-rls__code">
        FROM appointments
      </text>
      <rect x="150" y={y} width="100" height="40" className="ch10-rls__box ch10-rls__policy" />
      <text x="200" y={y + 16} className="ch10-rls__small ch10-rls__mid">
        POLICY
      </text>
      <text x="200" y={y + 31} className="ch10-rls__code ch10-rls__mid">
        {policy}
      </text>
      <rect x="280" y={y} width="110" height="40" className="ch10-rls__box" />
    </>
  )
}

/**
 * Chapter 10, animation 2 (story #92). Based on Figure 10.17 (p. 241) and the text
 * after it on what happens when no clinic is set.
 *
 * Top: Priya's request sets clinic 12, its query passes through the policy and only
 * clinic 12's rows come out. Bottom: a request that sets no clinic stops at the policy
 * with an error and gets no rows. The tokens are drawn before the boxes, so they pass
 * under the policy box. The keyframes start on the finished picture, so the paused
 * first frame (reduced motion) shows both outcomes.
 */
export default function RowLevelSecurity() {
  return (
    <AnimationFrame title={rowLevelSecurity.title} description={rowLevelSecurity.description}>
      <svg className="ch10-rls" viewBox="0 0 400 350">
        {/* ── The shared table and its policy ── */}
        <text x="10" y="16" className="ch10-rls__head">
          POLICY ON APPOINTMENTS
        </text>
        <text x="10" y="33" className="ch10-rls__code">
          clinic_id = current_setting(&apos;app.clinic_id&apos;)::int
        </text>
        {chips.map(({ id, clinic }, i) => (
          <g key={id}>
            <rect x={10 + i * 96} y="42" width="92" height="22" className="ch10-rls__chip" />
            <text x={16 + i * 96} y="57" className="ch10-rls__text">
              <tspan className="ch10-rls__strong">{id}</tspan> clinic {clinic}
            </text>
          </g>
        ))}
        <text x="200" y="80" className="ch10-rls__note ch10-rls__mid">
          clinics 12 and 31 share one table
        </text>

        <line x1="10" y1="90" x2="390" y2="90" className="ch10-rls__divider" />

        {/* ── Priya's request: clinic 12 set ── */}
        <text x="10" y="108" className="ch10-rls__head">
          PRIYA’S REQUEST
        </text>
        <text x="10" y="124" className="ch10-rls__code">
          set_config(&apos;app.clinic_id&apos;, &apos;12&apos;, true)
        </text>
        <circle r="6" className="ch10-rls__token ch10-rls__token--top" />
        <Lane y={134} policy="clinic_id = 12" />
        <text x="288" y="151" className="ch10-rls__text ch10-rls__row-1">
          <tspan className="ch10-rls__strong">5001</tspan> cleaning
        </text>
        <text x="288" y="167" className="ch10-rls__text ch10-rls__row-2">
          <tspan className="ch10-rls__strong">5003</tspan> crown fitting
        </text>
        <text x="200" y="192" className="ch10-rls__note ch10-rls__mid ch10-rls__top-note">
          clinic 31’s 5002 and 5004 left out, with no error
        </text>

        <line x1="10" y1="204" x2="390" y2="204" className="ch10-rls__divider" />

        {/* ── A request that sets no clinic ── */}
        <text x="10" y="222" className="ch10-rls__head">
          A REQUEST THAT SETS NO CLINIC
        </text>
        <text x="10" y="238" className="ch10-rls__code">
          app.clinic_id: not set
        </text>
        <circle r="6" className="ch10-rls__token ch10-rls__token--bottom" />
        <Lane y={248} policy="clinic_id = ?" />
        <g className="ch10-rls__error">
          <circle cx="298" cy="262" r="7" className="ch10-rls__refused" />
          <line x1="293" y1="267" x2="303" y2="257" className="ch10-rls__refused" />
          <text x="310" y="267" className="ch10-rls__text ch10-rls__text--bad">
            error
          </text>
        </g>
        <text x="288" y="282" className="ch10-rls__text ch10-rls__no-rows">
          no rows
        </text>
        <text
          x="200"
          y="306"
          className="ch10-rls__text ch10-rls__text--good ch10-rls__mid ch10-rls__closed"
        >
          Fails closed: no clinic’s rows leak
        </text>

        <text x="200" y="330" className="ch10-rls__caption ch10-rls__caption--1">
          The policy filters a query with no WHERE
        </text>
        <text x="200" y="330" className="ch10-rls__caption ch10-rls__caption--2">
          No clinic set: an error, not every row
        </text>
        <text x="200" y="346" className="ch10-rls__note ch10-rls__mid">
          only once row-level security is turned on for the table
        </text>
      </svg>
    </AnimationFrame>
  )
}
