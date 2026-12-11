// Titles and text alternatives for the Chapter 1 animations (story #83).
// Kept apart from the components so content/chapters/ch01/animations.ts can list them
// without loading the animation code.

export const tokenMeter = {
  title: 'The meter runs on both sides of the model',
  description:
    'Based on Figure 1.1. Your text goes into a tokenizer, which splits it into input tokens. The model reads those tokens and produces output tokens, which become its reply. Two meters run underneath: one counts input tokens and one counts output tokens, and each has its own price per million tokens. Using Sonnet 5 from Table 1.1, input costs $2 per million and output costs $10, so the same number of tokens fills the output meter five times as far as the input meter.',
}

export const cacheLoop = {
  title: 'Prompt caching: the agent loop re-sends its past',
  description:
    'Based on Figures 1.3 and 1.5. An agent runs in a loop, and every step re-sends the whole conversation so far plus one new piece at the end. Four steps appear one after another, each a longer bar: the repeated part grows every step and is read from the cache at a tenth of the input price, while only the new part is billed at full price. Below, the book prices the same fifty-step afternoon on Sonnet 5: $10.50 with no cache, and $2.65 with 90% of each request cached.',
}
