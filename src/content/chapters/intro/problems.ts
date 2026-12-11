import type { PracticeProblem } from '../../types'

// Introduction: problems (epic #5, story #107). Format: docs/adr/002-content-format.md
// bookRef is the printed page number (roman numerals) in "Introduction".
export const problems: PracticeProblem[] = [
  // The gap between how fast we build and how carefully
  {
    id: 'intro-pp-01',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt: 'According to the Introduction, what gap is the whole book about?',
    choices: [
      {
        text: 'The gap between what customers ask for and what teams deliver',
        correct: false,
        feedback:
          'Not quite. Requirements matter, but the book names a different gap: one between two kinds of ability that engineers have.',
      },
      {
        text: 'The gap between how fast we can build and how carefully we know how to build',
        correct: true,
        feedback:
          'Right. Agents have sped up building, but our safety practices have not kept pace. Closing that gap is the purpose of the book.',
      },
      {
        text: 'The gap between junior and senior engineers',
        correct: false,
        feedback:
          'No. Experience levels come up, but the gap the book exists to close is between speed of building and care in building.',
      },
      {
        text: 'The gap between open-source and commercial software',
        correct: false,
        feedback:
          'No. The Introduction does not frame the book around licensing. It is about building fast versus building carefully.',
      },
    ],
  },
  {
    id: 'intro-pp-02',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt: 'Why does the Introduction say faster code production creates a safety problem?',
    choices: [
      {
        text: 'AI-written code always contains more bugs than human-written code',
        correct: false,
        feedback:
          'The book does not claim that. The problem is not the quality of each line but how much arrives compared with how much can be checked.',
      },
      {
        text: 'Faster tools make engineers stop writing tests',
        correct: false,
        feedback:
          'Not what the book argues. Its point is about review capacity, not about engineers abandoning tests.',
      },
      {
        text: 'Code now arrives quickly and in volume, but review capacity has not grown at all',
        correct: true,
        feedback:
          'Right. The review that used to sit between a mistake and production is the same size it always was, while the amount of code flowing toward it has jumped.',
      },
      {
        text: 'Production servers cannot deploy code as fast as agents write it',
        correct: false,
        feedback:
          'No. The bottleneck the book points to is human review, not deployment infrastructure.',
      },
    ],
  },
  {
    id: 'intro-pp-03',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt:
      'The Introduction compares what an engineer with AI agents can produce in an afternoon to what amount of work in the past?',
    choices: [
      {
        text: 'What a team once shipped in a sprint',
        correct: true,
        feedback:
          'Right. One person with agents can now turn out in an afternoon what used to take a whole team a sprint.',
      },
      {
        text: 'What one engineer once wrote in a year',
        correct: false,
        feedback: 'Not quite. The comparison in the book is to a team working for a sprint.',
      },
      {
        text: 'What a team once shipped in a single day',
        correct: false,
        feedback:
          'No. That would be a much smaller jump. The book compares an afternoon to a team’s sprint.',
      },
      {
        text: 'The book says output has not really changed',
        correct: false,
        feedback:
          'No. The book opens by saying software engineering just got faster than its own safety culture.',
      },
    ],
  },
  {
    id: 'intro-pp-04',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'pp. ix–x',
    kind: 'multiple-choice',
    prompt: 'Which kind of failure does the Introduction say matters at modern scale?',
    choices: [
      {
        text: 'A build that fails to compile',
        correct: false,
        feedback:
          'No. The book says plainly that build errors are not the failures that matter at modern scale.',
      },
      {
        text: 'A unit test that fails in CI',
        correct: false,
        feedback:
          'No. The book names failed unit tests, along with build errors, as failures that do not matter much at modern scale.',
      },
      {
        text: 'A typo in a code comment',
        correct: false,
        feedback: 'No. That has no effect on a running system.',
      },
      {
        text: 'A race in a deposit system that credits money before it has cleared',
        correct: true,
        feedback:
          'Right. The failures that matter are ones like races, duplicated events and bad configuration that reach production, not build errors or failed unit tests.',
      },
    ],
  },
  {
    id: 'intro-pp-05',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. x',
    kind: 'multiple-choice',
    prompt: 'The Introduction lists several examples of modern failures. Where do they come from?',
    choices: [
      {
        text: 'They are hypothetical scenarios invented to illustrate a point',
        correct: false,
        feedback:
          'No. The book stresses that these are not made up, even though some sound dramatic.',
      },
      {
        text: 'They are real incidents from the last few years, each covered later with dates and sources',
        correct: true,
        feedback:
          'Right. Every example is a real incident, and each appears again later in the book with its dates and sources.',
      },
      {
        text: 'They are classic failures from the early history of computing',
        correct: false,
        feedback:
          'Not quite. The book deliberately uses recent incidents from the last few years, not historical ones.',
      },
      {
        text: 'They come from student projects in earlier offerings of the course',
        correct: false,
        feedback: 'No. They are production incidents drawn from companies’ own published accounts.',
      },
    ],
  },
  {
    id: 'intro-pp-06',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. x',
    kind: 'multiple-choice',
    prompt: 'How is each case chapter in Part II structured?',
    choices: [
      {
        text: 'It opens with a real production failure, asks you to design the prevention yourself, and only then gives the principles',
        correct: true,
        feedback:
          'Right. The principles come after you have tried to solve the problem, so they feel like answers to something you have already faced.',
      },
      {
        text: 'It lists definitions first, then gives an example failure at the end',
        correct: false,
        feedback:
          'No. The book reverses that order on purpose, so the ideas are not just vocabulary to memorize.',
      },
      {
        text: 'It walks through a fictional company’s outage step by step',
        correct: false,
        feedback:
          'No. Each case is a genuine incident, taken from the company’s own published account.',
      },
      {
        text: 'It presents the fix first and then shows the failure it prevents',
        correct: false,
        feedback:
          'Not quite. You see the failure first and are asked to stop and design the prevention before the answer is shown.',
      },
    ],
  },
  {
    id: 'intro-pp-07',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. x',
    kind: 'multiple-choice',
    prompt: 'What single rule was used to choose the incidents in the book?',
    choices: [
      {
        text: 'Each one had to cost more than a billion dollars',
        correct: false,
        feedback: 'No. The book does not pick incidents by their cost.',
      },
      {
        text: 'Each one had to make headlines in mainstream news',
        correct: false,
        feedback: 'No. Publicity was not the rule. Relevance to a new engineer was.',
      },
      {
        text: 'Each one is a failure you could plausibly cause, or be paged for, early in your career',
        correct: true,
        feedback:
          'Right. Every incident was chosen because someone in their first years as an engineer could realistically cause it or be woken up to deal with it.',
      },
      {
        text: 'Each one had to involve AI-written code',
        correct: false,
        feedback:
          'No. The rule is about whether you could plausibly cause or be paged for it, not about who or what wrote the code.',
      },
    ],
  },
  {
    id: 'intro-pp-08',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. xi',
    kind: 'multiple-choice',
    prompt: 'In the Introduction’s terms, what is a race?',
    choices: [
      {
        text: 'A competition between teams to ship a feature first',
        correct: false,
        feedback: 'No. In this book, a race is a kind of defect, not a contest.',
      },
      {
        text: 'A defect where the outcome depends on the timing or ordering of concurrent operations',
        correct: true,
        feedback:
          'Right. Because timing changes from run to run, the same code can succeed once and fail the next time.',
      },
      {
        text: 'A failure where many requests miss a cache at once and overload the system behind it',
        correct: false,
        feedback: 'Not quite. That is the book’s definition of a cache stampede, not a race.',
      },
      {
        text: 'A bug that appears every time the code runs',
        correct: false,
        feedback:
          'No. A race depends on timing, so it can pass on one run and fail on the next. That is what makes it hard to catch.',
      },
    ],
  },

  // Why slower isn't safer
  {
    id: 'intro-pp-09',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt: 'What position does the Introduction take on moving fast?',
    choices: [
      {
        text: 'Moving fast is the main cause of production incidents',
        correct: false,
        feedback:
          'No. The book says plainly that moving fast is not the problem. Breaking things is.',
      },
      {
        text: 'Teams should slow down until review capacity catches up',
        correct: false,
        feedback:
          'No. The book argues against slowing down, because a slower pace is not automatically a safer one.',
      },
      {
        text: 'Speed only matters for startups, not established companies',
        correct: false,
        feedback: 'The book makes no such distinction.',
      },
      {
        text: 'Moving fast is not the problem; breaking things is',
        correct: true,
        feedback:
          'Right. The book treats speed as a gift worth accepting. What it wants to prevent is the breakage, not the speed.',
      },
    ],
  },
  {
    id: 'intro-pp-10',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt: 'What tempting assumption does the Introduction warn against?',
    choices: [
      {
        text: 'That a slower pace is automatically a safer one',
        correct: true,
        feedback:
          'Right. It is tempting to turn down the speed agents offer, but the book says going slower and being safer are not the same thing.',
      },
      {
        text: 'That AI agents can review their own code',
        correct: false,
        feedback:
          'That is not the assumption the Introduction warns about here. Its warning is about equating slowness with safety.',
      },
      {
        text: 'That every incident can be prevented',
        correct: false,
        feedback:
          'Not this one. The book even expects that something in your systems will eventually fail.',
      },
      {
        text: 'That writing more tests always slows a team down',
        correct: false,
        feedback: 'No. The Introduction does not discuss this assumption.',
      },
    ],
  },
  {
    id: 'intro-pp-11',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt: 'According to the Introduction, what does going slower actually get you?',
    choices: [
      {
        text: 'A system with fewer incidents',
        correct: false,
        feedback:
          'No. The book says going slower does not make your system safer, so you cannot count on fewer incidents.',
      },
      {
        text: 'More time for code review, which removes the risk',
        correct: false,
        feedback:
          'Not quite. The book does not say slowing down fixes the problem. Its answer is a pipeline and design that keep up with the speed.',
      },
      {
        text: 'It only puts you behind the people who did not slow down',
        correct: true,
        feedback:
          'Right. Slowing down gives up the advantage without buying safety, so you simply fall behind.',
      },
      {
        text: 'Lower costs for AI agents',
        correct: false,
        feedback:
          'No. Agent costs are a Chapter 1 topic. Here the point is that slowness costs you ground without making you safer.',
      },
    ],
  },
  {
    id: 'intro-pp-12',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. ix',
    kind: 'multiple-choice',
    prompt:
      'How does the Introduction describe the speed AI agents have given software engineering?',
    choices: [
      {
        text: 'As a temporary trend that will fade',
        correct: false,
        feedback: 'No. The book treats the speed-up as real and worth using.',
      },
      {
        text: 'As the closest thing to a free lunch the field has been handed',
        correct: true,
        feedback:
          'Right. Free lunches are rare in software engineering, and the book sees this speed as the nearest one, so turning it down is a loss.',
      },
      {
        text: 'As a risk that outweighs its benefits',
        correct: false,
        feedback:
          'No. The book’s position is the opposite: speed is a benefit, and the risk lies in breaking things.',
      },
      {
        text: 'As useful only for prototypes, never for production',
        correct: false,
        feedback:
          'No. The book assumes you will build real systems with agents and teaches you how to do it safely.',
      },
    ],
  },
  {
    id: 'intro-pp-13',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. x',
    kind: 'multiple-choice',
    prompt: 'Why does Part I, the delivery pipeline, come before the architecture chapters?',
    choices: [
      {
        text: 'You need a pipeline that can survive the speed you are about to gain before the architecture can be trusted',
        correct: true,
        feedback:
          'Right. Part I prepares you to build at speed without adding an incident of your own, so the answer to speed is a better pipeline, not a slower one.',
      },
      {
        text: 'Pipelines are easier, so they make a gentle warm-up',
        correct: false,
        feedback:
          'No. The order is about safety: the pipeline has to handle the speed before you can trust what you build on it.',
      },
      {
        text: 'The architecture chapters assume you will stop using agents',
        correct: false,
        feedback: 'No. The book assumes you will build with agents throughout.',
      },
      {
        text: 'The pipeline chapters were written first',
        correct: false,
        feedback:
          'No. The book gives a reason for the order, and it is not when they were written.',
      },
    ],
  },
  {
    id: 'intro-pp-14',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. xi',
    kind: 'multiple-choice',
    prompt: 'What standard does the book hold you to when you build with AI agents?',
    choices: [
      {
        text: 'You should only ship code you typed yourself',
        correct: false,
        feedback:
          'No. The book expects you to build with agents openly. Who typed the code does not change the standard.',
      },
      {
        text: 'You should disclose which lines an agent wrote',
        correct: false,
        feedback:
          'Not quite. The book’s standard is not about labelling. It is about responsibility.',
      },
      {
        text: 'The agent’s provider is responsible for bugs in generated code',
        correct: false,
        feedback: 'No. The book puts that responsibility on you, not on the tool.',
      },
      {
        text: 'You own everything you ship, whether you typed it or directed it',
        correct: true,
        feedback:
          'Right. Using agents is fine, but you are still fully responsible for whatever reaches production.',
      },
    ],
  },
  {
    id: 'intro-pp-15',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'p. xi',
    kind: 'multiple-choice',
    prompt: 'What do the book’s labs ask you to do?',
    choices: [
      {
        text: 'Read about failures and summarize them',
        correct: false,
        feedback:
          'Not quite. The book says reading prepares you, but causing a failure yourself prepares you much better.',
      },
      {
        text: 'Avoid touching a real system until you have finished the book',
        correct: false,
        feedback: 'No. The labs are built around working on a real system, not avoiding one.',
      },
      {
        text: 'Break a real system, repair it, and show that the repair holds',
        correct: true,
        feedback:
          'Right. For example, causing a cache stampede yourself teaches more than only reading about one.',
      },
      {
        text: 'Write code without using AI agents',
        correct: false,
        feedback: 'No. The labs are designed on the assumption that you build with agents.',
      },
    ],
  },
]
