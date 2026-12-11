import type { PracticeProblem } from '../../types'

// The Finite Window: problems (epic #5, story #109). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 02 - The Finite Window".
export const problems: PracticeProblem[] = [
  // Effective context
  {
    id: 'ch02-pp-01',
    chapter: 'ch02',
    section: 'effective-context',
    bookRef: 'p. 10',
    kind: 'multiple-choice',
    prompt:
      'An agent re-sends a long prefix that is served from the prompt cache. How does that cached prefix affect the context window?',
    choices: [
      {
        text: 'It still takes up room in the window; caching only changes what those tokens cost',
        correct: true,
        feedback:
          'Right. Everything in the request draws on the same fixed budget, cached or not. Caching makes the tokens cheaper, not smaller.',
      },
      {
        text: 'It takes up no room, because the provider already has it stored',
        correct: false,
        feedback:
          'Not quite. The cache is about price. A cached prefix is still part of what the model holds in view, so it still counts against the window.',
      },
      {
        text: 'It takes up a tenth of the room, matching the cache discount',
        correct: false,
        feedback:
          'No. The one-tenth figure is about price (Chapter 1). Room in the window is counted in tokens, and a cached token is still a token.',
      },
    ],
  },
  {
    id: 'ch02-pp-02',
    chapter: 'ch02',
    section: 'effective-context',
    bookRef: 'p. 11',
    kind: 'multiple-choice',
    prompt:
      "A request's input fits in the context window, but there isn't enough room left for the full reply. What happens, and why does the chapter call this the case that will fool you?",
    choices: [
      {
        text: 'The API rejects it with a 400 "prompt is too long" error, which is easy to miss in logs',
        correct: false,
        feedback:
          'Not quite. The 400 error is what happens when the input alone is too big. That failure is loud, because the request never runs.',
      },
      {
        text: 'The model automatically compacts the conversation and finishes the reply',
        correct: false,
        feedback:
          'No. Compaction is something the agent tool does between steps. A single request that runs out of room just stops.',
      },
      {
        text: 'The request runs, but the answer stops partway and can look like a normal, finished response',
        correct: true,
        feedback:
          'Right. The reply is marked as having hit the limit, but it arrives looking like an ordinary answer, so it is easy to trust a cut-off result.',
      },
      {
        text: 'The provider bills you for the full reply even though you get none of it',
        correct: false,
        feedback:
          'Not quite. The chapter says you get a partial answer, not nothing. The risk is mistaking it for a complete one.',
      },
    ],
  },
  {
    id: 'ch02-pp-03',
    chapter: 'ch02',
    section: 'effective-context',
    bookRef: 'p. 11',
    kind: 'multiple-choice',
    prompt: 'What does the chapter mean by context rot?',
    choices: [
      {
        text: 'Old messages are deleted from the window after a set amount of time',
        correct: false,
        feedback:
          'No. Nothing expires on a timer. Context rot is about the model doing worse as the input gets longer.',
      },
      {
        text: 'Accuracy and recall slip as the input grows, well before the window is full',
        correct: true,
        feedback:
          'Right. Length itself drives the decline. Finding one fact can still work, but gathering several pieces of evidence, following detailed instructions and reasoning over the whole input suffer.',
      },
      {
        text: 'The model only gets worse once the window is completely full',
        correct: false,
        feedback:
          'Not quite. The chapter stresses that quality starts slipping long before you get near the hard limit.',
      },
      {
        text: 'Every kind of task degrades by the same amount as the input grows',
        correct: false,
        feedback:
          'Not quite. The decline is uneven: simple lookup holds up well, while multi-step reasoning over the whole input suffers most.',
      },
    ],
  },

  // Compaction
  {
    id: 'ch02-pp-04',
    chapter: 'ch02',
    section: 'compaction',
    bookRef: 'p. 12',
    kind: 'multiple-choice',
    prompt: 'When a coding agent compacts a long session, what does it do?',
    choices: [
      {
        text: 'Moves the session to a model with a larger context window',
        correct: false,
        feedback:
          'No. Compaction never enlarges the window. It makes the transcript smaller so the work fits inside the same limit.',
      },
      {
        text: 'Compresses the conversation losslessly so nothing is lost',
        correct: false,
        feedback:
          'Not quite. Compaction gives something up: the condensed record replaces the word-for-word conversation.',
      },
      {
        text: 'Deletes the whole conversation and starts an empty session',
        correct: false,
        feedback:
          'Not quite. That is closer to a handoff. Compaction keeps a condensed record of what happened so the same session can continue.',
      },
      {
        text: 'Drops older tool outputs first, then replaces the earlier conversation with a condensed record',
        correct: true,
        feedback:
          'Right. Most coding agents compact in those two stages, and they decide on their own when to do it.',
      },
    ],
  },
  {
    id: 'ch02-pp-05',
    chapter: 'ch02',
    section: 'compaction',
    bookRef: 'p. 12',
    kind: 'multiple-choice',
    prompt: 'According to the chapter, how does information lost to compaction usually show up?',
    choices: [
      {
        text: 'Indirectly: the agent repeats work or stops following an instruction you gave earlier',
        correct: true,
        feedback:
          'Right. Tools tell you that compaction happened, but give no diff, no list of what was dropped and no error, so you notice the loss through its effects.',
      },
      {
        text: 'As an error message listing what was removed',
        correct: false,
        feedback:
          'Not quite. The chapter points out there is no error and no inventory of what was dropped.',
      },
      {
        text: 'As a diff between the old and new conversation',
        correct: false,
        feedback: 'No. The tools announce that the conversation was condensed but show no diff.',
      },
    ],
  },
  {
    id: 'ch02-pp-06',
    chapter: 'ch02',
    section: 'compaction',
    bookRef: 'pp. 12–13',
    kind: 'multiple-choice',
    prompt:
      'You have a rule the agent must follow for the whole task, even after several compactions. Where should it go?',
    choices: [
      {
        text: 'In your first message, so it is the oldest thing in the conversation',
        correct: false,
        feedback: 'Not quite. Early, detailed instructions are exactly what compaction may lose.',
      },
      {
        text: 'In a file the agent re-reads from disk, such as its standing instructions file',
        correct: true,
        feedback:
          'Right. Files re-read on each request never pass through the summarizer, so they survive compaction. If it has to last the whole task, put it in a file.',
      },
      {
        text: 'Repeated in every message you send',
        correct: false,
        feedback:
          'That would work for a while, but it costs tokens on every turn and can still be condensed away. A file re-read from disk is the reliable place.',
      },
      {
        text: 'In the session transcript the tool saves to disk',
        correct: false,
        feedback:
          'Not quite. The saved transcript survives, but it is a record for you, not something the model re-reads on each request.',
      },
    ],
  },

  // Handoffs
  {
    id: 'ch02-pp-07',
    chapter: 'ch02',
    section: 'handoffs',
    bookRef: 'p. 13',
    kind: 'multiple-choice',
    prompt: 'What is a handoff, as the chapter describes it?',
    choices: [
      {
        text: 'Passing the same session to a teammate to continue',
        correct: false,
        feedback:
          'No. A handoff is between sessions, not people. The old session ends and a new one starts clean.',
      },
      {
        text: 'Letting the tool compact automatically when the window fills',
        correct: false,
        feedback:
          'Not quite. A handoff is the alternative to compaction: instead of shrinking the session, you end it.',
      },
      {
        text: 'Ending the session on purpose after it writes down what was done, what was learned and what remains, then starting a fresh session that reads that file first',
        correct: true,
        feedback:
          'Right. The file carries the task forward while the conversation itself is allowed to end, and each new window starts clean.',
      },
    ],
  },
  {
    id: 'ch02-pp-08',
    chapter: 'ch02',
    section: 'handoffs',
    bookRef: 'p. 13',
    kind: 'multiple-choice',
    prompt:
      'At least one commercial agent removed compaction entirely and replaced it with an explicit handoff command. What reason does the chapter give?',
    choices: [
      {
        text: 'Compaction was too expensive to run',
        correct: false,
        feedback: 'Not quite. The reason given is about quality, not cost.',
      },
      {
        text: 'Compaction is lossy and encourages long, meandering threads',
        correct: true,
        feedback:
          'Right. Each compaction loses something, and compacting whenever you run out of room leads to sprawling sessions.',
      },
      {
        text: "Models can't read compacted summaries",
        correct: false,
        feedback: 'No. Models read summaries fine. The problem is what the summary leaves out.',
      },
      {
        text: 'Handoffs give the model a larger context window',
        correct: false,
        feedback:
          "No. A handoff doesn't change the window size. It starts a new session with a clean window of the same size.",
      },
    ],
  },

  // Memory files
  {
    id: 'ch02-pp-09',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'pp. 13–14',
    kind: 'multiple-choice',
    prompt: "What is an agent's memory file (CLAUDE.md, GEMINI.md, AGENTS.md)?",
    choices: [
      {
        text: 'A log the agent writes after each session for humans to review',
        correct: false,
        feedback:
          'Not quite. A memory file is written to be read by the agent, at the start of every session.',
      },
      {
        text: 'A document loaded into the window at the start of every session, holding what the agent should know without being told again',
        correct: true,
        feedback:
          'Right. Build commands, repository layout, review conventions and past corrections belong there, because it rides ahead of every request.',
      },
      {
        text: 'A cache of earlier model replies, used to answer repeated questions',
        correct: false,
        feedback:
          'No. That mixes it up with prompt caching. A memory file is a standing document of facts and rules.',
      },
      {
        text: 'A file the agent reads only when you mention it by name',
        correct: false,
        feedback: 'Not quite. Its whole point is that it loads automatically every session.',
      },
    ],
  },
  {
    id: 'ch02-pp-10',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'pp. 14–15',
    kind: 'multiple-choice',
    prompt:
      'A memory file says "use library X for dates," but the team switched to library Y months ago. Which of the chapter\'s three memory-file problems is this, and why is it hard to catch?',
    choices: [
      {
        text: 'Cost: the extra line makes every request a little more expensive',
        correct: false,
        feedback:
          'Every line does cost something, but the problem here is that the rule is wrong, not that it is long.',
      },
      {
        text: 'Attention: the file is too long for the agent to follow',
        correct: false,
        feedback:
          'Not quite. Attention is about adherence dropping as the file grows. This rule may be followed perfectly; it is just out of date.',
      },
      {
        text: "Staleness: nothing in the file expires, and the wrong rule's effects come from a file that code review doesn't cover",
        correct: true,
        feedback:
          'Right. The old rule loads every session and is applied without checking, and reviewers only see the code it produces, not the rule behind it.',
      },
    ],
  },
  {
    id: 'ch02-pp-11',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'pp. 15–16',
    kind: 'multiple-choice',
    prompt:
      'You switch to linked-list memory: a short index that is always loaded, pointing to topic files. Why does the chapter say an import (splicing other files into the memory file) is not a pointer?',
    choices: [
      {
        text: 'Imported files still load at launch, so the memory file is just long again',
        correct: true,
        feedback:
          'Right. A pointer is a plain path the agent follows only when the work needs it. An import pulls the file into the window up front, so you pay for it every session.',
      },
      {
        text: 'Imports are not supported by any agent tools',
        correct: false,
        feedback:
          'Not quite. Some tools do support imports. The problem is what they do: load the files at startup.',
      },
      {
        text: 'Imported files are never read at all',
        correct: false,
        feedback:
          "No, the opposite. Imported files are always read at launch, which is exactly why they don't save context.",
      },
      {
        text: 'Imports make the topic files go stale faster',
        correct: false,
        feedback:
          "Not quite. Imports don't change how fast content goes stale. They change when it enters the window.",
      },
    ],
  },

  // Subagents
  {
    id: 'ch02-pp-12',
    chapter: 'ch02',
    section: 'subagents',
    bookRef: 'p. 18',
    kind: 'multiple-choice',
    prompt:
      'The main agent hands "run the full test suite and report failures" to a subagent. What ends up in the main conversation?',
    choices: [
      {
        text: "The full test output, plus the subagent's summary",
        correct: false,
        feedback:
          "Not quite. The verbose output stays in the subagent's own window. That is the whole point of delegating it.",
      },
      {
        text: "Only the delegation prompt and the subagent's final report",
        correct: true,
        feedback:
          'Right. The subagent works in a fresh window, and its intermediate steps never enter yours. Verbose jobs like running tests, fetching docs and processing logs are the examples Anthropic gives.',
      },
      {
        text: 'Nothing: subagents only write their results to disk',
        correct: false,
        feedback: 'No. The subagent returns its final report to the conversation that started it.',
      },
    ],
  },
  {
    id: 'ch02-pp-13',
    chapter: 'ch02',
    section: 'subagents',
    bookRef: 'p. 19',
    kind: 'multiple-choice',
    prompt: 'Which task is the worst fit for a subagent, according to the chapter?',
    choices: [
      {
        text: 'Fetching and summarizing a long documentation page',
        correct: false,
        feedback:
          'This is a good fit: it produces a lot of output, and only the summary needs to come back.',
      },
      {
        text: 'Processing a large log file to find errors',
        correct: false,
        feedback:
          "This is a good fit. It is self-contained and verbose, one of the chapter's own examples.",
      },
      {
        text: 'A design change where you expect to make decisions along the way',
        correct: true,
        feedback:
          "Right. A subagent takes one prompt in and hands one report back, and you can't steer it in between. Work that needs steering belongs in the main conversation.",
      },
      {
        text: 'Running independent checks in parallel',
        correct: false,
        feedback:
          'This is a good fit. Several subagents can run at once, so independent tasks finish in the time of the slowest one.',
      },
    ],
  },

  // Retrieval
  {
    id: 'ch02-pp-14',
    chapter: 'ch02',
    section: 'retrieval',
    bookRef: 'p. 20',
    kind: 'multiple-choice',
    prompt:
      "Your project's documentation totals about 100,000 tokens. Following Anthropic's advice in the chapter, should you build a retrieval (RAG) pipeline for it?",
    choices: [
      {
        text: 'Yes: anything larger than a few hundred tokens should be chunked and embedded',
        correct: false,
        feedback:
          'Not quite. A few hundred tokens is the usual chunk size, not the threshold for needing RAG at all.',
      },
      {
        text: 'No: below about 200,000 tokens (roughly 500 pages), load everything and retrieve nothing',
        correct: true,
        feedback:
          "Right. Retrieval isn't worth building when there is little to search. Under that line, just put it all in the prompt.",
      },
      {
        text: 'Yes: RAG always gives more accurate answers than loading the documents',
        correct: false,
        feedback:
          'No. Retrieval can miss the right passage. The chapter cites a standard pipeline missing the right chunk 5.7% of the time.',
      },
    ],
  },
  {
    id: 'ch02-pp-15',
    chapter: 'ch02',
    section: 'retrieval',
    bookRef: 'pp. 20–22',
    kind: 'multiple-choice',
    prompt:
      'Cursor searches a prebuilt embedding index of your code; Claude Code searches the live files with pattern-matching tools (agentic search). What is the main trade-off, and what does the chapter advise?',
    choices: [
      {
        text: 'An index is always more accurate, so build one before you start',
        correct: false,
        feedback:
          'Not quite. Anthropic describes semantic search as usually faster but less accurate, harder to maintain and less transparent.',
      },
      {
        text: 'Live search can go stale, so rebuild it often',
        correct: false,
        feedback:
          'No, that is backwards. The index is what goes stale as the code changes. Live search reads the current files every time.',
      },
      {
        text: "They are identical; the only difference is the tool's name for it",
        correct: false,
        feedback:
          'Not quite. They do the work at different times, which changes both speed and staleness.',
      },
      {
        text: 'An index does the work ahead of time but falls behind as code changes; live search pays in time and tokens per question. Start with live search and add an index when waiting becomes the problem',
        correct: true,
        feedback:
          "Right. Live search costs nothing to set up and can't go stale. Add an index only once the speed matters more.",
      },
    ],
  },
]
