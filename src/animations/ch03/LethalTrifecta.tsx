import AnimationFrame from '../AnimationFrame'
import { lethalTrifecta } from './text'
import './LethalTrifecta.css'

/**
 * Chapter 3, animation 2 (story #85). Based on Figure 3.6 (p. 38).
 *
 * The agent gains private data, untrusted content and external communication one at a
 * time; with all three, a planted instruction gets the data sent out. The keyframes start
 * on the finished picture, so the paused first frame (reduced motion) shows everything.
 */
export default function LethalTrifecta() {
  return (
    <AnimationFrame title={lethalTrifecta.title} description={lethalTrifecta.description}>
      <svg className="ch03-tri" viewBox="0 0 400 340">
        {/* The three capabilities, each linked to the agent in turn */}
        <g className="ch03-tri__cap ch03-tri__cap--data">
          <text x="200" y="18" className="ch03-tri__label">
            private data
          </text>
          <circle cx="200" cy="50" r="24" className="ch03-tri__node" />
          <text x="200" y="55" className="ch03-tri__icon">
            DB
          </text>
          <line x1="200" y1="74" x2="200" y2="140" pathLength={1} className="ch03-tri__link" />
        </g>
        <g className="ch03-tri__cap ch03-tri__cap--content">
          <circle cx="70" cy="220" r="24" className="ch03-tri__node" />
          <text x="70" y="225" className="ch03-tri__icon">
            doc
          </text>
          <text x="10" y="264" className="ch03-tri__label ch03-tri__label--start">
            untrusted content
          </text>
          <line x1="91" y1="209" x2="165" y2="172" pathLength={1} className="ch03-tri__link" />
        </g>
        <g className="ch03-tri__cap ch03-tri__cap--out">
          <circle cx="330" cy="220" r="24" className="ch03-tri__node" />
          <text x="330" y="225" className="ch03-tri__icon">
            ➤
          </text>
          <text x="390" y="264" className="ch03-tri__label ch03-tri__label--end">
            external communication
          </text>
          <line x1="309" y1="209" x2="235" y2="172" pathLength={1} className="ch03-tri__link" />
        </g>

        <rect x="165" y="140" width="70" height="40" rx="6" className="ch03-tri__agent" />
        <text x="200" y="165" className="ch03-tri__label">
          agent
        </text>

        <text x="200" y="204" className="ch03-tri__warning">
          ⚠ all three in one agent
        </text>

        {/* The attack: an instruction rides in, the data rides out */}
        <circle r="7" className="ch03-tri__planted" />
        <rect x="-7" y="-7" width="14" height="14" className="ch03-tri__data" />
        <text x="390" y="290" className="ch03-tri__leak">
          → your data leaves
        </text>

        <text x="200" y="326" className="ch03-tri__caption ch03-tri__caption--1">
          Each capability alone looks harmless
        </text>
        <text x="200" y="326" className="ch03-tri__caption ch03-tri__caption--2">
          Together, all three are in one agent
        </text>
        <text x="200" y="326" className="ch03-tri__caption ch03-tri__caption--3">
          A planted instruction sends the data out
        </text>
        <text x="200" y="326" className="ch03-tri__caption ch03-tri__caption--4">
          Rule: never give one agent all three
        </text>
      </svg>
    </AnimationFrame>
  )
}
