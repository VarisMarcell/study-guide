// Titles and text alternatives for the Chapter 6 animations (story #88).
// Kept apart from the components so content/chapters/ch06/animations.ts can list them
// without loading the animation code.

export const quorumPlacement = {
  title: 'Five copies, and where they sit',
  description:
    "Based on Figures 6.4 and 6.5. Five computers each keep a copy of the data, and every change needs three of the five, a quorum, to save it. In the top row all five sit in one building, as Coinbase's matching engine did in May 2026. When the building fails, three of the five go down together, the two left are not a majority, and the quorum is lost. In the bottom row the same five are split two, two, and one across three availability zones. When zone a fails it takes two computers with it, three remain, and the quorum holds. Extra copies protect against a failure only when they do not share the thing that fails.",
}

export const replicaLag = {
  title: 'Reading from a replica that lags',
  description:
    "Based on Figures 6.11 and 6.13. A student drops CPTR-495. The primary database saves the drop, but the read replica receives changes a moment later, so it still lists CPTR-495, and a reload that the replica answers shows the dropped class again. The fix in the bottom half reads by log position. The drop is change 5,120 in the primary's log. Replica A has applied up to change 5,122, which includes the drop, so it can answer the student's reload. Replica B has applied only up to 5,117, so the read must wait or go elsewhere.",
}
