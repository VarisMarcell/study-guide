import AnimationFrame from '../AnimationFrame'
import './RequestResponse.css'

/**
 * Example animation (story #18): copy this pattern for chapter animations.
 *
 * - The motion is a CSS keyframe animation on inline SVG (see RequestResponse.css).
 * - AnimationFrame supplies play/pause, reduced motion and the text alternative.
 * - The first frame works as the static fallback: both labelled arrows are always
 *   drawn, so the diagram still makes sense while paused.
 */
export default function RequestResponse() {
  return (
    <AnimationFrame
      title="A request and its response"
      description="The browser sends a request to the server along the top arrow. The server sends a response back to the browser along the bottom arrow. A dot travels the request path, then the response path, and repeats."
    >
      <svg className="request-response" viewBox="0 0 400 130">
        <defs>
          <marker
            id="request-response-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="request-response__arrowhead" />
          </marker>
        </defs>

        <rect x="10" y="25" width="100" height="80" rx="8" className="request-response__box" />
        <text x="60" y="70" className="request-response__label">
          Browser
        </text>
        <rect x="290" y="25" width="100" height="80" rx="8" className="request-response__box" />
        <text x="340" y="70" className="request-response__label">
          Server
        </text>

        <line
          x1="115"
          y1="45"
          x2="285"
          y2="45"
          className="request-response__path"
          markerEnd="url(#request-response-arrow)"
        />
        <text x="200" y="35" className="request-response__label request-response__label--small">
          request
        </text>
        <line
          x1="285"
          y1="85"
          x2="115"
          y2="85"
          className="request-response__path"
          markerEnd="url(#request-response-arrow)"
        />
        <text x="200" y="105" className="request-response__label request-response__label--small">
          response
        </text>

        <circle cx="125" cy="45" r="7" className="request-response__dot" />
      </svg>
    </AnimationFrame>
  )
}
