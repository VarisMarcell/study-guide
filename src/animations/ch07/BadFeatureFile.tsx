import AnimationFrame from '../AnimationFrame'
import { badFeatureFile } from './text'
import './BadFeatureFile.css'

type Col = {
  x: number
  head: string
  steps: [string, string][]
  outcome: [string, string]
  ok: boolean
  key: string
}

const W = 124

const COLS: Col[] = [
  {
    x: 8,
    head: 'NEWER (RUST)',
    steps: [
      ['limit check', 'returns an error'],
      ['unwrap', 'panics'],
    ],
    outcome: ['visitors get 500s', 'from 11:28 UTC'],
    ok: false,
    key: 'a',
  },
  {
    x: 138,
    head: 'OLDER PROXY',
    steps: [
      ['no error', 'requests keep going'],
      ['every request', 'scores 0'],
    ],
    outcome: ['sites block', 'their own visitors'],
    ok: false,
    key: 'b',
  },
  {
    x: 268,
    head: 'THE SAFE ANSWER',
    steps: [
      ['limit check', 'returns an error'],
      ['refuse the file', 'and alert'],
    ],
    outcome: ['keeps serving', 'last good file'],
    ok: true,
    key: 'c',
  },
]

/**
 * Chapter 7, animation 1 (story #89). Based on Figures 7.3, 7.7 and 7.16 (pp. 141–156).
 *
 * One oversized feature file reaches three readers: the newer proxy panics, the older one
 * scores everything 0, and a reader that refuses the file keeps serving. Outcomes carry a
 * cross or a check as well as their color. The keyframes start on the finished picture,
 * so the paused first frame (reduced motion) shows all three columns.
 */
export default function BadFeatureFile() {
  return (
    <AnimationFrame title={badFeatureFile.title} description={badFeatureFile.description}>
      <svg className="ch07-bad" viewBox="0 0 400 284">
        <rect x="110" y="6" width="180" height="40" rx="6" className="ch07-bad__file" />
        <text x="200" y="23" className="ch07-bad__label">
          feature file
        </text>
        <text x="200" y="38" className="ch07-bad__sub ch07-bad__sub--bad">
          more than 200 features
        </text>

        {COLS.map((c) => {
          const cx = c.x + W / 2
          return (
            <g key={c.key}>
              <path
                d={`M 200 46 L 200 52 L ${cx} 52 L ${cx} 58`}
                className={`ch07-bad__wire ch07-bad__s-${c.key}0`}
              />
              <text x={cx} y="70" className={`ch07-bad__head ch07-bad__s-${c.key}0`}>
                {c.head}
              </text>
              {c.steps.map(([main, sub], i) => {
                const y = 78 + i * 50
                return (
                  <g key={main} className={`ch07-bad__s-${c.key}${i}`}>
                    <rect x={c.x} y={y} width={W} height="40" rx="6" className="ch07-bad__box" />
                    <text x={cx} y={y + 17} className="ch07-bad__label">
                      {main}
                    </text>
                    <text x={cx} y={y + 32} className="ch07-bad__sub">
                      {sub}
                    </text>
                    <path d={`M ${cx - 4} ${y + 42} l 4 6 l 4 -6 z`} className="ch07-bad__arrow" />
                  </g>
                )
              })}
              <g className={`ch07-bad__s-${c.key}2`}>
                <rect
                  x={c.x}
                  y="178"
                  width={W}
                  height="44"
                  rx="6"
                  className={
                    c.ok ? 'ch07-bad__out ch07-bad__out--ok' : 'ch07-bad__out ch07-bad__out--bad'
                  }
                />
                <circle
                  cx={c.x + 14}
                  cy="193"
                  r="7"
                  className={c.ok ? 'ch07-bad__ok' : 'ch07-bad__no'}
                />
                {c.ok ? (
                  <path d={`M ${c.x + 10.5} 193 l 2.5 2.5 l 4.5 -5`} className="ch07-bad__icon" />
                ) : (
                  <path
                    d={`M ${c.x + 11} 190 l 6 6 M ${c.x + 17} 190 l -6 6`}
                    className="ch07-bad__icon"
                  />
                )}
                <text x={c.x + 26} y="197" className="ch07-bad__out-main">
                  {c.outcome[0]}
                </text>
                <text x={c.x + 26} y="213" className="ch07-bad__out-sub">
                  {c.outcome[1]}
                </text>
              </g>
            </g>
          )
        })}

        <text x="200" y="250" className="ch07-bad__caption ch07-bad__caption--1">
          unwrap turns a working check into a crash
        </text>
        <text x="200" y="250" className="ch07-bad__caption ch07-bad__caption--2">
          0 means &quot;not evaluated&quot;, but a rule reads it as a bot
        </text>
        <text x="200" y="250" className="ch07-bad__caption ch07-bad__caption--3">
          Refuse the bad file loudly, keep the last good one
        </text>
        <text x="200" y="272" className="ch07-bad__note">
          A file your own system generates is still untrusted input.
        </text>
      </svg>
    </AnimationFrame>
  )
}
