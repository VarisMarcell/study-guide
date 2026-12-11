import AnimationFrame from '../AnimationFrame'
import { compaction } from './text'
import './Compaction.css'

/**
 * Chapter 2, animation 1 (story #84). Based on Figure 2.2 (p. 12).
 *
 * "What the model sees" climbs to the context limit and is cut back twice, while the
 * full transcript on disk keeps climbing. The keyframes start on the finished chart,
 * so the paused first frame (reduced motion) shows the whole picture.
 */
export default function Compaction() {
  return (
    <AnimationFrame title={compaction.title} description={compaction.description}>
      <svg className="ch02-compact" viewBox="0 0 400 280">
        <text x="200" y="20" className="ch02-compact__caption ch02-compact__caption--1">
          The session fills the window
        </text>
        <text x="200" y="20" className="ch02-compact__caption ch02-compact__caption--2">
          Compaction cuts it back; the limit stays
        </text>
        <text x="200" y="20" className="ch02-compact__caption ch02-compact__caption--3">
          The full transcript stays on disk
        </text>

        <g transform="translate(0 30)">
          <line x1="20" y1="80" x2="385" y2="80" className="ch02-compact__limit" />
          <text x="20" y="72" className="ch02-compact__label">
            context limit
          </text>

          <path
            className="ch02-compact__line ch02-compact__line--disk"
            pathLength={1}
            d="M 20 200 L 160 80 L 290 30 L 385 10"
          />
          <text x="275" y="22" className="ch02-compact__label ch02-compact__label--end">
            full transcript (on disk)
          </text>

          <path
            className="ch02-compact__line ch02-compact__line--sees"
            pathLength={1}
            d="M 20 200 L 160 80 L 160 160 L 270 80 L 270 160 L 380 100"
          />

          <text
            x="165"
            y="180"
            className="ch02-compact__label ch02-compact__label--cut ch02-compact__cut-1"
          >
            compaction
          </text>
          <text
            x="275"
            y="180"
            className="ch02-compact__label ch02-compact__label--cut ch02-compact__cut-2"
          >
            compaction
          </text>

          <line x1="20" y1="210" x2="385" y2="210" className="ch02-compact__axis" />
          <text x="20" y="232" className="ch02-compact__label">
            the session goes on →
          </text>
          <text x="385" y="232" className="ch02-compact__label ch02-compact__label--sees">
            what the model sees
          </text>
        </g>
      </svg>
    </AnimationFrame>
  )
}
