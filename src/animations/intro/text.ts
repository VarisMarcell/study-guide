// Titles and text alternatives for the Introduction animations (story #80).
// Kept apart from the components so content/chapters/intro/animations.ts can list
// them without loading the animation code (same as src/animations/ch01/text.ts).

export const theGap = {
  title: 'The gap between how fast we build and how carefully',
  description:
    'A chart of the last few years. Two lines start together on the left. The line for what we can build curves steeply upward, because an engineer working with AI agents can now produce in an afternoon what a team used to ship in a sprint. The line for how carefully we know how to build barely rises, because review capacity has not grown. The space between the two lines widens and is labelled "this book": closing that gap is what the book is about.',
}

export const slowerIsntSafer = {
  title: "Why slower isn't safer",
  description:
    'Two lanes of code changes move toward production over the same stretch of time. Squares are sound changes; the diamond is a flawed one. The top lane goes slower and has no gates: it ships only two changes, and its flawed change still reaches production, just later. The bottom lane moves fast and sends every change through gates, like the delivery pipeline in Part I of the book: it ships many more changes, and the gates pull the flawed change aside before it reaches production. Going slower only puts the top lane behind. What keeps production safe is the pipeline, not the pace.',
}
