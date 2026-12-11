import AnimationFrame from '../AnimationFrame'
import { mutationTesting } from './text'
import './MutationTesting.css'

/** The four mutants of Figure 4.6 (p. 55); only >= survives. */
const MUTANTS = [
  { op: '<', killed: true },
  { op: '>=', killed: false },
  { op: '==', killed: true },
  { op: '<=', killed: true },
]

/**
 * Chapter 4, animation 2 (story #86). Based on Figures 4.6 and 4.7 (p. 55).
 *
 * Four mutants of one comparison go through the test suite; three are killed and one
 * survives. Killed is a filled circle with a cross and survived a hollow ring, so the
 * result never rests on color alone. The keyframes start on the finished picture, so the
 * paused first frame (reduced motion) shows every result and the score.
 */
export default function MutationTesting() {
  return (
    <AnimationFrame title={mutationTesting.title} description={mutationTesting.description}>
      <svg className="ch04-mut" viewBox="0 0 400 330">
        <text x="10" y="24" className="ch04-mut__head">
          ORIGINAL
        </text>
        <rect
          x="90"
          y="8"
          width="160"
          height="26"
          rx="5"
          className="ch04-mut__box ch04-mut__box--orig"
        />
        <text x="100" y="26" className="ch04-mut__code">
          if dim <tspan className="ch04-mut__op">&gt;</tspan> weight:
        </text>

        <text x="10" y="56" className="ch04-mut__head">
          MUTANTS
        </text>
        <text x="270" y="56" className="ch04-mut__head">
          RESULT
        </text>

        <rect x="170" y="64" width="72" height="172" rx="6" className="ch04-mut__suite" />
        <text x="206" y="142" className="ch04-mut__suite-label">
          run
        </text>
        <text x="206" y="158" className="ch04-mut__suite-label">
          every
        </text>
        <text x="206" y="174" className="ch04-mut__suite-label">
          test
        </text>

        {MUTANTS.map((m, k) => {
          const y = 66 + k * 44
          return (
            <g key={m.op}>
              <g className={`ch04-mut__mutant ch04-mut__mutant--${k}`}>
                <rect
                  x="10"
                  y={y}
                  width="146"
                  height="30"
                  rx="5"
                  className={`ch04-mut__box${m.killed ? '' : ' ch04-mut__box--survivor'}`}
                />
                <text x="20" y={y + 20} className="ch04-mut__code">
                  dim <tspan className="ch04-mut__op">{m.op}</tspan> weight
                </text>
                <line x1="156" y1={y + 15} x2="168" y2={y + 15} className="ch04-mut__arrow" />
              </g>
              <g className={`ch04-mut__result ch04-mut__result--${k}`}>
                <line x1="242" y1={y + 15} x2="262" y2={y + 15} className="ch04-mut__arrow" />
                {m.killed ? (
                  <>
                    <circle cx="276" cy={y + 15} r="9" className="ch04-mut__killed" />
                    <path
                      d={`M 272 ${y + 11} l 8 8 M 280 ${y + 11} l -8 8`}
                      className="ch04-mut__cross"
                    />
                  </>
                ) : (
                  <circle cx="276" cy={y + 15} r="8" className="ch04-mut__survived" />
                )}
                <text
                  x="292"
                  y={y + 20}
                  className={`ch04-mut__verdict${m.killed ? '' : ' ch04-mut__verdict--survived'}`}
                >
                  {m.killed ? 'killed' : 'survived'}
                </text>
              </g>
            </g>
          )
        })}

        <g className="ch04-mut__score">
          <text x="10" y="270" className="ch04-mut__head">
            MUTATION SCORE
          </text>
          <text x="10" y="294" className="ch04-mut__score-value">
            3 of 4 mutants killed
          </text>
        </g>

        <text x="200" y="320" className="ch04-mut__caption ch04-mut__caption--1">
          Each mutant is the code with one small bug
        </text>
        <text x="200" y="320" className="ch04-mut__caption ch04-mut__caption--2">
          Killed: a test failed. Survived: every test passed
        </text>
        <text x="200" y="320" className="ch04-mut__caption ch04-mut__caption--3">
          The survivor is a bug no test would catch
        </text>
      </svg>
    </AnimationFrame>
  )
}
