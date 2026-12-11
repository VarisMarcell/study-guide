import AnimationFrame from '../AnimationFrame'
import { cacheLoop } from './text'
import './CacheLoop.css'

const UNIT = 75 // width of one step's new tokens
const LEFT = 70 // where the bars start

function Step({ n }: { n: number }) {
  const y = 12 + (n - 1) * 34
  const cached = (n - 1) * UNIT
  return (
    <g className={`ch01-cache__step ch01-cache__step--${n}`}>
      <text x="10" y={y + 17} className="ch01-cache__step-label">
        step {n}
      </text>
      {cached > 0 && (
        <>
          <rect x={LEFT} y={y} width={cached} height="24" rx="3" className="ch01-cache__cached" />
          <text x={LEFT + cached / 2} y={y + 17} className="ch01-cache__in-bar">
            {n === 4 ? 'read from cache' : 'cache'}
          </text>
        </>
      )}
      <rect x={LEFT + cached} y={y} width={UNIT} height="24" rx="3" className="ch01-cache__new" />
      <text
        x={LEFT + cached + UNIT / 2}
        y={y + 17}
        className="ch01-cache__in-bar ch01-cache__in-bar--new"
      >
        new
      </text>
    </g>
  )
}

/**
 * Chapter 1, animation 2 (story #83). Based on Figure 1.3 (p. 5) and Figure 1.5 (p. 7).
 *
 * Steps of an agent loop appear one by one, each re-sending everything before it (read
 * from the cache) plus one new piece. Then the book's priced afternoon fills in. The
 * keyframes start on the finished picture, so the paused first frame shows everything.
 */
export default function CacheLoop() {
  return (
    <AnimationFrame title={cacheLoop.title} description={cacheLoop.description}>
      <svg className="ch01-cache" viewBox="0 0 400 300">
        {[1, 2, 3, 4].map((n) => (
          <Step key={n} n={n} />
        ))}

        {/* Legend: words as well as color */}
        <rect x="10" y="150" width="16" height="16" rx="3" className="ch01-cache__cached" />
        <text x="34" y="163" className="ch01-cache__legend">
          repeated prefix: a tenth of the input price
        </text>
        <rect x="10" y="174" width="16" height="16" rx="3" className="ch01-cache__new" />
        <text x="34" y="187" className="ch01-cache__legend">
          new tokens: full price
        </text>

        {/* Figure 1.5: the same 50-step afternoon on Sonnet 5 */}
        <text x="10" y="222" className="ch01-cache__heading">
          A 50-step afternoon on Sonnet 5
        </text>
        <text x="10" y="252" className="ch01-cache__legend">
          no cache
        </text>
        <rect
          x="110"
          y="238"
          width="220"
          height="20"
          rx="3"
          className="ch01-cache__cost ch01-cache__cost--full"
        />
        <text x="336" y="253" className="ch01-cache__amount">
          $10.50
        </text>
        <text x="10" y="284" className="ch01-cache__legend">
          90% cached
        </text>
        <rect
          x="110"
          y="270"
          width="56"
          height="20"
          rx="3"
          className="ch01-cache__cost ch01-cache__cost--cached"
        />
        <text x="172" y="285" className="ch01-cache__amount">
          $2.65
        </text>
      </svg>
    </AnimationFrame>
  )
}
