// Titles and text alternatives for the Chapter 3 animations (story #85).
// Kept apart from the components so content/chapters/ch03/animations.ts can list them
// without loading the animation code.

export const artifactChain = {
  title: 'The artifact chain: from idea to code, reviewed at every step',
  description:
    'Based on the order-history example in Figures 3.1 and 3.2 and on page 42. An idea, that customers want their order history as a spreadsheet, is written down again and again on its way to code. It becomes an epic (export order history), then a story (download my order history), then acceptance criteria (the file opens in Excel and includes every order in the range), then a design record (ADR 1: background jobs for large exports), then an implementation plan. Each artifact appears in turn and is checked off as reviewed before the next is written. Only after you approve the plan is the code written. Catching a mistake in the plan means rewriting a page; catching the same mistake in the code means throwing away finished code and its tests.',
}

export const lethalTrifecta = {
  title: 'The lethal trifecta: never give one agent all three',
  description:
    'Based on Figure 3.6. An agent in the middle gains three capabilities one at a time: access to private data, exposure to untrusted content, and a way to communicate externally. Each one alone looks harmless. Once the agent holds all three, a planted instruction arrives inside the untrusted content, the agent reads the private data, and the data is sent out through the external channel. The lesson is a partition rule: never let a single agent hold all three capabilities at once.',
}
