import type { Explanation } from '../../types'

// Idea to Plan: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch03-ex-01',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'Ch 3, pp. 32–33 (Figure 3.1)',
    title: 'From idea to stories: epics, stories and acceptance criteria',
    body: `Left on its defaults, an agent starts writing code as soon as you finish describing what you want. Claude Code, for example, starts Pro, Max and Team sessions in **auto mode**, which skips routine permission prompts. The risk is that your first real look at the work comes **after** the code exists, the most expensive moment to learn you and the agent meant different things.

Teams avoid that by turning an idea into a series of written documents, a **chain of artifacts**, before any code appears. Each document can be reviewed before the next one is produced. The book follows one idea: customers want their **order history as a spreadsheet**.

- **Epic**: a large body of work that gets split into smaller stories (and usually spans several sprints). "Export order history" is an epic.
- **Story**: a short, informal description of one feature from the end user's point of view, in the form **As a ___, I want to ___ so that I can ___**. The export epic splits into three: download the history, choose a file format, and email links to large files.
- **Acceptance criteria**: clear, short, **testable** conditions a story must meet to count as done, each one something the customer can check. For the download story: the file opens in Excel, and every order in the chosen range is included.

Acceptance criteria say **what** result is needed, not **how** to build it. The "how" lives further down the chain, in the **design record** (ADR) and the **implementation plan**.`,
  },
  {
    id: 'ch03-ex-02',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'Ch 3, pp. 33–34 (Figure 3.2)',
    title: 'Plan mode and templates: let the agent draft, you review',
    body: `Every artifact in the chain is just a **plain text document**. That means an agent can read the artifacts above its task for context and draft the one below it for a person to review.

**Plan mode** is built for exactly this. In Claude Code it has the agent research and **propose** changes without making them, and edits stay blocked until you approve the plan. Anthropic's advice at this stage is to ask for a detailed implementation plan.

The idea is common across agents: **Cursor**, OpenAI's **Codex**, Google's **Gemini CLI** and **GitHub Copilot** each have a mode called plan mode, and Gemini CLI turns it on **by default**.

- **Without plan mode**: codebase → edits right away
- **With plan mode**: codebase → **plan** → **you approve** → edits

Whoever drafts an artifact, a person still has to judge it. **Templates** help both writer and reviewer by giving every artifact a predictable shape. The story sentence is a template, and its blanks work as a **completeness check**: an empty blank points to a choice nobody has made. (The book collects its other templates in Appendix B.)`,
  },
  {
    id: 'ch03-ex-03',
    chapter: 'ch03',
    section: 'spec-driven-development',
    bookRef: 'Ch 3, pp. 34–35 (Figure 3.3)',
    title: 'Spec-driven development: the spec is the source of truth',
    body: `In **spec-driven development**, the written specification comes **first** and stays the **authoritative** description of the system. Code is generated from the spec and checked against it.

Example: the order-history export ships, then a customer asks for a second file format. Under this discipline that request is really a **change to the spec** (the story, its acceptance criteria and the plan). You edit the spec first, then bring the code back in line with it.

- spec → **generates** → code
- code → **checked against** → spec
- a change request → edits the **spec**, not the code

Two industry examples from the book:

- **GitHub** open-sourced a toolkit for this workflow called **Spec Kit**.
- **Amazon** built a whole development environment around it called **Kiro**, which works out requirements, system design and tasks before any code is written.

The artifact chain from the previous sections already fits this definition, so the book treats the whole chain (stories, criteria, plan) as the spec.`,
  },
  {
    id: 'ch03-ex-04',
    chapter: 'ch03',
    section: 'adrs',
    bookRef: 'Ch 3, pp. 35–36 (Figure 3.4)',
    title: "The design record (ADR) and Nygard's five parts",
    body: `An **architectural decision record (ADR)**, also called a **design record**, is a short document that captures **one** architectural decision together with the **reasoning** behind it.

When does a decision deserve one? When its effects reach **beyond a single story**. In the order-history epic, the "email links to large files" story hides such a decision: a full history can be too big to build during a web request or to attach to an email, so exports must be built in a **background job**, stored, and sent as a **link**. The download flow, the format picker and the email delivery all depend on that choice.

The standard form comes from **Michael Nygard** (a **2011** post). An ADR is a short text file with **five parts**:

- **Title**: Background jobs for large exports
- **Context**: A full history can be too large for a web request or an email attachment
- **Decision**: Build each export in a background job, email a link when it's ready
- **Status**: Accepted
- **Consequences**: The export screen needs a pending state, a job queue and file storage are added, and customers with large files wait for an email

Note that consequences include the costs, not just the benefits.`,
  },
  {
    id: 'ch03-ex-05',
    chapter: 'ch03',
    section: 'adrs',
    bookRef: 'Ch 3, p. 36',
    title: 'ADR status, length and audience',
    body: `**Status lifecycle.** A decision usually begins as **proposed** and becomes **accepted** once the stakeholders agree. If a later ADR changes or reverses it, the old one can be marked **deprecated** or **superseded**, with a pointer to the record that replaced it.

Old records are not deleted. If export files someday became small enough to build while the user waits, a new ADR could supersede ADR 1, and the original reasoning would still be in the log for anyone asking **why did we use background jobs?**

**Nygard's guidelines:**

- Keep the whole record to **one or two pages**.
- Write it as if you were **talking to a future developer**.

The book's twist: that future developer is now often an **agent**. Before drafting an implementation plan, the agent reads the accepted ADRs into its context, so good records directly shape what the agent proposes.`,
  },
  {
    id: 'ch03-ex-06',
    chapter: 'ch03',
    section: 'mcp',
    bookRef: 'Ch 3, pp. 36–37',
    title: 'The Model Context Protocol: one standard plug for outside systems',
    body: `Not everything an agent needs lives in the repository. Teams keep epics and stories in a **tracker**, schemas in a **live database**, and monitoring in yet another system. The agent drafting the plan needs to read those too.

The **Model Context Protocol (MCP)** is an **open-source standard** for connecting AI applications to external systems. Its own docs compare it to a **USB-C port** for AI apps: one connector shape instead of a custom cable for each device.

- An **MCP server** exposes one system (say, a tracker or a database) to **any** agent that speaks the protocol.
- The goal is to replace many one-off integrations with a **single protocol**.

Key dates and players from the book:

- **Late 2024**: Anthropic open-sources MCP.
- **OpenAI, Google and GitHub** each document their own MCP support.
- **December 2025**: Anthropic donates MCP to the **Agentic AI Foundation**, a fund under the **Linux Foundation** that Anthropic co-founded with **Block** and **OpenAI**.`,
  },
  {
    id: 'ch03-ex-07',
    chapter: 'ch03',
    section: 'mcp',
    bookRef: 'Ch 3, p. 37 (Figure 3.5)',
    title: 'MCP costs context: check for a CLI first',
    body: `MCP solves the connection problem, but **connections cost context**. Most MCP clients load every server's definitions into the context window **up front**, before any work starts.

Anthropic's figures for a typical **five-server** setup, about **55,000 tokens** in total:

- **GitHub**: ~26,000
- **Slack**: ~21,000
- **Sentry**: ~3,000
- **Grafana**: ~3,000
- **Splunk**: ~2,000

Claude Code reduces this by **deferring** definitions until they're needed, but each server's name and instructions still load at the start of every session.

Often you don't need a server at all. Anthropic's guidance says **command-line (CLI) programs** are the most context-efficient way to reach outside services, because a CLI loads nothing until a command actually runs. For GitHub it recommends the \`gh\` CLI, which Claude already knows how to use.

MCP earns its place **where no such command exists**: it handles authentication and API calls for you, so you don't have to write custom integration code or manage OAuth yourself.

**Rule of thumb:** before connecting a server, check whether the system already ships a command the agent can just run.`,
  },
  {
    id: 'ch03-ex-08',
    chapter: 'ch03',
    section: 'lethal-trifecta',
    bookRef: 'Ch 3, p. 38 (Figure 3.6)',
    title: 'Prompt injection and the lethal trifecta',
    body: `Whatever a connected server sends back goes into the context window as **text the model reads**. Some of that text can be written by people you don't control, for example anyone allowed to open a ticket in your tracker.

**Prompt injection** is an attack that hides instructions inside content the agent reads, hoping the model treats them with the same authority as its real instructions. That is why Anthropic's docs say to connect **only servers you trust**: a fetched page can carry an attacker's words straight into the window.

**Simon Willison** named the dangerous combination the **lethal trifecta**. An agent is at risk when it has all three of:

1. **access to private data**
2. **exposure to untrusted content**
3. **the ability to communicate externally**

With all three, a planted document can trick the agent into reading your private data and **sending it to the attacker**. Willison also points out that MCP makes this easier to stumble into, since it encourages mixing tools from different sources. His advice: avoid the combination entirely.

**As an architecture rule**, treat it as a **partition**: never let one agent hold all three at once. Example from the book: an agent that reads your tracker (untrusted content) and also has production data (private data) should get **no** way to contact the outside world.`,
  },
  {
    id: 'ch03-ex-09',
    chapter: 'ch03',
    section: 'capability-surfaces',
    bookRef: 'Ch 3, pp. 38–40 (Figures 3.7, 3.8)',
    title: 'The four capability surfaces: tools, skills, hooks, subagents',
    body: `Everything an agent does beyond producing text comes through one of **four surfaces**:

- **Tool**: a function the model can **ask** to have run. The model never runs anything itself. It emits a structured request, the surrounding application runs it, and the result comes back into the conversation (this is also called **function calling**). The book uses "tool" only for these functions and calls products like Claude Code or Cursor **agents**.
- **Skill**: a **directory** holding instructions plus supporting files (scripts, templates) that the agent pulls in **only for tasks that call for it**. Until then only its name and description sit in context (**progressive disclosure**). Write one when you keep pasting the same instructions or checklist into chat. Skills follow an open standard, **Agent Skills**, documented by Google, OpenAI and GitHub.
- **Hook**: a command the harness runs **automatically** at fixed points in the agent loop (prompt arrives, model reasons, tool executes, result returns). It gives **deterministic control**: it happens whether or not the model would choose to. Gemini CLI, Codex and Cursor have hooks too.
- **Subagent**: runs a self-contained job in **a separate context window** and hands back just its final report.

**Choosing a surface** (one question each):

- **Must it happen **every time**?**: Surface: hook; Order-history example: the formatting check
- **Should the agent **know how** when the task comes up?**: Surface: skill; Order-history example: the team's export conventions
- **Should it **act on another system**?**: Surface: tool; Order-history example: looking something up in the tracker
- **Would the work's byproducts **crowd the window**?**: Surface: subagent; Order-history example: surveying spreadsheet libraries

Anything that can't be left to the model's discretion belongs in a hook, since discretionary steps sometimes get skipped.`,
  },
  {
    id: 'ch03-ex-10',
    chapter: 'ch03',
    section: 'agent-friendly-source-control',
    bookRef: 'Ch 3, pp. 40–41 (Figure 3.9)',
    title: 'Source control for many agents: worktrees, small PRs, honest credit',
    body: `When several agents work at once, the repository is where they would **collide**. Three habits keep that under control.

**1. A branch per task, and a worktree per session.** A branch gives each task its own diff that a reviewer can judge alone. Git goes further with **worktrees**: extra working directories attached to the **same repository**, each with its own files and its own checked-out branch. Claude Code runs each session in its own worktree so edits in one never touch another's files.

\`\`\`
your-app/
├─ .git                      one shared history
├─ src/
└─ .claude/worktrees/
   ├─ export-screen/         session one, branch worktree-export-screen
   └─ background-job/        session two, branch worktree-background-job
\`\`\`

For the order-history epic, one session builds the export screen while another builds the background job, and neither sees the other's half-finished files.

**2. Keep pull requests small.** Every branch still becomes a PR a person must review. Google's engineering guidance says small changes are reviewed **faster**, reviewed **more thoroughly**, and are **less likely to introduce bugs**, and that reviewers may reject a change simply for being too big. Left alone, an agent tends to write one huge change, so the **plan** should split the work into PRs a person can actually read.

**3. Honest attribution.** By default Claude Code adds a \`Co-Authored-By\` trailer with the model's name to its commits, and GitHub treats such trailers as crediting **multiple authors**. Leave it in, so anyone reading the history knows which colleague, human or model, wrote the change.`,
  },
  {
    id: 'ch03-ex-11',
    chapter: 'ch03',
    section: 'committed-plan',
    bookRef: 'Ch 3, pp. 41–42 (Figure 3.10)',
    title: 'The committed plan and the plan check',
    body: `A plan that lives only in the chat **scrolls away** with it. Anthropic's suggested workflow: have the agent **interview** you, write a complete spec to a file such as \`SPEC.md\`, then start a **fresh session** to carry it out.

Once the plan is **committed beside the code**, it can be pulled, diffed, commented on in review and referred to later. A useful spec is **self-contained**:

- it lists the **files and interfaces** it touches
- it states what is **out of scope**
- it closes with an **end-to-end check** that shows the feature works

The plan should get **approved in review before any of that code is written**.

**Enforcing it.** Because the plan is now a file, an ordinary automated **plan check** can fail any pull request whose code shows up without an approved plan. In the book's example the "Add export screen" PR has passing tests and a clean formatting hook, but the plan check finds no approved plan, so **merging is blocked**.

**After approval** the plan is still useful: a reviewer or subagent can check the finished diff against it. Anthropic suggests a review prompt that names the work to check, the plan to compare it to, and what counts as a finding.

**Why bother?** A mistake caught in the plan costs one page of rewriting. The same mistake caught in the diff wastes finished code, the tests written for it, and the review time already spent. Raise objections while the plan is the only thing that exists.`,
  },
]
