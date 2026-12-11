import AnimationFrame from '../AnimationFrame'
import { replicaLag } from './text'
import './ReplicaLag.css'

const LOG = ['5,116', '5,117', '5,118', '5,119', '5,120', '5,121', '5,122', '5,123']
const STEP = 47
const logX = (i: number) => 14 + i * STEP
const DROP = 4 // index of change 5,120

function Table({ x, title }: { x: number; title: string }) {
  return (
    <g>
      <rect x={x} y="24" width="160" height="22" className="ch06-lag__th" />
      <text x={x + 8} y="39" className="ch06-lag__th-text">
        {title}
      </text>
      <rect x={x} y="46" width="160" height="48" className="ch06-lag__table" />
      <line x1={x} y1="70" x2={x + 160} y2="70" className="ch06-lag__rule" />
      <text x={x + 8} y="63" className="ch06-lag__mono">
        CPTR-212
      </text>
    </g>
  )
}

/**
 * Chapter 6, animation 2 (story #88). Based on Figures 6.11 and 6.13 (pp. 122, 124).
 *
 * Top: the drop is saved on the primary, but the lagging replica still lists the class.
 * Bottom: the two replicas' progress through the primary's log; only the one past change
 * 5,120 may answer. The keyframes start on the finished picture, so the paused first
 * frame (reduced motion) shows the problem and the fix.
 */
export default function ReplicaLag() {
  const dropX = logX(DROP) + 21
  return (
    <AnimationFrame title={replicaLag.title} description={replicaLag.description}>
      <svg className="ch06-lag" viewBox="0 0 400 340">
        <text x="10" y="16" className="ch06-lag__head">
          ONE STUDENT&apos;S SCHEDULE, TWO COPIES
        </text>

        <Table x={10} title="PRIMARY" />
        <text x="18" y="87" className="ch06-lag__mono">
          CPTR-495
        </text>
        <g className="ch06-lag__dropped">
          <line x1="16" y1="83" x2="84" y2="83" className="ch06-lag__strike" />
          <text x="164" y="87" className="ch06-lag__bad ch06-lag__end">
            dropped
          </text>
        </g>
        <text x="90" y="112" className="ch06-lag__small ch06-lag__mid">
          the drop is saved here
        </text>

        <line x1="172" y1="58" x2="222" y2="58" className="ch06-lag__later" />
        <path d="M 222 54 l 6 4 l -6 4 z" className="ch06-lag__arrowhead" />
        <text x="198" y="51" className="ch06-lag__small ch06-lag__mid">
          later
        </text>

        <Table x={230} title="REPLICA" />
        <text x="238" y="87" className="ch06-lag__mono ch06-lag__mono--bad">
          CPTR-495
        </text>
        <text x="384" y="87" className="ch06-lag__bad ch06-lag__end ch06-lag__not-yet">
          not yet removed
        </text>
        <g className="ch06-lag__reload">
          <rect x="230" y="100" width="160" height="20" rx="4" className="ch06-lag__warn-box" />
          <text x="310" y="114" className="ch06-lag__bad ch06-lag__mid">
            a reload still lists it
          </text>
        </g>

        <line x1="10" y1="134" x2="390" y2="134" className="ch06-lag__divider" />

        <text x="10" y="156" className="ch06-lag__head">
          THE DROP IS CHANGE 5,120 IN THE LOG
        </text>
        {LOG.map((n, i) => (
          <g key={n}>
            <rect
              x={logX(i)}
              y="166"
              width="42"
              height="24"
              rx="4"
              className={`ch06-lag__entry${i === DROP ? ' ch06-lag__entry--drop' : ''}`}
            />
            <text
              x={logX(i) + 21}
              y="182"
              className={`ch06-lag__entry-text${i === DROP ? ' ch06-lag__entry-text--drop' : ''}`}
            >
              {n}
            </text>
          </g>
        ))}

        <g className="ch06-lag__mark">
          {/* broken around the replica A label so the line never crosses text */}
          <line x1={dropX} y1="196" x2={dropX} y2="238" />
          <line x1={dropX} y1="258" x2={dropX} y2="300" />
        </g>

        <text x="14" y="214" className="ch06-lag__label">
          replica A
        </text>
        <rect
          x="14"
          y="222"
          width={logX(6) + 42 - 14}
          height="12"
          rx="6"
          className="ch06-lag__bar ch06-lag__bar--a"
        />
        <text x="14" y="252" className="ch06-lag__good ch06-lag__label-a">
          has applied 5,122: read the schedule here
        </text>

        <text x="14" y="276" className="ch06-lag__label">
          replica B
        </text>
        <rect
          x="14"
          y="284"
          width={logX(1) + 42 - 14}
          height="12"
          rx="6"
          className="ch06-lag__bar ch06-lag__bar--b"
        />
        <text x="14" y="314" className="ch06-lag__bad ch06-lag__label-b">
          has applied 5,117: wait, or read elsewhere
        </text>

        <text x="200" y="334" className="ch06-lag__caption ch06-lag__caption--1">
          The replica has not received the drop yet
        </text>
        <text x="200" y="334" className="ch06-lag__caption ch06-lag__caption--2">
          Read only from a replica past change 5,120
        </text>
      </svg>
    </AnimationFrame>
  )
}
