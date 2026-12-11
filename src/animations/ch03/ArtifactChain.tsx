import AnimationFrame from '../AnimationFrame'
import { artifactChain } from './text'
import './ArtifactChain.css'

/** The chain for the book's order-history example (Figure 3.1, p. 33). */
const CHAIN = [
  { kind: 'Idea', text: 'Orders as a spreadsheet, please' },
  { kind: 'Epic', text: 'Export order history' },
  { kind: 'Story', text: 'Download my order history' },
  { kind: 'Criteria', text: 'Opens in Excel; every order included' },
  { kind: 'Design record', text: 'ADR 1: background jobs for exports' },
  { kind: 'Plan', text: 'Files, steps and how to verify' },
]

function Card({ i, kind, text }: { i: number; kind: string; text: string }) {
  const y = 10 + i * 42
  return (
    <g className={`ch03-chain__card ch03-chain__card--${i}`}>
      <rect x="10" y={y} width="380" height="34" rx="6" className="ch03-chain__box" />
      <text x="22" y={y + 21} className="ch03-chain__kind">
        {kind}
      </text>
      <text x="132" y={y + 21} className="ch03-chain__text">
        {text}
      </text>
      {/* reviewed: a drawn check mark */}
      <path d={`M 364 ${y + 17} l 5 6 l 10 -12`} className="ch03-chain__check" />
    </g>
  )
}

/**
 * Chapter 3, animation 1 (story #85). Based on Figures 3.1 and 3.2 (pp. 33–34) and the
 * cost argument on p. 42.
 *
 * Each artifact appears and is checked off before the next; the code comes only after
 * the plan is approved. The keyframes start on the finished picture, so the paused first
 * frame (reduced motion) shows the whole chain.
 */
export default function ArtifactChain() {
  return (
    <AnimationFrame title={artifactChain.title} description={artifactChain.description}>
      <svg className="ch03-chain" viewBox="0 0 400 360">
        {CHAIN.map((c, i) => (
          <Card key={c.kind} i={i} kind={c.kind} text={c.text} />
        ))}

        <g className="ch03-chain__gate">
          <line x1="10" y1="276" x2="390" y2="276" className="ch03-chain__gate-line" />
          <text x="200" y="271" className="ch03-chain__gate-label">
            you approve the plan
          </text>
        </g>

        <g className="ch03-chain__code">
          <rect
            x="10"
            y="284"
            width="380"
            height="34"
            rx="6"
            className="ch03-chain__box ch03-chain__box--code"
          />
          <text x="22" y="305" className="ch03-chain__kind ch03-chain__kind--code">
            Code
          </text>
          <text x="132" y="305" className="ch03-chain__text ch03-chain__text--code">
            Written last, from the plan
          </text>
        </g>

        <text x="200" y="346" className="ch03-chain__caption ch03-chain__caption--1">
          Each artifact is reviewed before the next
        </text>
        <text x="200" y="346" className="ch03-chain__caption ch03-chain__caption--2">
          A mistake in the plan: rewrite a page
        </text>
        <text x="200" y="346" className="ch03-chain__caption ch03-chain__caption--3">
          The same mistake in code: redo code and tests
        </text>
      </svg>
    </AnimationFrame>
  )
}
