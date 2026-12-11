import AnimationFrame from '../AnimationFrame'
import { stranglerFig } from './text'
import './StranglerFig.css'

const FEATURES = ['search', 'enroll', 'billing', 'grades']
const ROW_Y = (i: number) => 96 + i * 28
/** Chip slots: a 2 x 2 grid inside each system box. */
const SLOT = (i: number, top: number) => ({
  x: 276 + (i % 2) * 58,
  y: top + Math.floor(i / 2) * 24,
})
const NEW_TOP = 56
const OLD_TOP = 152
/** search, enroll and billing move; grades has not moved yet. */
const MOVES = [true, true, true, false]

function Chip({ i, top, cls }: { i: number; top: number; cls: string }) {
  const { x, y } = SLOT(i, top)
  return (
    <g className={cls}>
      <rect x={x} y={y} width="52" height="18" rx="4" className="ch07-fig__chip" />
      <text x={x + 26} y={y + 13} className="ch07-fig__chip-text">
        {FEATURES[i]}
      </text>
    </g>
  )
}

/**
 * Chapter 7, animation 2 (story #89). Based on Figure 7.14 (p. 154).
 *
 * A facade routes each feature to the old or the new system. Three features move across
 * one at a time; grades stays behind. Routes to the new system are solid and routes to the
 * old one dashed, and each ends at a labeled box, so color is never the only signal. The
 * keyframes start on the finished picture, so the paused first frame (reduced motion)
 * shows the migration partway through.
 */
export default function StranglerFig() {
  return (
    <AnimationFrame title={stranglerFig.title} description={stranglerFig.description}>
      <svg className="ch07-fig" viewBox="0 0 400 270">
        <text x="8" y="16" className="ch07-fig__head">
          ONE INTERFACE, TWO SYSTEMS BEHIND IT
        </text>

        <rect x="8" y="104" width="70" height="44" rx="6" className="ch07-fig__box" />
        <text x="43" y="130" className="ch07-fig__label">
          customers
        </text>
        <line x1="78" y1="126" x2="94" y2="126" className="ch07-fig__arrow-line" />
        <path d="M 94 122 l 6 4 l -6 4 z" className="ch07-fig__arrowhead" />

        <rect x="100" y="30" width="110" height="176" rx="8" className="ch07-fig__facade" />
        <text x="155" y="52" className="ch07-fig__label">
          facade
        </text>
        <text x="155" y="68" className="ch07-fig__sub">
          routes requests
        </text>
        {FEATURES.map((f, i) => (
          <text key={f} x="112" y={ROW_Y(i) + 4} className="ch07-fig__feature">
            {f}
          </text>
        ))}

        {FEATURES.map((f, i) => (
          <g key={f}>
            <path
              d={`M 210 ${ROW_Y(i)} L 270 ${OLD_TOP + 14}`}
              className={`ch07-fig__route ch07-fig__route--old${MOVES[i] ? ` ch07-fig__gone-${i}` : ''}`}
            />
            {MOVES[i] && (
              <path
                d={`M 210 ${ROW_Y(i)} L 270 ${NEW_TOP + 14}`}
                className={`ch07-fig__route ch07-fig__route--new ch07-fig__at-${i}`}
              />
            )}
          </g>
        ))}

        <rect
          x="270"
          y="30"
          width="122"
          height="78"
          rx="8"
          className="ch07-fig__box ch07-fig__box--new"
        />
        <text x="331" y="48" className="ch07-fig__label">
          new system
        </text>
        <rect x="270" y="126" width="122" height="78" rx="8" className="ch07-fig__box" />
        <text x="331" y="144" className="ch07-fig__label">
          old system
        </text>
        {FEATURES.map((f, i) => (
          <g key={f}>
            {MOVES[i] && <Chip i={i} top={NEW_TOP} cls={`ch07-fig__at-${i}`} />}
            <Chip i={i} top={OLD_TOP} cls={MOVES[i] ? `ch07-fig__gone-${i}` : ''} />
          </g>
        ))}

        <text x="200" y="236" className="ch07-fig__caption ch07-fig__caption--1">
          Every request goes through the facade
        </text>
        <text x="200" y="236" className="ch07-fig__caption ch07-fig__caption--2">
          Features move to the new system one at a time
        </text>
        <text x="200" y="236" className="ch07-fig__caption ch07-fig__caption--3">
          Customers see the same contract the whole time
        </text>
        <text x="200" y="258" className="ch07-fig__note">
          grades has not moved yet, so its route still goes to the old system
        </text>
      </svg>
    </AnimationFrame>
  )
}
