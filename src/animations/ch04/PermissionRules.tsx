import AnimationFrame from '../AnimationFrame'
import { permissionRules } from './text'
import './PermissionRules.css'

/** The book's rate-quote rules (Figure 4.2, p. 51). */
const LANES = [
  {
    kind: 'ALLOW',
    outcome: 'runs without asking',
    actions: ['edit the rate quote', 'run the test suite'],
  },
  { kind: 'ASK', outcome: 'waits for a person', actions: ['add a dependency', 'push the branch'] },
  {
    kind: 'DENY',
    outcome: 'never runs',
    actions: ['read prod credentials', 'deploy to production'],
  },
]

/**
 * Chapter 4, animation 1 (story #86). Based on Figure 4.2 (p. 51).
 *
 * One action per lane travels along its track: allow runs to the end, ask stops at a
 * person, deny stops at a barrier. The keyframes start on the finished picture, so the
 * paused first frame (reduced motion) shows every outcome.
 */
export default function PermissionRules() {
  return (
    <AnimationFrame title={permissionRules.title} description={permissionRules.description}>
      <svg className="ch04-perm" viewBox="0 0 400 330">
        {LANES.map((lane, i) => {
          const y = 14 + i * 96
          return (
            <g key={lane.kind}>
              <rect x="10" y={y} width="380" height="84" rx="6" className="ch04-perm__lane" />
              <text x="22" y={y + 22} className="ch04-perm__kind">
                {lane.kind}
              </text>
              <text x="378" y={y + 22} className={`ch04-perm__outcome ch04-perm__outcome--${i}`}>
                {lane.outcome}
              </text>
              {lane.actions.map((a, k) => (
                <g key={a}>
                  <rect
                    x={22 + k * 184}
                    y={y + 31}
                    width="172"
                    height="22"
                    rx="4"
                    className="ch04-perm__chip"
                  />
                  <text x={30 + k * 184} y={y + 46} className="ch04-perm__action">
                    {a}
                  </text>
                </g>
              ))}
              <line x1="22" y1={y + 70} x2="378" y2={y + 70} className="ch04-perm__track" />
            </g>
          )
        })}

        {/* allow: a check at the end of the track */}
        <path d="M 370 82 l 5 6 l 10 -12" className="ch04-perm__check ch04-perm__outcome--0" />
        {/* ask: a person the action waits for */}
        <g className="ch04-perm__person">
          <circle cx="206" cy="170" r="5" />
          <path d="M 197 190 q 9 -16 18 0 z" />
        </g>
        {/* deny: a barrier the action cannot pass */}
        <rect x="118" y="264" width="6" height="24" className="ch04-perm__barrier" />

        <circle r="7" className="ch04-perm__token ch04-perm__token--0" />
        <circle r="7" className="ch04-perm__token ch04-perm__token--1" />
        <circle r="7" className="ch04-perm__token ch04-perm__token--2" />

        <text x="200" y="318" className="ch04-perm__caption ch04-perm__caption--1">
          Each action meets its rule before it runs
        </text>
        <text x="200" y="318" className="ch04-perm__caption ch04-perm__caption--2">
          Deny is checked first, then ask, then allow
        </text>
      </svg>
    </AnimationFrame>
  )
}
