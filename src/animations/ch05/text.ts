// Titles and text alternatives for the Chapter 5 animations (story #87).
// Kept apart from the components so content/chapters/ch05/animations.ts can list them
// without loading the animation code.

export const duplicateReruns = {
  title: 'One failure, two events, two reruns',
  description:
    'Based on Figure 5.1, the CircleCI incident of December 2025. The top row shows what should happen: a workflow fails, the platform publishes one completion event, and automatic reruns start one rerun. The bottom row shows what happened after a code change introduced a race: a workflow that failed while its jobs were shutting down published its completion event twice, and each copy started a rerun of its own. Starting a rerun is not idempotent, and a rerun that failed the same way could publish copies of its own. Before the change was rolled back, 38 projects had 33,135 duplicate workflows.',
}

export const recordFirst = {
  title: 'Record first, so the second copy is refused',
  description:
    "Based on Figure 5.3. Two copies of the same event, both carrying ID 5f3c, arrive at the same moment. In the top half the receiver checks the record, starts the rerun, then records the ID. Both copies check before either has written anything, so both find nothing, both start a rerun, and the record ends up holding the same ID twice. In the bottom half the receiver records the ID first, in a table with a unique constraint that allows one row per ID. The first copy's row goes in and its rerun starts; the second copy's insert is refused by the database, so only one rerun happens. Doing the check as part of the write leaves no gap for the second copy to slip through.",
}
