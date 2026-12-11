import AnimationFrame from '../AnimationFrame'
import { hashCheck } from './text'
import './HashCheck.css'

/**
 * Chapter 11, animation 1 (story #93). Based on pp. 268 and 276: npm checks each
 * download against the hash the lockfile recorded, and refuses one that differs.
 *
 * Top row: the same bytes arrive, the hash matches, pg installs. Bottom row: one byte
 * changed, the hash differs, npm refuses it. The keyframes start on the finished
 * picture, so the paused first frame (reduced motion) shows both outcomes.
 */
export default function HashCheck() {
  return (
    <AnimationFrame title={hashCheck.title} description={hashCheck.description}>
      <svg className="ch11-hash" viewBox="0 0 400 300">
        {/* ── The lockfile entry ── */}
        <rect x="80" y="8" width="240" height="50" rx="6" className="ch11-hash__lockfile" />
        <text x="200" y="27" className="ch11-hash__head ch11-hash__mid">
          PACKAGE-LOCK.JSON
        </text>
        <text x="200" y="47" className="ch11-hash__text ch11-hash__mid">
          pg 8.11.3 · integrity sha512-…
        </text>

        <text x="10" y="90" className="ch11-hash__head">
          DOWNLOAD
        </text>
        <text x="200" y="90" className="ch11-hash__head ch11-hash__mid">
          HASH CHECK
        </text>
        <text x="390" y="90" className="ch11-hash__head ch11-hash__end">
          RESULT
        </text>

        {/* ── Same bytes ── */}
        <text x="10" y="122" className="ch11-hash__text">
          pg 8.11.3
        </text>
        <text x="10" y="138" className="ch11-hash__small">
          same bytes
        </text>
        <line x1="84" y1="126" x2="150" y2="126" className="ch11-hash__track" />
        <rect x="150" y="106" width="100" height="40" rx="6" className="ch11-hash__box" />
        <text x="200" y="131" className="ch11-hash__text ch11-hash__mid ch11-hash__match">
          ✓ hash matches
        </text>
        <line x1="250" y1="126" x2="300" y2="126" className="ch11-hash__track" />
        <text x="390" y="131" className="ch11-hash__good ch11-hash__end ch11-hash__installed">
          ✓ installed
        </text>

        {/* ── One byte changed ── */}
        <text x="10" y="192" className="ch11-hash__text">
          pg 8.11.3
        </text>
        <text x="10" y="208" className="ch11-hash__small">
          1 byte changed
        </text>
        <line x1="84" y1="196" x2="150" y2="196" className="ch11-hash__track" />
        <rect x="150" y="176" width="100" height="40" rx="6" className="ch11-hash__box" />
        <text x="200" y="201" className="ch11-hash__bad ch11-hash__mid ch11-hash__differs">
          ✗ hash differs
        </text>
        <text x="390" y="201" className="ch11-hash__bad ch11-hash__end ch11-hash__refused">
          ✗ refused
        </text>

        {/* The package files, moving from the download to the check. */}
        <rect x="-7" y="-7" width="14" height="14" className="ch11-hash__pkg ch11-hash__pkg--1" />
        <rect x="-7" y="-7" width="14" height="14" className="ch11-hash__pkg ch11-hash__pkg--2" />

        <text x="200" y="256" className="ch11-hash__caption">
          npm refuses any download whose hash differs
        </text>
        <text x="200" y="278" className="ch11-hash__small ch11-hash__mid">
          The hash comes from the first download,
        </text>
        <text x="200" y="293" className="ch11-hash__small ch11-hash__mid">
          so it can’t tell whether that first one was safe.
        </text>
      </svg>
    </AnimationFrame>
  )
}
