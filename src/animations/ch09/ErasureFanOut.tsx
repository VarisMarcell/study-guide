import AnimationFrame from '../AnimationFrame'
import { erasureFanOut } from './text'
import './ErasureFanOut.css'

type Step = { n: number; name: string; status: string; ok: boolean | null; t: number }

/** Figure 9.6: one job, four systems, no shared commit. */
const STEPS: Step[] = [
  { n: 1, name: 'database', status: 'fields cleared', ok: true, t: 14 },
  { n: 2, name: 'cache', status: 'entry deleted', ok: true, t: 18 },
  { n: 3, name: 'search index', status: 'crashed', ok: false, t: 22 },
  { n: 4, name: 'warehouse', status: 'never reached', ok: null, t: 26 },
]

/**
 * Figure 9.13: one row per system. `attempts` lists [count, from %] in order; the row
 * turns done at `done` %. Every class name carries its own timing (at-, gone-, mid-),
 * and ErasureFanOut.css has one rule per timing.
 */
const ROWS = [
  { system: 'database', done: 40, attempts: [[1, 40]] },
  { system: 'cache', done: 44, attempts: [[1, 44]] },
  {
    system: 'search_index',
    done: 70,
    attempts: [
      [1, 48],
      [2, 62],
      [3, 70],
    ],
  },
  { system: 'warehouse', done: 52, attempts: [[1, 52]] },
  { system: 'payment_co', done: 56, attempts: [[1, 56]] },
]

const BOX_W = 91
const ROW_Y = (i: number) => 172 + i * 22

/** Visible from `from` until `to` (or to the end, when it is the last state). */
function windowClass(from: number, to: number | null) {
  return to === null ? `ch09-fan__at-${from}` : `ch09-fan__mid-${from}-${to}`
}

/**
 * Chapter 9, animation 2 (story #91). Based on Figures 9.6 and 9.13 (pp. 201, 208).
 *
 * Top: a single job half-erases member 2291. Bottom: erasure request 77 records one row
 * per system and retries the search index until it is done. Statuses are words as well
 * as colors, and step results carry a check or a cross. The keyframes start on the
 * finished picture, so the paused first frame (reduced motion) shows the closed request.
 */
export default function ErasureFanOut() {
  return (
    <AnimationFrame title={erasureFanOut.title} description={erasureFanOut.description}>
      <svg className="ch09-fan" viewBox="0 0 400 332">
        <text x="10" y="16" className="ch09-fan__head ch09-fan__head--bad">
          ONE DELETION JOB, NO SHARED COMMIT
        </text>
        {STEPS.map((s, i) => {
          const x = 10 + i * (BOX_W + 5)
          return (
            <g key={s.n} className={`ch09-fan__at-${s.t}`}>
              <rect
                x={x}
                y="24"
                width={BOX_W}
                height="58"
                rx="6"
                className={`ch09-fan__step${s.ok === false ? ' ch09-fan__step--bad' : ''}${s.ok === null ? ' ch09-fan__step--skipped' : ''}`}
              />
              {/* number badge top-left, result icon top-right, then name and status */}
              <circle cx={x + 14} cy="38" r="8" className="ch09-fan__num" />
              <text x={x + 14} y="42" className="ch09-fan__num-text">
                {s.n}
              </text>
              <text x={x + 8} y="62" className="ch09-fan__label">
                {s.name}
              </text>
              <text x={x + 8} y="76" className="ch09-fan__small">
                {s.status}
              </text>
              {s.ok !== null && (
                <g>
                  <circle
                    cx={x + BOX_W - 14}
                    cy="38"
                    r="7"
                    className={s.ok ? 'ch09-fan__ok' : 'ch09-fan__no'}
                  />
                  <path
                    d={
                      s.ok
                        ? `M ${x + BOX_W - 17.5} 38 l 2.5 2.5 l 4.5 -5`
                        : `M ${x + BOX_W - 17} 35 l 6 6 M ${x + BOX_W - 11} 35 l -6 6`
                    }
                    className="ch09-fan__icon"
                  />
                </g>
              )}
            </g>
          )
        })}
        <text x="10" y="100" className="ch09-fan__bad ch09-fan__at-30">
          Staff search still finds member 2291.
        </text>

        <line x1="10" y1="113" x2="390" y2="113" className="ch09-fan__divider" />

        <text x="10" y="132" className="ch09-fan__head">
          ERASURE REQUEST 77, MEMBER 2291
        </text>
        <rect x="10" y="140" width="240" height="20" className="ch09-fan__th" />
        <text x="18" y="154" className="ch09-fan__th-text">
          system
        </text>
        <text x="124" y="154" className="ch09-fan__th-text">
          status
        </text>
        <text x="196" y="154" className="ch09-fan__th-text">
          attempts
        </text>
        <rect x="10" y="160" width="240" height="110" className="ch09-fan__table" />
        <rect
          x="11"
          y={ROW_Y(2) - 15}
          width="238"
          height="22"
          className="ch09-fan__pending-bg ch09-fan__mid-48-70"
        />
        {ROWS.map((r, i) => (
          <g key={r.system}>
            <text x="18" y={ROW_Y(i)} className="ch09-fan__mono">
              {r.system}
            </text>
            <text
              x="124"
              y={ROW_Y(i)}
              className={`ch09-fan__mono ch09-fan__pending ch09-fan__gone-${r.done}`}
            >
              pending
            </text>
            <text
              x="124"
              y={ROW_Y(i)}
              className={`ch09-fan__mono ch09-fan__done ch09-fan__at-${r.done}`}
            >
              done
            </text>
            <text
              x="196"
              y={ROW_Y(i)}
              className={`ch09-fan__mono ch09-fan__gone-${r.attempts[0][1]}`}
            >
              0
            </text>
            {r.attempts.map(([count, from], k) => (
              <text
                key={count}
                x="196"
                y={ROW_Y(i)}
                className={`ch09-fan__mono ${windowClass(from, r.attempts[k + 1]?.[1] ?? null)}`}
              >
                {count}
              </text>
            ))}
          </g>
        ))}

        <rect x="262" y="140" width="130" height="92" rx="6" className="ch09-fan__worker" />
        <text x="272" y="158" className="ch09-fan__label">
          Worker per system
        </text>
        {['1. delete its copy', '2. mark its row done', '3. on failure, retry'].map((line, i) => (
          <text key={line} x="272" y={178 + i * 18} className="ch09-fan__small">
            {line}
          </text>
        ))}
        <g className="ch09-fan__at-76">
          <rect x="262" y="240" width="130" height="30" rx="6" className="ch09-fan__closed" />
          <text x="327" y="259" className="ch09-fan__good ch09-fan__mid-text">
            request 77 closes
          </text>
        </g>

        <text x="200" y="300" className="ch09-fan__caption ch09-fan__caption--1">
          A crash leaves the member half erased
        </text>
        <text x="200" y="300" className="ch09-fan__caption ch09-fan__caption--2">
          One row per copy, retried until every row is done
        </text>
        <text x="200" y="320" className="ch09-fan__note">
          A retry that finds nothing left to delete counts as success.
        </text>
      </svg>
    </AnimationFrame>
  )
}
