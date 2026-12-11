import AnimationFrame from '../AnimationFrame'
import './TheGap.css'

export const title = 'The gap between how fast we build and how carefully'

export const description =
  'A chart of the last few years. Two lines start together on the left. The line for what we can build curves steeply upward, because an engineer working with AI agents can now produce in an afternoon what a team used to ship in a sprint. The line for how carefully we know how to build barely rises, because review capacity has not grown. The space between the two lines widens and is labelled "this book": closing that gap is what the book is about.'

/**
 * Introduction, animation 1 (story #80). Based on Figure I.1, book p. ix.
 *
 * The two lines draw themselves from left to right while captions step through the
 * argument, then the widening gap between them fills in. The keyframes start on the
 * finished chart, so the paused first frame (used for reduced motion) shows the whole
 * picture.
 */
export default function TheGap() {
  return (
    <AnimationFrame title={title} description={description}>
      <svg className="intro-gap" viewBox="0 0 400 245">
        <text x="200" y="22" className="intro-gap__caption intro-gap__caption--1">
          Agents: a sprint&apos;s work in an afternoon
        </text>
        <text x="200" y="22" className="intro-gap__caption intro-gap__caption--2">
          Review capacity hasn&apos;t grown
        </text>
        <text x="200" y="22" className="intro-gap__caption intro-gap__caption--3">
          The widening gap is what the book is about
        </text>

        <path
          className="intro-gap__fill"
          d="M30 178 C 180 175, 250 130, 370 40 L 370 158 C 260 172, 150 178, 30 182 Z"
        />
        <text x="318" y="122" className="intro-gap__label intro-gap__label--book">
          this book
        </text>

        <path
          className="intro-gap__line intro-gap__line--build"
          pathLength={1}
          d="M30 178 C 180 175, 250 130, 370 40"
        />
        <path
          className="intro-gap__line intro-gap__line--care"
          pathLength={1}
          d="M30 182 C 150 178, 260 172, 370 158"
        />

        <text x="210" y="125" className="intro-gap__label intro-gap__label--build">
          what we can build
        </text>
        <text x="370" y="200" className="intro-gap__label intro-gap__label--care">
          how carefully we know how to build
        </text>

        <line x1="30" y1="215" x2="380" y2="215" className="intro-gap__axis" />
        <text x="30" y="236" className="intro-gap__axis-label">
          the last few years →
        </text>
      </svg>
    </AnimationFrame>
  )
}
