import AnimationFrame from '../AnimationFrame'
import { shortLivedCredential } from './text'
import './ShortLivedCredential.css'

const steps = [
  { x: 10, line1: 'release.yml', line2: 'asks GitHub' },
  { x: 106, line1: 'identity token', line2: 'signed by GitHub' },
  { x: 202, line1: 'npm checks', line2: 'repo, workflow' },
  { x: 298, line1: 'short-lived', line2: 'credential' },
]

/**
 * Chapter 11, animation 2 (story #93). Based on Figure 11.17 (p. 281) and the text
 * on pp. 280–281.
 *
 * Top: NPM_TOKEN is stored in the repository's secrets and reaches every job; its
 * timeline runs on until someone revokes it. Bottom: trusted publishing, step by
 * step, ending in a credential whose timeline stops after minutes. The keyframes
 * start on the finished picture, so the paused first frame (reduced motion) shows
 * both timelines.
 */
export default function ShortLivedCredential() {
  return (
    <AnimationFrame
      title={shortLivedCredential.title}
      description={shortLivedCredential.description}
    >
      <svg className="ch11-cred" viewBox="0 0 400 330">
        {/* ── Stored token ── */}
        <text x="10" y="16" className="ch11-cred__head">
          STORED TOKEN
        </text>
        <rect x="10" y="26" width="140" height="44" rx="6" className="ch11-cred__box" />
        <text x="80" y="45" className="ch11-cred__text ch11-cred__mid ch11-cred__bold">
          NPM_TOKEN
        </text>
        <text x="80" y="61" className="ch11-cred__small ch11-cred__mid">
          in repository secrets
        </text>
        <line x1="150" y1="48" x2="200" y2="48" className="ch11-cred__track" />
        <rect x="200" y="26" width="190" height="44" rx="6" className="ch11-cred__box" />
        <text x="295" y="45" className="ch11-cred__text ch11-cred__mid">
          every job, test job too
        </text>
        <text x="295" y="61" className="ch11-cred__small ch11-cred__mid">
          any package can read it
        </text>
        <circle r="6" className="ch11-cred__token" />

        <rect
          x="10"
          y="84"
          width="380"
          height="10"
          className="ch11-cred__bar ch11-cred__bar--long"
        />
        <text x="10" y="112" className="ch11-cred__small">
          works until someone revokes it
        </text>
        <text x="390" y="112" className="ch11-cred__bad ch11-cred__end ch11-cred__still">
          a copy still works
        </text>

        <line x1="10" y1="128" x2="390" y2="128" className="ch11-cred__divider" />

        {/* ── Trusted publishing ── */}
        <text x="10" y="150" className="ch11-cred__head">
          TRUSTED PUBLISHING
        </text>
        {steps.map((step, i) => (
          <g key={step.line1} className={`ch11-cred__step ch11-cred__step--${i + 1}`}>
            <rect
              x={step.x}
              y="160"
              width="90"
              height="44"
              rx="6"
              className={i === 3 ? 'ch11-cred__box ch11-cred__box--cred' : 'ch11-cred__box'}
            />
            <text x={step.x + 45} y="179" className="ch11-cred__step-text ch11-cred__mid">
              {step.line1}
            </text>
            <text x={step.x + 45} y="195" className="ch11-cred__tiny ch11-cred__mid">
              {step.line2}
            </text>
            {i > 0 && (
              <text x={step.x - 3} y="187" className="ch11-cred__arrow ch11-cred__mid">
                ›
              </text>
            )}
          </g>
        ))}

        <rect
          x="10"
          y="218"
          width="76"
          height="10"
          className="ch11-cred__bar ch11-cred__bar--short"
        />
        <g className="ch11-cred__expired">
          <circle cx="100" cy="223" r="8" className="ch11-cred__refused" />
          <line x1="95" y1="228" x2="105" y2="218" className="ch11-cred__refused" />
          <text x="114" y="228" className="ch11-cred__bad">
            expired
          </text>
        </g>
        <text x="10" y="246" className="ch11-cred__small">
          works for one publish, lasts only minutes
        </text>

        <text x="200" y="290" className="ch11-cred__caption">
          Nothing is stored in the repository
        </text>
        <text x="200" y="312" className="ch11-cred__small ch11-cred__mid">
          The release job proves where it runs instead of holding a secret.
        </text>
      </svg>
    </AnimationFrame>
  )
}
