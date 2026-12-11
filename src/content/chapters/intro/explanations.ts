import type { Explanation } from '../../types'

// Introduction: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'intro-ex-01',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'Introduction, pp. ix–x (Figure I.1)',
    title: 'The gap between how fast we build and how carefully',
    body: `AI agents have made building software much faster. One engineer directing agents can now produce in an afternoon what a whole team used to ship over a sprint. Code arrives quickly, in large amounts, and sounding confident.

What has **not** grown is our ability to review it. The checks that used to catch a mistake before it reached production are the same size they were before. The book describes this as a widening gap:

- **What we can build** has climbed steeply in the last few years.
- **How carefully we know how to build** has barely moved.

The whole book is about closing that gap: keeping the speed while getting better at building safely.`,
  },
  {
    id: 'intro-ex-02',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'Introduction, p. ix–x',
    title: "Why slower isn't safer",
    body: `It is tempting to answer the gap by slowing down, on the assumption that a slower team is a safer one. The book rejects that idea. **Speed is not the problem.** It is about the closest thing to a free lunch software engineering has been given, and turning it down does not make your system any safer. It only leaves you behind the teams that kept moving.

The real danger is **breaking things**, and the failures that matter at today's scale are not broken builds or failing unit tests. They look more like:

- a deposit system that credits money before it has actually cleared
- a race that fires the same "completed" event twice and duplicates whole workflows
- a configuration file that takes roughly a fifth of the web offline (an outside estimate of the provider's share, not the provider's own figure)
- a dependency that arrives with a valid signature and hostile code inside
- a retention policy that turns an ordinary breach into a far worse one because too much data was kept

Each of these is a real incident covered later in the book. Going slower would not have prevented any of them. Knowing the failure patterns and designing against them would.`,
  },
  {
    id: 'intro-ex-03',
    chapter: 'intro',
    section: 'how-the-book-works',
    bookRef: 'Introduction, pp. x–xi (Figures I.2, I.3)',
    title: 'How the book is organized: a book of postmortems',
    body: `The book is built around **postmortems**, the written accounts teams produce after an incident describing what happened, what it cost, and what will stop it happening again.

- **Part I (Chapters 1–4), the new delivery pipeline.** Before you can trust an architecture, you need a pipeline that survives the speed agents give you: what agents cost, how to manage the limited context they work in, how an idea becomes a plan a human actually reviews, and which gates catch what agents typically get wrong.
- **Part II, architecture under pressure.** Each chapter opens with a real production failure from the last few years, taken from the company's own published account. You are asked to stop and design the prevention yourself **before** reading the principles, so the patterns arrive as answers to a problem you have already felt.
- **Part III, defending the design.**

The incidents were picked by one rule: each is a failure you could plausibly cause, or be paged for, early in your career. Throughout, the book assumes you build with AI agents and holds you to one standard: **you own everything you ship, whether you typed it or directed it.**`,
  },
]
