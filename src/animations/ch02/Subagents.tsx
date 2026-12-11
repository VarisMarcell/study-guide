import AnimationFrame from '../AnimationFrame'
import { subagents } from './text'
import './Subagents.css'

const TASKS = ['running tests', 'fetching docs', 'processing logs']
const WIDTH = 116

function SubagentWindow({ i, label }: { i: number; label: string }) {
  const x = 12 + i * 130
  return (
    <g>
      <text x={x + WIDTH / 2} y="30" className="ch02-sub__label">
        {label}
      </text>
      <rect x={x} y="40" width={WIDTH} height="110" rx="6" className="ch02-sub__window" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect
          key={k}
          x={x + 10}
          y={52 + k * 12}
          width={WIDTH - 20 - (k % 3) * 14}
          height="5"
          rx="2"
          className={`ch02-sub__work ch02-sub__work--${k}`}
        />
      ))}
      <rect
        x={x + 10}
        y="128"
        width="40"
        height="12"
        rx="3"
        className="ch02-sub__report ch02-sub__report--box"
      />
      <text x={x + 56} y="139" className="ch02-sub__small">
        report
      </text>

      {/* task goes up, report comes down */}
      <line
        x1={x + 30}
        y1="205"
        x2={x + 30}
        y2="158"
        className="ch02-sub__arrow"
        markerEnd="url(#ch02-sub-arrow)"
      />
      <line
        x1={x + 86}
        y1="155"
        x2={x + 86}
        y2="202"
        className="ch02-sub__arrow ch02-sub__arrow--report"
        markerEnd="url(#ch02-sub-arrow-report)"
      />
    </g>
  )
}

/**
 * Chapter 2, animation 2 (story #84). Based on Figure 2.8 (p. 18).
 *
 * Three subagents work in parallel, each filling a window of its own; only a short
 * report from each lands in the main conversation. The keyframes start on the finished
 * picture, so the paused first frame (reduced motion) shows everything.
 */
export default function Subagents() {
  return (
    <AnimationFrame title={subagents.title} description={subagents.description}>
      <svg className="ch02-sub" viewBox="0 0 400 290">
        <defs>
          <marker
            id="ch02-sub-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="ch02-sub__arrowhead" />
          </marker>
          <marker
            id="ch02-sub-arrow-report"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path
              d="M 0 0 L 10 5 L 0 10 z"
              className="ch02-sub__arrowhead ch02-sub__arrowhead--report"
            />
          </marker>
        </defs>

        {TASKS.map((label, i) => (
          <SubagentWindow key={label} i={i} label={label} />
        ))}

        {/* The main conversation */}
        <rect x="12" y="210" width="376" height="30" rx="6" className="ch02-sub__main" />
        <rect x="18" y="216" width="150" height="18" rx="3" className="ch02-sub__history" />
        <text x="93" y="229" className="ch02-sub__small ch02-sub__small--center">
          your conversation
        </text>
        {[0, 1, 2].map((j) => (
          <rect
            key={j}
            x={176 + j * 44}
            y="216"
            width="38"
            height="18"
            rx="3"
            className={`ch02-sub__report ch02-sub__report--main-${j}`}
          />
        ))}

        <text x="12" y="262" className="ch02-sub__label ch02-sub__label--left">
          The main conversation gains three short reports
        </text>
        <text x="12" y="284" className="ch02-sub__note">
          ↑ the task goes out · ↓ only the report returns
        </text>
      </svg>
    </AnimationFrame>
  )
}
