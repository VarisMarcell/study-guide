import AnimationFrame from '../AnimationFrame'
import { tokenMeter } from './text'
import './TokenMeter.css'

/** Three token squares starting at x, with a staggered class so they appear one by one. */
function Tokens({ x, y, kind }: { x: number; y: number; kind: 'in' | 'out' }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x + i * 22}
          y={y}
          width="16"
          height="16"
          rx="3"
          className={`ch01-meter__token ch01-meter__token--${kind} ch01-meter__token--${kind}-${i}`}
        />
      ))}
    </>
  )
}

/**
 * Chapter 1, animation 1 (story #83). Based on Figure 1.1 (p. 2) and the Sonnet 5 row
 * of Table 1.1 (p. 4).
 *
 * Input tokens appear and the input meter fills; then output tokens appear and the
 * output meter fills five times as far. The keyframes start on the finished picture,
 * so the paused first frame (reduced motion) shows everything.
 */
export default function TokenMeter() {
  return (
    <AnimationFrame title={tokenMeter.title} description={tokenMeter.description}>
      <svg className="ch01-meter" viewBox="0 0 400 270">
        <defs>
          <marker
            id="ch01-meter-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="ch01-meter__arrowhead" />
          </marker>
        </defs>

        {/* Row 1: your text → tokenizer → input tokens → model */}
        <rect x="10" y="30" width="56" height="40" rx="4" className="ch01-meter__box" />
        <text x="38" y="88" className="ch01-meter__label">
          your text
        </text>
        <line
          x1="70"
          y1="50"
          x2="88"
          y2="50"
          className="ch01-meter__arrow"
          markerEnd="url(#ch01-meter-arrow)"
        />
        <rect x="92" y="30" width="96" height="40" rx="6" className="ch01-meter__box" />
        <text x="140" y="55" className="ch01-meter__label ch01-meter__label--strong">
          Tokenizer
        </text>
        <line
          x1="192"
          y1="50"
          x2="208"
          y2="50"
          className="ch01-meter__arrow"
          markerEnd="url(#ch01-meter-arrow)"
        />
        <Tokens x={212} y={42} kind="in" />
        <text x="234" y="88" className="ch01-meter__label">
          input tokens
        </text>
        <line
          x1="278"
          y1="50"
          x2="296"
          y2="50"
          className="ch01-meter__arrow"
          markerEnd="url(#ch01-meter-arrow)"
        />
        <rect x="300" y="30" width="90" height="40" rx="6" className="ch01-meter__model" />
        <text x="345" y="55" className="ch01-meter__label ch01-meter__label--on-model">
          Model
        </text>

        {/* Row 2: model → output tokens → its reply */}
        <line x1="345" y1="74" x2="345" y2="114" className="ch01-meter__arrow" />
        <line
          x1="345"
          y1="122"
          x2="282"
          y2="122"
          className="ch01-meter__arrow"
          markerEnd="url(#ch01-meter-arrow)"
        />
        <Tokens x={212} y={114} kind="out" />
        <text x="234" y="160" className="ch01-meter__label">
          output tokens
        </text>
        <line
          x1="206"
          y1="122"
          x2="188"
          y2="122"
          className="ch01-meter__arrow"
          markerEnd="url(#ch01-meter-arrow)"
        />
        <rect x="128" y="102" width="56" height="40" rx="4" className="ch01-meter__box" />
        <text x="156" y="160" className="ch01-meter__label">
          its reply
        </text>

        {/* The two meters */}
        <text x="10" y="196" className="ch01-meter__meter-label">
          Input meter · $2 per million
        </text>
        <rect x="10" y="203" width="380" height="14" rx="3" className="ch01-meter__track" />
        <rect
          x="10"
          y="203"
          width="70"
          height="14"
          rx="3"
          className="ch01-meter__fill ch01-meter__fill--in"
        />

        <text x="10" y="243" className="ch01-meter__meter-label">
          Output meter · $10 per million
        </text>
        <rect x="10" y="250" width="380" height="14" rx="3" className="ch01-meter__track" />
        <rect
          x="10"
          y="250"
          width="350"
          height="14"
          rx="3"
          className="ch01-meter__fill ch01-meter__fill--out"
        />
      </svg>
    </AnimationFrame>
  )
}
