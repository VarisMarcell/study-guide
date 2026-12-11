// Titles and text alternatives for the Chapter 2 animations (story #84).
// Kept apart from the components so content/chapters/ch02/animations.ts can list them
// without loading the animation code.

export const compaction = {
  title: 'Compaction: the window is cut back, the transcript keeps growing',
  description:
    'Based on Figure 2.2. A line shows what the model sees. It climbs as the session goes on until it reaches the dashed context limit. Compaction then cuts it back down: older tool output is dropped and earlier turns are replaced by a condensed summary. The line climbs again and is cut back again. The window itself never gets bigger. Meanwhile a second line, the full transcript saved on disk, keeps climbing past the limit, because compaction only shrinks the copy the model sees.',
}

export const subagents = {
  title: 'Subagents: the work goes out, only the report comes back',
  description:
    'Based on Figure 2.8. The main conversation hands three self-contained tasks to three subagents: running tests, fetching docs, and processing logs. Each subagent works in a context window of its own, and all three run at the same time. Their windows fill with intermediate steps that never reach the main conversation. When each one finishes, only a short report returns, so the main conversation grows by three small reports instead of everything the subagents read.',
}
