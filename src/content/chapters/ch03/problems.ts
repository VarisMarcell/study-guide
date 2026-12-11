import type { PracticeProblem } from '../../types'

// Idea to Plan: problems (epic #5, story #110). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 03 - Idea to Plan".
export const problems: PracticeProblem[] = [
  // The artifact chain
  {
    id: 'ch03-pp-01',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'p. 33',
    kind: 'multiple-choice',
    prompt:
      'The story reads "As a customer, I want to download my order history so that I can do my own bookkeeping." Which of these belongs in its acceptance criteria?',
    choices: [
      {
        text: 'The downloaded file opens in Excel',
        correct: true,
        feedback:
          'Right. Acceptance criteria are clear, testable conditions stated as results the customer can check. Opening in Excel is one of them.',
      },
      {
        text: 'Each export is generated in a background job',
        correct: false,
        feedback:
          'Not quite. That says how to build the feature, which belongs further down the chain, in the design record and the implementation plan.',
      },
      {
        text: 'Export order history',
        correct: false,
        feedback:
          "No. That is the epic: the large body of work this story came from. It isn't a condition you can test.",
      },
      {
        text: 'As a customer, I want to choose a file format',
        correct: false,
        feedback:
          'No. That is another story in the same epic, written in the standard story form, not a criterion for this one.',
      },
    ],
  },
  {
    id: 'ch03-pp-02',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'p. 34',
    kind: 'multiple-choice',
    prompt: 'What does plan mode do in Claude Code?',
    choices: [
      {
        text: 'The agent researches and proposes changes, and edits stay blocked until you approve the plan',
        correct: true,
        feedback:
          'Right. The codebase flows into the plan, and nothing flows out to the files until you approve it.',
      },
      {
        text: 'The agent makes the edits first, then writes a plan describing what it changed',
        correct: false,
        feedback:
          'Backwards. The point of plan mode is that you review the plan before any code exists, while a mistake is still cheap to fix.',
      },
      {
        text: 'It is a Claude Code feature that no other agent offers',
        correct: false,
        feedback:
          'No. Cursor, Codex, Gemini CLI and GitHub Copilot all ship a plan mode under that name, and Gemini CLI turns it on by default.',
      },
      {
        text: 'It lets the agent run without routine permission prompts',
        correct: false,
        feedback:
          'No. That describes auto mode, the eager default the chapter opens with. Plan mode is the opposite: it holds the edits back.',
      },
    ],
  },
  {
    id: 'ch03-pp-03',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'pp. 34–35',
    kind: 'multiple-choice',
    prompt:
      'The order-history export has shipped, and a customer asks for a second file format. In spec-driven development, what changes first?',
    choices: [
      {
        text: 'The spec (the stories, criteria and plan); then the code is brought back into line with it',
        correct: true,
        feedback:
          'Right. The written spec stays the source of truth, so a change request is a change to the spec, and the code is generated from and checked against it.',
      },
      {
        text: 'The code; the documents can be updated later if someone has time',
        correct: false,
        feedback:
          'That is coding first and documenting later, the habit spec-driven development replaces. The spec would stop describing the system.',
      },
      {
        text: 'Nothing in the spec, because it only describes the first version',
        correct: false,
        feedback:
          'No. The spec stays the authoritative description of the feature after it ships, so it must change along with the feature.',
      },
    ],
  },
  {
    id: 'ch03-pp-04',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'pp. 41–42',
    kind: 'multiple-choice',
    prompt:
      'Plan mode has drafted a good implementation plan in the chat. Why does the chapter want that plan committed to the repository?',
    choices: [
      {
        text: 'A committed plan can be diffed, reviewed and pointed to later, and a CI check can block code that arrives without an approved plan',
        correct: true,
        feedback:
          'Right. A plan in the chat scrolls away with it. As a file, it can be approved in review and the finished diff can be checked against it.',
      },
      {
        text: 'Once the plan is approved, the code itself no longer needs review',
        correct: false,
        feedback:
          'No. The plan stays useful after approval because a reviewer, or a subagent, checks the finished diff against it.',
      },
      {
        text: 'It makes no real difference; the plan is only useful until the code is written',
        correct: false,
        feedback:
          'Not quite. Catching a mistake in a plan means rewriting a page; catching it in the diff means throwing away code, tests and review hours. A committed plan is what lets you catch it early.',
      },
    ],
  },

  // ADRs
  {
    id: 'ch03-pp-05',
    chapter: 'ch03',
    section: 'adrs',
    bookRef: 'p. 35',
    kind: 'multiple-choice',
    prompt:
      'Of the three order-history stories, why does "Email links to large files" get a design record of its own?',
    choices: [
      {
        text: 'It commits the whole feature to background jobs, a choice the download flow, format picker and email delivery all depend on',
        correct: true,
        feedback:
          'Right. A decision whose consequences reach beyond a single story deserves its own record.',
      },
      {
        text: 'Every story needs its own ADR before it can be built',
        correct: false,
        feedback:
          'No. The other two stories read like ordinary feature work. An ADR captures one architectural decision, not every story.',
      },
      {
        text: 'Because it is the last story in the epic',
        correct: false,
        feedback:
          "Its position doesn't matter. What matters is that it hides an architectural decision the other stories depend on.",
      },
    ],
  },
  {
    id: 'ch03-pp-06',
    chapter: 'ch03',
    section: 'adrs',
    bookRef: 'p. 35',
    kind: 'multiple-choice',
    prompt: "Which list gives the five parts of an ADR in Michael Nygard's form?",
    choices: [
      {
        text: 'Title, context, decision, status, consequences',
        correct: true,
        feedback:
          'Right. Those are the five parts of the "short text file" Nygard described, and the background-jobs record in Figure 3.4 uses them.',
      },
      {
        text: 'Epic, story, acceptance criteria, plan, code',
        correct: false,
        feedback: 'No. That is the artifact chain. The ADR is one link in it, with its own parts.',
      },
      {
        text: 'Title, owner, deadline, estimate, priority',
        correct: false,
        feedback:
          'No. Those are tracking fields. An ADR records why a decision was made: its context, the decision and what follows from it.',
      },
      {
        text: 'Problem, options, vote, decision',
        correct: false,
        feedback:
          "Close in spirit, but not the form. Nygard's parts are title, context, decision, status and consequences.",
      },
    ],
  },
  {
    id: 'ch03-pp-07',
    chapter: 'ch03',
    section: 'adrs',
    bookRef: 'p. 36',
    kind: 'multiple-choice',
    prompt:
      'Someday, exports become small enough to generate while the user waits, so the team drops background jobs. What should happen to ADR 1?',
    choices: [
      {
        text: 'A new record supersedes it; ADR 1 is marked superseded with a reference to the new one and stays in the log',
        correct: true,
        feedback:
          'Right. Keeping the old record means anyone can still read why background jobs were chosen in the first place.',
      },
      {
        text: 'Delete ADR 1, since it no longer describes the system',
        correct: false,
        feedback:
          'No. Deleting it throws away the reasoning. Records are superseded, not removed, so the history of decisions stays readable.',
      },
      {
        text: "Edit ADR 1's decision in place to say the new approach",
        correct: false,
        feedback:
          'No. Rewriting the old record hides that the decision changed and why. A later record that changes a decision supersedes the original.',
      },
      {
        text: 'Set ADR 1 back to "proposed"',
        correct: false,
        feedback:
          '"Proposed" is for a decision the stakeholders haven\'t agreed to yet. A replaced decision is marked deprecated or superseded.',
      },
    ],
  },

  // MCP
  {
    id: 'ch03-pp-08',
    chapter: 'ch03',
    section: 'mcp',
    bookRef: 'pp. 36–37',
    kind: 'multiple-choice',
    prompt: 'Which best describes the Model Context Protocol (MCP)?',
    choices: [
      {
        text: 'An open-source standard for connecting AI applications to external systems, where a server exposes a system to any agent that speaks it',
        correct: true,
        feedback:
          'Right. One server for a tracker or database works with every agent that supports the standard, instead of a separate integration for each.',
      },
      {
        text: 'A Claude-only plugin format that other vendors cannot use',
        correct: false,
        feedback:
          'No. OpenAI, Google and GitHub document MCP support, and Anthropic donated the protocol to the Agentic AI Foundation under the Linux Foundation in December 2025.',
      },
      {
        text: 'A way to compress the context window so more fits in it',
        correct: false,
        feedback:
          'No. MCP is about reaching other systems. In fact, server definitions take up room in the window, as the chapter warns.',
      },
    ],
  },
  {
    id: 'ch03-pp-09',
    chapter: 'ch03',
    section: 'mcp',
    bookRef: 'p. 37',
    kind: 'multiple-choice',
    prompt:
      'A team connects five MCP servers (GitHub, Slack, Sentry, Grafana and Splunk). What does that cost before the agent does any work?',
    choices: [
      {
        text: 'About 55,000 tokens of server definitions loaded into the context window',
        correct: true,
        feedback:
          'Right. Most MCP clients load the definitions up front. Claude Code defers them until needed, but each server name and its instructions still load every session.',
      },
      {
        text: 'Nothing, because definitions only load when a tool is called',
        correct: false,
        feedback:
          'Not for most clients, which load all the definitions up front. Even with deferral, names and instructions still load at session start.',
      },
      {
        text: 'About 55 tokens, one short line per tool',
        correct: false,
        feedback:
          "Far too low. The GitHub server alone is about 26,000 tokens in Anthropic's count.",
      },
    ],
  },
  {
    id: 'ch03-pp-10',
    chapter: 'ch03',
    section: 'mcp',
    bookRef: 'p. 37',
    kind: 'multiple-choice',
    prompt:
      'You want the agent to open pull requests and read review comments on GitHub. What does Anthropic recommend?',
    choices: [
      {
        text: 'Install the gh CLI, which the agent already knows how to use',
        correct: true,
        feedback:
          'Right. CLI programs are the most context-efficient way to reach outside services. Check for a command the agent can run before connecting a server.',
      },
      {
        text: 'Connect the GitHub MCP server, since MCP is always the better choice',
        correct: false,
        feedback:
          'Not here. The GitHub server costs about 26,000 tokens of definitions. MCP is for systems that have no command the agent can run.',
      },
      {
        text: 'Write a custom integration against the GitHub API',
        correct: false,
        feedback:
          'No. That is the work both a CLI and MCP save you from. A command that already exists is the cheapest option.',
      },
    ],
  },

  // The lethal trifecta
  {
    id: 'ch03-pp-11',
    chapter: 'ch03',
    section: 'lethal-trifecta',
    bookRef: 'p. 38',
    kind: 'multiple-choice',
    prompt: "Which three capabilities make up Simon Willison's lethal trifecta?",
    choices: [
      {
        text: 'Access to private data, exposure to untrusted content, and the ability to communicate externally',
        correct: true,
        feedback:
          'Right. With all three, a planted instruction in the untrusted content can trick the agent into sending the private data to an attacker.',
      },
      {
        text: 'Write access to the repository, shell access, and internet access',
        correct: false,
        feedback:
          "Those are risky, but they aren't the trifecta. It is defined by private data, untrusted content and a way to send data out.",
      },
      {
        text: 'Prompt injection, an MCP server, and a large context window',
        correct: false,
        feedback:
          'No. Prompt injection is the attack the trifecta enables, not one of its three parts.',
      },
    ],
  },
  {
    id: 'ch03-pp-12',
    chapter: 'ch03',
    section: 'lethal-trifecta',
    bookRef: 'p. 38',
    kind: 'multiple-choice',
    prompt:
      'An agent reads your issue tracker, where anyone can file a ticket, and it can also query production data. What does the chapter say to do?',
    choices: [
      {
        text: 'Make sure it has no way to communicate with the outside world',
        correct: true,
        feedback:
          'Right. Treat the trifecta as a partition rule: never let one agent hold all three at once. Removing the outward channel breaks the combination.',
      },
      {
        text: 'Add a line to its instructions telling it to ignore anything written in tickets',
        correct: false,
        feedback:
          'Not enough. The model may treat a planted instruction with the same authority as its real ones, so the fix is to remove a capability, not to ask nicely.',
      },
      {
        text: 'Nothing, as long as only customers file tickets',
        correct: false,
        feedback:
          'No. Anyone who can file a ticket can write text the agent will read. That is what makes the tracker untrusted content.',
      },
    ],
  },

  // Agent-friendly source control
  {
    id: 'ch03-pp-13',
    chapter: 'ch03',
    section: 'agent-friendly-source-control',
    bookRef: 'pp. 40–41',
    kind: 'multiple-choice',
    prompt:
      'Two agent sessions work on the order-history epic at once: one on the export screen, one on the background job. How do git worktrees keep them from colliding?',
    choices: [
      {
        text: 'Each session gets its own directory with its own files and branch, while both share one repository history',
        correct: true,
        feedback:
          "Right. Edits in one worktree never touch the other's files, so neither session sees the other's half-finished work.",
      },
      {
        text: 'Both sessions share one directory and take turns switching branches',
        correct: false,
        feedback:
          "No. In one directory, switching branches changes the files under the other session's feet. Worktrees give each branch its own directory.",
      },
      {
        text: 'Each session clones a separate copy of the repository with its own history',
        correct: false,
        feedback:
          'Not quite. Worktrees are attached to the same repository and share its history; they are not independent clones.',
      },
    ],
  },
  {
    id: 'ch03-pp-14',
    chapter: 'ch03',
    section: 'agent-friendly-source-control',
    bookRef: 'p. 41',
    kind: 'multiple-choice',
    prompt:
      'Left alone, an agent tends to write one very large change. What does the chapter say the plan should do about that?',
    choices: [
      {
        text: 'Carve the work into pull requests small enough for a person to actually read',
        correct: true,
        feedback:
          "Right. Google's guidance says small changes are reviewed more quickly and more thoroughly, and are less likely to introduce bugs.",
      },
      {
        text: 'Nothing, because a large change is fine as long as the tests pass',
        correct: false,
        feedback:
          "No. Google notes reviewers may reject a change for the sole reason that it is too large. Passing tests don't make it reviewable.",
      },
      {
        text: 'Put every story in one branch so the reviewer sees the whole epic at once',
        correct: false,
        feedback:
          'No. A branch per task gives each one a diff a reviewer can judge on its own, which matters more when several agents work at once.',
      },
    ],
  },
  {
    id: 'ch03-pp-15',
    chapter: 'ch03',
    section: 'agent-friendly-source-control',
    bookRef: 'p. 41',
    kind: 'multiple-choice',
    prompt:
      'Claude Code adds a "Co-Authored-By" trailer with the model\'s name to its commits. What does the chapter advise?',
    choices: [
      {
        text: 'Leave it in, so anyone reading the history knows which colleague, human or model, wrote the change',
        correct: true,
        feedback:
          'Right. That is honest attribution, and GitHub treats such trailers as crediting the commit to multiple authors.',
      },
      {
        text: 'Remove it, because GitHub only allows one author per commit',
        correct: false,
        feedback:
          'No. GitHub uses Co-authored-by trailers exactly to attribute a commit to multiple authors.',
      },
      {
        text: 'Remove it, since the human who approved the change is the only author that matters',
        correct: false,
        feedback:
          'No. The chapter asks for honest attribution: a reviewer should know the change came from a model.',
      },
    ],
  },
]
