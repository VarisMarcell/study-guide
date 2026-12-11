import AnimationFrame from '../AnimationFrame'
import { movedTag } from './text'
import './MovedTag.css'

function Commit({
  x,
  y,
  w,
  label,
  bad,
}: {
  x: number
  y: number
  w: number
  label: string
  bad?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height="28"
        rx="6"
        className={`ch11-tag__commit${bad ? ' ch11-tag__commit--bad' : ''}`}
      />
      <text
        x={x + w / 2}
        y={y + 18}
        className={`ch11-tag__label${bad ? ' ch11-tag__label--bad' : ''}`}
      >
        {label}
      </text>
    </g>
  )
}

/**
 * Chapter 11, animation 2 (story #93). Based on Figure 11.11 (p. 272).
 *
 * The tag's pointer swings from the good commit to 0e58ed8 on March 14, 2025; the commit
 * hash's pointer never moves. The pointer that moved is dashed before and solid after,
 * and every box is labeled, so color is never the only signal. The keyframes start on the
 * finished picture, so the paused first frame (reduced motion) shows both outcomes.
 */
export default function MovedTag() {
  return (
    <AnimationFrame title={movedTag.title} description={movedTag.description}>
      <svg className="ch11-tag" viewBox="0 0 400 304">
        <text x="10" y="16" className="ch11-tag__head ch11-tag__head--bad">
          NAMED BY TAG
        </text>
        <rect x="10" y="24" width="380" height="24" rx="4" className="ch11-tag__code" />
        <text x="20" y="40" className="ch11-tag__mono">
          uses: tj-actions/changed-files@v44.5.1
        </text>

        <path
          d="M 110 48 L 110 80"
          className="ch11-tag__ptr ch11-tag__ptr--old ch11-tag__gone-40"
        />
        <path d="M 110 48 L 110 80" className="ch11-tag__ptr ch11-tag__ptr--was ch11-tag__at-40" />
        <text x="116" y="68" className="ch11-tag__small">
          before Mar 14
        </text>
        <path
          d="M 110 48 C 110 64, 300 60, 300 80"
          className="ch11-tag__ptr ch11-tag__ptr--bad ch11-tag__at-40"
        />
        <text x="306" y="68" className="ch11-tag__small ch11-tag__at-40">
          after Mar 14
        </text>
        <Commit x={40} y={80} w={140} label="good commit" />
        <g className="ch11-tag__at-36">
          <Commit x={220} y={80} w={160} label="0e58ed8, malicious" bad />
        </g>
        <text x="390" y="128" className="ch11-tag__bad ch11-tag__end ch11-tag__at-48">
          next run: the runner&apos;s secrets go into the public log
        </text>

        <line x1="10" y1="142" x2="390" y2="142" className="ch11-tag__divider" />

        <text x="10" y="164" className="ch11-tag__head">
          NAMED BY COMMIT HASH
        </text>
        <rect x="10" y="172" width="380" height="24" rx="4" className="ch11-tag__code" />
        <text x="20" y="188" className="ch11-tag__mono">
          uses: tj-actions/changed-files@&lt;commit hash&gt;
        </text>
        <path d="M 110 196 L 110 226" className="ch11-tag__ptr ch11-tag__ptr--good" />
        <text x="116" y="214" className="ch11-tag__small">
          always
        </text>
        <Commit x={40} y={226} w={140} label="good commit" />
        <g className="ch11-tag__at-56">
          <text x="200" y="238" className="ch11-tag__good">
            Moving every tag in the project
          </text>
          <text x="200" y="252" className="ch11-tag__good">
            changed nothing here.
          </text>
        </g>

        <text x="200" y="284" className="ch11-tag__caption ch11-tag__caption--1">
          A tag is a label its owner can move
        </text>
        <text x="200" y="284" className="ch11-tag__caption ch11-tag__caption--2">
          Mar 14, 2025: the tag was moved to 0e58ed8
        </text>
        <text x="200" y="284" className="ch11-tag__caption ch11-tag__caption--3">
          A commit hash names one commit, always
        </text>
      </svg>
    </AnimationFrame>
  )
}
