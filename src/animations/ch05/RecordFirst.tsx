import AnimationFrame from '../AnimationFrame'
import { recordFirst } from './text'
import './RecordFirst.css'

function Rerun({ x, y, label, cls }: { x: number; y: number; label: string; cls: string }) {
  return (
    <g className={cls}>
      <circle cx={x} cy={y} r="8" className="ch05-rec__rerun" />
      <path d={`M ${x - 3} ${y - 3} a 4.5 4.5 0 1 0 4 -1.5`} className="ch05-rec__rerun-icon" />
      <text x={x + 14} y={y + 5} className="ch05-rec__text">
        {label}
      </text>
    </g>
  )
}

/**
 * Chapter 5, animation 2 (story #87). Based on Figure 5.3 (p. 93).
 *
 * Top: both copies check, find nothing, and both rerun. Bottom: the first copy records
 * its ID and reruns; the second copy's insert is refused. The keyframes start on the
 * finished picture, so the paused first frame (reduced motion) shows both outcomes.
 */
export default function RecordFirst() {
  return (
    <AnimationFrame title={recordFirst.title} description={recordFirst.description}>
      <svg className="ch05-rec" viewBox="0 0 400 330">
        {/* ── Check, rerun, then record ── */}
        <text x="10" y="16" className="ch05-rec__head ch05-rec__head--bad">
          CHECK, RERUN, THEN RECORD
        </text>
        <text x="10" y="44" className="ch05-rec__text">
          copy 1
        </text>
        <text x="10" y="84" className="ch05-rec__text">
          copy 2
        </text>
        <line x1="62" y1="40" x2="222" y2="40" className="ch05-rec__track" />
        <line x1="62" y1="80" x2="222" y2="80" className="ch05-rec__track" />
        <text x="140" y="64" className="ch05-rec__small ch05-rec__small--mid">
          both check, both find nothing
        </text>
        <Rerun x={236} y={40} label="rerun" cls="ch05-rec__t-rerun-1" />
        <Rerun x={236} y={80} label="second rerun" cls="ch05-rec__t-rerun-2" />

        <text x="330" y="16" className="ch05-rec__head">
          RECORD
        </text>
        <g className="ch05-rec__t-row-1">
          <rect
            x="330"
            y="28"
            width="62"
            height="22"
            className="ch05-rec__row ch05-rec__row--bad"
          />
          <text x="336" y="43" className="ch05-rec__text">
            ID 5f3c
          </text>
        </g>
        <g className="ch05-rec__t-row-2">
          <rect
            x="330"
            y="68"
            width="62"
            height="22"
            className="ch05-rec__row ch05-rec__row--bad"
          />
          <text x="336" y="83" className="ch05-rec__text">
            ID 5f3c
          </text>
        </g>
        <text x="390" y="112" className="ch05-rec__small ch05-rec__small--end ch05-rec__t-note">
          the same ID twice
        </text>

        <line x1="10" y1="132" x2="390" y2="132" className="ch05-rec__divider" />

        {/* ── Record, then rerun ── */}
        <text x="10" y="156" className="ch05-rec__head">
          RECORD, THEN RERUN
        </text>
        <text x="10" y="190" className="ch05-rec__text">
          copy 1
        </text>
        <text x="10" y="240" className="ch05-rec__text">
          copy 2
        </text>
        <line x1="62" y1="186" x2="158" y2="186" className="ch05-rec__track" />
        <line x1="62" y1="236" x2="138" y2="236" className="ch05-rec__track" />

        <text x="164" y="168" className="ch05-rec__head">
          RECORD
        </text>
        <rect x="160" y="175" width="100" height="22" className="ch05-rec__table" />
        <g className="ch05-rec__b-row">
          <text x="170" y="190" className="ch05-rec__text">
            ID 5f3c
          </text>
        </g>
        <text x="210" y="214" className="ch05-rec__small ch05-rec__small--mid">
          one row per ID
        </text>
        <line x1="260" y1="186" x2="280" y2="186" className="ch05-rec__track ch05-rec__b-rerun" />
        <Rerun x={294} y={186} label="rerun" cls="ch05-rec__b-rerun" />

        <g className="ch05-rec__b-refused">
          <circle cx="150" cy="236" r="9" className="ch05-rec__refused" />
          <line x1="144" y1="242" x2="156" y2="230" className="ch05-rec__refused" />
          <text x="166" y="241" className="ch05-rec__text ch05-rec__text--bad">
            refused
          </text>
        </g>

        <circle r="6" className="ch05-rec__token ch05-rec__token--t1" />
        <circle r="6" className="ch05-rec__token ch05-rec__token--t2" />
        <circle r="6" className="ch05-rec__token ch05-rec__token--b1" />
        <circle r="6" className="ch05-rec__token ch05-rec__token--b2" />

        <text x="200" y="300" className="ch05-rec__caption ch05-rec__caption--1">
          Both copies check before either records
        </text>
        <text x="200" y="300" className="ch05-rec__caption ch05-rec__caption--2">
          Record first: the database refuses the second
        </text>
        <text x="200" y="320" className="ch05-rec__small ch05-rec__small--mid">
          a unique constraint does the check as part of the write
        </text>
      </svg>
    </AnimationFrame>
  )
}
