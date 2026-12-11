import AnimationFrame from '../AnimationFrame'
import { expandContract } from './text'
import './ExpandContract.css'

interface Step {
  n: number
  title: [string, string]
  grade: string | null
  finalGrade: string
  reads: string
  writes: string
}

// The six steps of Figure 8.10 (p. 174). grade is null once the column is dropped.
const STEPS: Step[] = [
  {
    n: 1,
    title: ['Add the', 'empty column'],
    grade: 'A-',
    finalGrade: 'NULL',
    reads: 'grade',
    writes: 'grade',
  },
  {
    n: 2,
    title: ['Write to', 'both'],
    grade: 'A-',
    finalGrade: 'NULL',
    reads: 'grade',
    writes: 'both',
  },
  {
    n: 3,
    title: ['Backfill', 'old rows'],
    grade: 'A-',
    finalGrade: 'A-',
    reads: 'grade',
    writes: 'both',
  },
  {
    n: 4,
    title: ['Read the', 'new column'],
    grade: 'A-',
    finalGrade: 'A-',
    reads: 'final_grade',
    writes: 'both',
  },
  {
    n: 5,
    title: ['Stop using', 'the old one'],
    grade: 'A-',
    finalGrade: 'A-',
    reads: 'final_grade',
    writes: 'final_grade',
  },
  {
    n: 6,
    title: ['Drop the', 'old column'],
    grade: null,
    finalGrade: 'A-',
    reads: 'final_grade',
    writes: 'final_grade',
  },
]

const CELL_W = 124
const CELL_H = 130
const origin = (n: number) => ({
  x: 8 + ((n - 1) % 3) * 130,
  y: 44 + Math.floor((n - 1) / 3) * 160,
})

function StepPanel({ step }: { step: Step }) {
  const { x, y } = origin(step.n)
  const last = step.n === 6
  return (
    <g className={`ch08-ec__step ch08-ec__step--${step.n}`}>
      <rect
        x={x}
        y={y}
        width={CELL_W}
        height={CELL_H}
        rx="6"
        className={last ? 'ch08-ec__cell ch08-ec__cell--final' : 'ch08-ec__cell'}
      />
      <circle cx={x + 13} cy={y + 15} r="9" className="ch08-ec__badge" />
      <text x={x + 13} y={y + 19} className="ch08-ec__badge-text">
        {step.n}
      </text>
      <text x={x + 27} y={y + 14} className="ch08-ec__title">
        {step.title[0]}
      </text>
      <text x={x + 27} y={y + 27} className="ch08-ec__title">
        {step.title[1]}
      </text>

      {/* The row: grade | final_grade */}
      {step.grade !== null && (
        <>
          <text x={x + 8} y={y + 45} className="ch08-ec__col">
            grade
          </text>
          <rect x={x + 6} y={y + 50} width="40" height="20" className="ch08-ec__value" />
          <text x={x + 12} y={y + 64} className="ch08-ec__text">
            {step.grade}
          </text>
        </>
      )}
      <text x={x + 52} y={y + 45} className="ch08-ec__col">
        final_grade
      </text>
      <rect x={x + 50} y={y + 50} width="68" height="20" className="ch08-ec__value" />
      <text
        x={x + 56}
        y={y + 64}
        className={
          step.n === 3
            ? 'ch08-ec__text ch08-ec__filled'
            : step.finalGrade === 'NULL'
              ? 'ch08-ec__text ch08-ec__text--muted'
              : 'ch08-ec__text'
        }
      >
        {step.finalGrade}
      </text>
      {step.n === 3 && (
        <text x={x + 56} y={y + 64} className="ch08-ec__text ch08-ec__text--muted ch08-ec__empty">
          NULL
        </text>
      )}

      <text x={x + 8} y={y + 88} className="ch08-ec__code">
        reads {step.reads}
      </text>
      <text x={x + 8} y={y + 101} className="ch08-ec__code">
        writes {step.writes}
      </text>

      {last ? (
        <g className="ch08-ec__status ch08-ec__status--final">
          <line x1={x + 9} y1={y + 113} x2={x + 17} y2={y + 121} />
          <line x1={x + 17} y1={y + 113} x2={x + 9} y2={y + 121} />
          <text x={x + 23} y={y + 121}>
            cannot be undone
          </text>
        </g>
      ) : (
        <g className="ch08-ec__status">
          <path d={`M ${x + 17} ${y + 121} a 5 5 0 1 0 -8 -4 M ${x + 7} ${y + 113} l 2 4 l 4 -2`} />
          <text x={x + 23} y={y + 121}>
            can go back a step
          </text>
        </g>
      )}
    </g>
  )
}

function Phase({ x, y, width, label }: { x: number; y: number; width: number; label: string }) {
  return (
    <g className="ch08-ec__phase">
      <path d={`M ${x} ${y + 4} v -4 h ${width} v 4`} className="ch08-ec__bracket" />
      <text x={x + width / 2} y={y - 4} className="ch08-ec__phase-text">
        {label}
      </text>
    </g>
  )
}

/**
 * Chapter 8, animation 1 (story #90). Based on Figure 8.10 (p. 174).
 *
 * Six panels show student 4417's row as grade is renamed to final_grade. While playing,
 * a highlight walks through the steps and the backfill copies the A- across. The
 * keyframes start on the finished picture, so the paused first frame (reduced motion)
 * shows all six steps.
 */
export default function ExpandContract() {
  const s3 = origin(3)
  return (
    <AnimationFrame title={expandContract.title} description={expandContract.description}>
      <svg className="ch08-ec" viewBox="0 0 400 366">
        <text x="10" y="14" className="ch08-ec__head">
          STUDENT 4417&apos;S ROW AT EACH STEP
        </text>

        <Phase x={8} y={36} width={254} label="EXPAND" />
        <Phase x={268} y={36} width={124} label="MOVE" />
        <Phase x={8} y={196} width={254} label="MOVE" />
        <Phase x={268} y={196} width={124} label="CONTRACT" />

        {STEPS.map((step) => (
          <StepPanel key={step.n} step={step} />
        ))}

        {/* The backfill: A- travels from grade to final_grade in step 3. */}
        <text x={s3.x + 12} y={s3.y + 64} className="ch08-ec__text ch08-ec__copy">
          A-
        </text>

        <rect width={CELL_W} height={CELL_H} rx="6" className="ch08-ec__highlight" />

        <text x="200" y="356" className="ch08-ec__caption">
          Each phase ships on its own; only the drop is one-way
        </text>
      </svg>
    </AnimationFrame>
  )
}
