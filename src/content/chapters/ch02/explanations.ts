import type { Explanation } from '../../types'

// The Finite Window: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch02-ex-01',
    chapter: 'ch02',
    section: 'effective-context',
    bookRef: 'Ch 2, pp. 10–11 (Figure 2.1)',
    title: 'What the context window holds, and what happens when it overflows',
    body: `A model never looks at your whole project. It only sees what is inside its **context window**, a fixed limit on how much text it can take in together, and that limit is shared by everything you send **and** everything it writes back.

Current frontier models from Anthropic, OpenAI and Google all document windows of roughly **one million tokens** (Anthropic glosses that as over half a million words). That sounds like plenty, but much more than your chat shares that budget:

- the standing instructions (system prompt)
- the description of every tool the model may call, and every tool result
- attached files and images
- the model's own reply, token by token

Caching does not help with space. A cached prefix is **cheaper**, but it still **takes up room** in the window.

**How fast it fills.** An agent's loop re-sends the whole conversation on every step. In the book's example, an agent hunting a bug in an unfamiliar service opens **100 source files** of about **5,000 tokens** each, roughly **500,000 tokens**, before it has run a single test (Figure 2.1).

**Two ways to go over the limit:**

- **The input alone**: The request is rejected with an HTTP **400** ("prompt is too long")
- **Input fits, but the reply runs out of room**: The request runs, and the answer is **cut off** and flagged as hitting the limit

The second case is the sneaky one, because a truncated answer can pass for a complete one.`,
  },
  {
    id: 'ch02-ex-02',
    chapter: 'ch02',
    section: 'effective-context',
    bookRef: 'Ch 2, p. 11',
    title: 'Context rot: quality drops long before the window is full',
    body: `Hitting the hard limit is the obvious failure. The costlier one is quieter: **context rot**, where the model gets less accurate and recalls less as the context gets longer, even though the window is nowhere near full.

Key points:

- What drives it is the **length of the input**, not how close you are to the ceiling.
- Anthropic itself warns that more context is not automatically better.
- The decline is **uneven**. Finding one fact in a long document still works well. What suffers is harder work: combining several pieces of evidence, following detailed instructions, and reasoning across the whole input.
- One benchmark designed to test comprehension (not simple lookup) found that **11 of the 13 models** it tested had already lost **more than half** of their short-context accuracy by **32,000 tokens**. (The book notes those models are older than today's generation, so read it as a direction, not a current measurement.)

So a big advertised window is not the same as a big **effective** window. Keeping context lean is about quality first.`,
  },
  {
    id: 'ch02-ex-03',
    chapter: 'ch02',
    section: 'compaction',
    bookRef: 'Ch 2, pp. 12–13 (Figure 2.2)',
    title: 'Compaction: shrinking the conversation, and what gets lost',
    body: `**Compaction** is the standard fix for a filling window. Most coding agents do it in **two stages**:

1. throw away older **tool outputs**
2. replace the earlier conversation with a **condensed summary** of what happened

Codex, Gemini CLI, Cursor, Copilot's agent mode and Claude Code all compact on their own, each at a threshold it picks.

**What it does not do:** it never makes the window bigger. The working copy gets smaller so the agent can keep going under the **same** limit (Figure 2.2 shows the window being cut back again and again).

**The cost.** Compaction is lossy. Anthropic's documentation, unusually for a vendor, says so plainly: the summary replaces the word-for-word conversation, full tool outputs and intermediate reasoning disappear, and **detailed instructions given early on may be lost**.

The tools tell you **that** compaction happened, but not **what** was dropped: no diff, no inventory, no error. You usually find out indirectly, when the agent repeats work or stops following an earlier instruction.

**The safety net.** Only the model's working copy is condensed.

- Claude Code still saves the full session to a file under the \`.claude\` folder in your home directory.
- Anything the agent re-reads from disk on every request (a standing instructions file, notes in the project) never goes through the summarizer.

The rule to remember: **anything that has to last the whole task belongs in a file, not in the chat.**`,
  },
  {
    id: 'ch02-ex-04',
    chapter: 'ch02',
    section: 'handoffs',
    bookRef: 'Ch 2, p. 13 (Figure 2.3)',
    title: 'Note-taking and handoffs: let the session end on purpose',
    body: `A second strategy is to stop trying to keep one session alive. When the window starts to fill:

1. have the agent write a **handoff file**: what was done, what was learned, what is left
2. **end** the session deliberately
3. start a **fresh** session that reads the handoff file before doing anything else

The task carries forward; the old conversation does not. Each new window starts clean (Figure 2.3).

Anthropic calls the general habit **structured note-taking**: the agent keeps lasting notes **outside** the conversation, so a later session can resume work that no longer fits in the window. It lists this next to compaction as a standard tool for long tasks.

At least one commercial agent (Amp) went further and **removed compaction entirely**, replacing it with an explicit handoff command. Its reasoning: compaction is lossy and encourages long, wandering threads where summaries pile on summaries.`,
  },
  {
    id: 'ch02-ex-05',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'Ch 2, pp. 13–15 (Figure 2.4)',
    title: 'Memory files and their three problems: cost, attention, staleness',
    body: `An **artifact** is a file the agent deliberately leaves behind so some information outlasts the session (a handoff file is one). The most important artifact is the **memory file**: a standing document the agent reads at the start of **every** session, holding what it should know without being told again.

- **Claude Code**: \`CLAUDE.md\`
- **Gemini CLI**: \`GEMINI.md\`
- **Codex and many others**: \`AGENTS.md\`

**What belongs in it:** things you would otherwise repeat every session, such as build commands, repository layout, conventions reviewers enforce, and corrections you have already made. Most tools allow several levels, for example a personal file (not committed) and a project file committed for the whole team, each tool with its own rule for which one wins. Claude Code also keeps a memory directory the agent writes itself.

**Three problems:**

- **Cost.** The file is sent with every request and rarely shrinks, so each line keeps costing tokens for as long as the project lives.
- **Attention.** Adherence falls as the file grows. Anthropic advises staying **under 200 lines**; GitHub puts the drop-off near **1,000 lines**; Codex simply stops reading at a fixed size without saying what it skipped.
- **Staleness.** Nothing in the file expires. When the codebase changes, the old rule keeps loading and the agent keeps applying it (Figure 2.4). Because the error comes from the memory file, a code review won't catch it.

**Did you know?** Claude Code silently skips a \`CLAUDE.md\` over **4 MiB**, and Codex stops building its instruction chain at **32 KiB** by default.`,
  },
  {
    id: 'ch02-ex-06',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'Ch 2, pp. 15–16 (Figures 2.5, 2.6)',
    title: 'Linked-list memory and progressive disclosure',
    body: `All three memory-file problems come from one design choice: **one big file, loaded in full, every time**. The fix borrows from data structures.

**Linked-list memory** (the author's term):

- The always-loaded file becomes a **short index**, one line per topic.
- Each line points to a separate topic file on disk (e.g. \`build.md\`, \`reviews.md\`, \`corrections.md\` in Figure 2.5).
- The agent always sees the index and opens a topic file only when the work needs it, using its normal file tools.
- Cost model: the index costs a few hundred tokens per request; the details cost **nothing until used**.

Claude Code's automatic memory works this way: \`MEMORY.md\` is an index, its first **200 lines** load at startup, and topic files are read on demand.

**Progressive disclosure** is the same idea applied to skills: only each skill's **name and description** stay in context; the full body loads only when the skill is invoked (Figure 2.6).

**Watch out: an import is not a pointer.** Some tools let a memory file import other files. Claude Code's docs are clear that imported files still load at launch, so a file full of imports is just a long file built from pieces. A real pointer is a **plain path** the agent chooses to follow later.`,
  },
  {
    id: 'ch02-ex-07',
    chapter: 'ch02',
    section: 'memory-files',
    bookRef: 'Ch 2, pp. 16–18 (Figure 2.7)',
    title: 'Structured memory: knowledge graphs, and the evidence so far',
    body: `A newer class of tools tries to automate memory by building a **knowledge graph** of the project: entities connected by labeled relationships, which the agent queries by following links rather than by searching text.

- **Nodes:** functions, services, tables, documents
- **Edges:** relationships, such as which service reads which table

The advantage shows up on questions nobody planned for. A memory file only returns what someone wrote in it; a graph can walk its edges. In Figure 2.7 a query starts at a config flag (\`payment_retries\`) and finds every service that reads it, even though no one wrote that link down.

Examples from the book:

- **Graphify** (spring 2026) appeared days after Andrej Karpathy's "LLM wiki" note. It parses code deterministically, uses a model only to pull concepts from documentation, runs locally, and offers the graph as query tools to Claude Code, Cursor, Codex or Gemini CLI.
- **Zep's Graphiti** tracks how facts **change over time** across sessions; it is seen as a complement to Graphify.

**Do graphs actually beat simpler memory?** The evidence is thin and mostly vendor-run:

- **Mem0**'s own evaluation: its graph version scored **less than 2 points** higher than its flat version.
- **Letta** ("is a filesystem all you need?"): a plain agent with file search tools scored **74%** on the same benchmark where Mem0's best graph result was **68.5%**.

Neither study is independent, and the author found no neutral study showing graphs beat well-kept files. The author's advice for now: stick with **plain files you can read and check yourself**, and wait for structured tools to earn trust.`,
  },
  {
    id: 'ch02-ex-08',
    chapter: 'ch02',
    section: 'subagents',
    bookRef: 'Ch 2, pp. 18–19 (Figures 2.8, 2.9)',
    title: 'Subagents: delegating to a fresh window, and what it costs',
    body: `A **subagent** is another agent that the main agent gives a stand-alone job. It starts with a **new, separate context window** and sends back only its final report.

How it works:

- The subagent does **not** see your conversation. It gets only the prompt the main agent writes for it.
- It works alone with its own tools. Test runs, fetched pages and long logs stay in **its** window.
- Your main conversation holds just the **delegation prompt and the report**.
- Several subagents can run **in parallel**, so independent tasks take as long as the slowest one, not the sum.

Anthropic recommends delegating work that produces a lot of output: **running tests, fetching documentation, processing log files**. As of August 2026, Claude Code, Codex, Gemini CLI, Cursor, Copilot and Amp all offer some version.

**It is not free:**

- **Lossy.** The report is a summary; anything the subagent saw but didn't mention is gone from your view.
- **Tokens.** Every subagent token is billed. Anthropic reports agents use about **4×** the tokens of a normal chat exchange, and multi-agent systems about **15×** (Figure 2.9).
- **The payoff.** In the same report, a lead agent with parallel subagents beat a single agent by **90.2%** on Anthropic's internal research evaluation (not public, and graded by the vendor itself).
- **No steering.** One prompt in, one report out, nothing in between. Amp's manual notes you can't guide subagents mid-task.

Rule of thumb: **delegate jobs you can describe completely before they start; anything that needs mid-course decisions stays in the main conversation.**`,
  },
  {
    id: 'ch02-ex-09',
    chapter: 'ch02',
    section: 'retrieval',
    bookRef: 'Ch 2, pp. 19–20 (Figure 2.10)',
    title: 'Retrieval-augmented generation (RAG) and embeddings',
    body: `Subagents split up the **work**. Retrieval deals with the **knowledge**: projects hold far more text than any window, and most of it is irrelevant to the current question.

**Retrieval-augmented generation (RAG)** means holding off until a question arrives, then fetching just the handful of passages likely to answer it instead of loading everything.

- The name comes from a **2020** paper by **Patrick Lewis** and colleagues at **Facebook AI Research**, which trained the retriever and the model together. Industry kept the name but dropped the joint training.

**The standard pipeline:**

1. Split the text into **chunks** of a few hundred tokens.
2. Turn each chunk into an **embedding**: a list of numbers (a vector) representing its meaning, so chunks on the same idea end up close together even when their wording differs.
3. Embed the **question** the same way.
4. Use **similarity search** to find the nearest chunks.
5. Put the best few into the context window with the question (Figure 2.10).

**When not to bother:** Anthropic puts the line at about **200,000 tokens** (roughly **500 pages**). Below that, just load everything and skip retrieval.`,
  },
  {
    id: 'ch02-ex-10',
    chapter: 'ch02',
    section: 'retrieval',
    bookRef: 'Ch 2, pp. 20–22',
    title: 'Indexed search vs. agentic search for code',
    body: `For codebases, tools split on **how** to find the right text.

- **Example**: Indexed (semantic) search: **Cursor**; Agentic search: **Claude Code**
- **How**: Indexed (semantic) search: Trains its own embedding model, indexes your code in the background, searches by meaning; Agentic search: No index; searches the **live files** at question time with pattern-matching tools (like a developer at a terminal)
- **When the work happens**: Indexed (semantic) search: **Ahead of time**, and again after every code change; Agentic search: **At the moment of the question**
- **Pays in**: Indexed (semantic) search: Upkeep, and the index going **stale**; Agentic search: Tokens and seconds

Evidence on each side:

- Cursor's engineers report about **12.5%** higher accuracy on questions about large codebases with semantic search. The index sits on Cursor's servers, though Cursor says the code itself is not stored in readable form.
- Anthropic's engineers call semantic search usually **faster** but **less accurate**, harder to maintain and less transparent. Claude Code's creator says early versions used a vector database and dropped it, citing security, privacy, staleness and reliability.
- When Anthropic tested a standard embedding pipeline, the right chunk was missing from the top 20 results **5.7%** of the time. Getting that to **1.9%** took rewriting every chunk with added context, adding keyword search, and reranking. Even then, about **1 question in 50** misses.

An index of code is a **memory about the code**, so it can go stale just like a memory file. In practice the line is blurry: Cursor also has exact-match search, and Copilot keeps a server-side index.

**Advice (the author's and Anthropic's):** start with live search (no setup, never stale) and add an index only once waiting becomes the problem.

**Did you know?** \`grep\` is named after the ed editor command \`g/re/p\` (global, regular expression, print). Ken Thompson made it a standalone tool, first shipped in Fourth Edition Unix in **1973**. Agents today usually run **ripgrep**, a **2016** rewrite.`,
  },
  {
    id: 'ch02-ex-11',
    chapter: 'ch02',
    section: 'auditing-the-window',
    bookRef: 'Ch 2, pp. 22–23 (Figure 2.11)',
    title: "Auditing the window: what's in it and what it costs",
    body: `A new session is **not** an empty window. Before you type anything, the system prompt loads, followed by memory files, tool names and skill descriptions (Figure 2.11).

**Seeing what's in the window:**

- **Claude Code**: Command: \`/context\`; Shows: Each part of the window (system prompt, tools, memory files, skills, conversation) plus trimming suggestions
- **Gemini CLI**: Command: \`/stats\`; Shows: Token use
- **Codex**: Command: \`/status\`; Shows: Remaining context capacity
- **Copilot**: Command: \`/context\`; Shows: Includes free space and the buffer reserved for the reply

**Seeing the bill:**

- \`/usage\` in Claude Code shows tokens in, tokens out and cache activity, with a dollar figure computed **locally at list prices**. It is an approximation, and for subscribers it isn't what you pay.
- The **authoritative** numbers come in the **usage block** of every API response: fresh input, output and cache reads.
- The API's **token-counting endpoint** is free and tells you a prompt's size before you send it, but it is an estimate.
- For teams, Claude Code publishes token and cost metrics over **OpenTelemetry**, and the Claude Console has dashboards and spend limits.

Anthropic's enterprise data puts the average around **$13 per developer per active day**, with **9 in 10** users under **$30**.`,
  },
  {
    id: 'ch02-ex-12',
    chapter: 'ch02',
    section: 'spending-tokens-well',
    bookRef: 'Ch 2, p. 23 (Figure 2.12)',
    title: 'Spending tokens well: lean context is about quality, not thrift',
    body: `The patterns in this chapter do cut token use, but that is a side effect. The real goal is a **lean window**, because a crowded window brings context rot, and an agent that reasons badly wastes money even when each run is cheap.

Tokens cost little, and good work often means using plenty of them:

- In Anthropic's analysis of its research agents, **token usage alone explained 80% of the variance** in performance; agents that spent more tended to do better.
- Anthropic's guidance is economic: use a team of agents when the task's value covers the extra cost.

**The comparison in Figure 2.12:**

- An agent's full day: about **$13** (Anthropic's enterprise average).
- Median US software developer: **$133,080 a year** (Bureau of Labor Statistics), about **$64 an hour**, so about **$16** for the first fifteen minutes.

So **$13 < $16**: a whole day of agent work costs less than a developer's first fifteen minutes. The real question is not how to spend fewer tokens but **when spending them is worth it**.`,
  },
]
