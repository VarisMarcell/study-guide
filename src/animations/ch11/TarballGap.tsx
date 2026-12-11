import AnimationFrame from '../AnimationFrame'
import { tarballGap } from './text'
import './TarballGap.css'

const SHARED = [
  { text: 'src/liblzma/ ...', indent: 0 },
  { text: 'tests/files/', indent: 0 },
  { text: 'bad-3-corrupt_lzma2.xz', indent: 12 },
  { text: 'good-large_compressed.lzma', indent: 12 },
]

function Panel({ y, head, sub, bad }: { y: number; head: string; sub: string; bad: boolean }) {
  return (
    <g>
      <text x="10" y={y} className={`ch11-tar__head${bad ? ' ch11-tar__head--bad' : ''}`}>
        {head}
      </text>
      <text x="390" y={y} className="ch11-tar__small ch11-tar__end">
        {sub}
      </text>
      <rect x="10" y={y + 6} width="380" height="88" rx="6" className="ch11-tar__panel" />
      {SHARED.map((f, i) => (
        <text key={f.text} x={20 + f.indent} y={y + 24 + i * 14} className="ch11-tar__mono">
          {f.text}
        </text>
      ))}
      <line x1="20" y1={y + 76} x2="380" y2={y + 76} className="ch11-tar__rule" />
    </g>
  )
}

const CHAIN = [
  ['build runs', 'the altered lines', 46],
  ['test files', 'become code', 54],
  ['liblzma', 'links it in', 62],
  ['sshd loads it', 'via libsystemd', 70],
] as const

/**
 * Chapter 11, animation 1 (story #93). Based on Figures 11.1 and 11.3 (pp. 261, 263).
 *
 * The repository and the 5.6.0 tarball share the source and the two test files; only the
 * tarball holds the altered build script, and the chain below follows it into sshd. The
 * missing file is struck through and labeled, not only colored. The keyframes start on
 * the finished picture, so the paused first frame (reduced motion) shows everything.
 */
export default function TarballGap() {
  return (
    <AnimationFrame title={tarballGap.title} description={tarballGap.description}>
      <svg className="ch11-tar" viewBox="0 0 400 330">
        <Panel y={16} head="GIT REPOSITORY" sub="what readers browsed" bad={false} />
        <g className="ch11-tar__at-22">
          <text x="20" y="104" className="ch11-tar__mono ch11-tar__mono--gone">
            m4/build-to-host.m4
          </text>
          <line x1="18" y1="100" x2="148" y2="100" className="ch11-tar__strike" />
          <text x="380" y="104" className="ch11-tar__note ch11-tar__end">
            not in the repository
          </text>
        </g>

        <Panel y={128} head="RELEASE TARBALL 5.6.0" sub="what distributions built" bad />
        <g className="ch11-tar__at-32">
          <rect x="14" y="205" width="372" height="18" rx="3" className="ch11-tar__hl" />
          <text x="20" y="218" className="ch11-tar__mono ch11-tar__mono--bad">
            m4/build-to-host.m4
          </text>
          <text x="380" y="218" className="ch11-tar__note ch11-tar__note--bad ch11-tar__end">
            altered lines unpack the test files
          </text>
        </g>

        {CHAIN.map(([main, sub, t], i) => {
          const x = 10 + i * 96
          return (
            <g key={main} className={`ch11-tar__at-${t}`}>
              {i > 0 && <path d={`M ${x - 6} 255 l -4 -4 v 8 z`} className="ch11-tar__arrow" />}
              <rect
                x={x}
                y="236"
                width="88"
                height="38"
                rx="6"
                className={`ch11-tar__step${i === 3 ? ' ch11-tar__step--end' : ''}`}
              />
              <text x={x + 44} y="252" className="ch11-tar__label">
                {main}
              </text>
              <text x={x + 44} y="266" className="ch11-tar__small ch11-tar__mid">
                {sub}
              </text>
            </g>
          )
        })}

        <text x="200" y="300" className="ch11-tar__caption ch11-tar__caption--1">
          The test files were in both places
        </text>
        <text x="200" y="300" className="ch11-tar__caption ch11-tar__caption--2">
          Only the tarball held the lines that used them
        </text>
        <text x="200" y="300" className="ch11-tar__caption ch11-tar__caption--3">
          So sshd loaded code nobody had reviewed
        </text>
        <text x="200" y="320" className="ch11-tar__small ch11-tar__mid">
          The tarball&apos;s signature was valid: it only said who made the file.
        </text>
      </svg>
    </AnimationFrame>
  )
}
