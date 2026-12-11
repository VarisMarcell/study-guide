import type { PracticeProblem } from '../../types'

// The Price of Speed: problems (epic #5, story #108). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 01 - The Price of Speed".
export const problems: PracticeProblem[] = [
  // Token pricing
  {
    id: 'ch01-pp-01',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'p. 2',
    kind: 'multiple-choice',
    prompt:
      'When you send text to a hosted model through its API, what does the provider bill you for?',
    choices: [
      {
        text: 'The number of requests you make',
        correct: false,
        feedback:
          'Request counts matter for rate limits, but the bill itself is not per request. A short request and a huge one cost very different amounts.',
      },
      {
        text: 'The number of tokens sent and returned',
        correct: true,
        feedback:
          'Right. Providers meter by the token, a short fragment of text a few characters long, and publish prices in dollars per million tokens.',
      },
      {
        text: 'The number of words in your prompt',
        correct: false,
        feedback:
          'Not quite. Text is split into tokens by a tokenizer, and a token is usually a fragment of a word, not a whole word.',
      },
      {
        text: 'The number of lines of code the model writes',
        correct: false,
        feedback:
          'No. Lines are not a unit providers bill in. Everything going in and coming out is counted in tokens.',
      },
    ],
  },
  {
    id: 'ch01-pp-02',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'p. 2',
    kind: 'multiple-choice',
    prompt: 'How do providers price the text you send compared with the text the model sends back?',
    choices: [
      {
        text: 'Both are free; you only pay a monthly fee for API access',
        correct: false,
        feedback:
          'No. The API is a metered service: you pay per token. A flat monthly fee is the subscription, which is a separate product.',
      },
      {
        text: 'Only output is billed; input is free',
        correct: false,
        feedback:
          'Not quite. Input is billed too, and in an agent loop that re-sends the whole conversation, input is often most of the bill.',
      },
      {
        text: 'Input and output share one rate per million tokens',
        correct: false,
        feedback:
          'Not quite. The book points out that input and output are priced separately and the two rates rarely match.',
      },
      {
        text: 'Input and output each have their own rate, and the rates usually differ',
        correct: true,
        feedback:
          'Right. Input (what you send) and output (what the model returns) are priced separately, and the rates are rarely the same.',
      },
    ],
  },
  {
    id: 'ch01-pp-03',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'pp. 2–3',
    kind: 'multiple-choice',
    prompt:
      'A provider cuts its per-token price by a third for a new model generation, but the new tokenizer produces about 30% more tokens for the same text. Roughly how much smaller is your bill for the same work?',
    choices: [
      {
        text: 'About 13% smaller',
        correct: true,
        feedback:
          'Right. Two thirds of the old price times 1.3 times the tokens is about 87% of the old bill, so you save roughly 13%, not 33%.',
      },
      {
        text: 'About 33% smaller, as advertised',
        correct: false,
        feedback:
          'Not quite. That ignores the token count. The same text now produces about 30% more tokens, which eats most of the cut.',
      },
      {
        text: 'About 3% smaller (33% minus 30%)',
        correct: false,
        feedback:
          'Not quite. The two changes multiply rather than subtract: 0.67 × 1.3 ≈ 0.87, so the bill is about 13% smaller.',
      },
      {
        text: 'The same, because the cut and the extra tokens cancel out',
        correct: false,
        feedback:
          "Not quite. A one-third cut and 30% more tokens don't cancel. Multiplied together they leave the bill about 13% smaller.",
      },
    ],
  },
  {
    id: 'ch01-pp-04',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'p. 3',
    kind: 'multiple-choice',
    prompt:
      'Each provider sells a family of models in tiers. According to the chapter, what is the first and most common way a team overpays?',
    choices: [
      {
        text: 'Using the small, fast tier for high-volume work',
        correct: false,
        feedback:
          'No. The small, fast tier is meant for high-volume work where speed matters more than depth. That is using it as intended.',
      },
      {
        text: 'Sending ordinary work to the frontier model',
        correct: true,
        feedback:
          'Right. The spread from top to bottom of a family can be more than ten times, so the better question is which tier each job actually needs.',
      },
      {
        text: 'Switching between providers too often',
        correct: false,
        feedback:
          "Not quite. The chapter doesn't blame switching providers. It points at the tier you choose within a family.",
      },
    ],
  },
  {
    id: 'ch01-pp-05',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'p. 7',
    kind: 'multiple-choice',
    prompt:
      "Anthropic's documentation, as quoted in the chapter, puts API-billed agentic development at about how much per developer?",
    choices: [
      {
        text: 'About $20 a month, the price of a Pro subscription',
        correct: false,
        feedback:
          "Not quite. The chapter warns that treating the $20 subscription as a developer's monthly cost gives a forecast too small to survive a serious sprint.",
      },
      {
        text: 'About $52 per active day',
        correct: false,
        feedback:
          "Not quite. About $52 is the worked example's afternoon on an uncached frontier model, not the typical daily figure.",
      },
      {
        text: 'Several thousand dollars a month',
        correct: false,
        feedback:
          'No. That is the kind of scary forecast you get by multiplying the frontier rate by every token, which the chapter says overshoots.',
      },
      {
        text: 'About $13 per active day, or $150–$250 a month',
        correct: true,
        feedback:
          'Right. That is roughly five sessions like the worked example, and a number a team can plan around.',
      },
    ],
  },

  // Subscription vs. API
  {
    id: 'ch01-pp-06',
    chapter: 'ch01',
    section: 'subscription-vs-api',
    bookRef: 'p. 4',
    kind: 'multiple-choice',
    prompt:
      'You pay for a $20-a-month Claude Pro subscription. What does that give you on the Claude API?',
    choices: [
      {
        text: 'Nothing: the subscription and the API are separate products with separate meters',
        correct: true,
        feedback:
          'Right. Paying for one earns you nothing on the other. Both Anthropic and OpenAI say so, and new customers still get caught by it.',
      },
      {
        text: '$20 of API credit each month',
        correct: false,
        feedback:
          "Not quite. The subscription buys usage inside the provider's own apps. API usage is billed separately, per token.",
      },
      {
        text: 'Unlimited API usage at a discounted rate',
        correct: false,
        feedback:
          "No. The subscription gives a generous but limited allowance in the provider's apps, and no discount on the API.",
      },
    ],
  },
  {
    id: 'ch01-pp-07',
    chapter: 'ch01',
    section: 'subscription-vs-api',
    bookRef: 'pp. 4–5',
    kind: 'multiple-choice',
    prompt:
      'You use Claude Code with a Pro subscription, but an API key is also set in your environment. What happens?',
    choices: [
      {
        text: 'Claude Code uses the subscription first, then falls back to the key',
        correct: false,
        feedback:
          'Not quite. There is no fallback order. When the key is present, Claude Code bills the key, and the subscription goes unused.',
      },
      {
        text: 'Claude Code refuses to start until you remove one of them',
        correct: false,
        feedback: 'No. It starts without complaint, which is why this is easy to miss.',
      },
      {
        text: 'Claude Code quietly bills the API key at standard per-token rates',
        correct: true,
        feedback:
          "Right. The key is charged per token while the subscription's included usage sits idle.",
      },
      {
        text: 'Usage is split evenly between the subscription and the key',
        correct: false,
        feedback: 'Not quite. Nothing is split. The key gets all the usage at standard rates.',
      },
    ],
  },
  {
    id: 'ch01-pp-08',
    chapter: 'ch01',
    section: 'subscription-vs-api',
    bookRef: 'p. 5',
    kind: 'multiple-choice',
    prompt:
      'The chapter says the first budgeting skill of agentic engineering is not arithmetic. What is it?',
    choices: [
      {
        text: 'Picking the provider with the lowest headline price',
        correct: false,
        feedback:
          'Not quite. Headline prices can mislead (think of the tokenizer change). The first skill is knowing what you are being billed on.',
      },
      {
        text: 'Bookkeeping: knowing which meter each of your tools is drawing from',
        correct: true,
        feedback:
          'Right. Some tools accept either a subscription or an API key, so you need to know which one each tool is actually charging.',
      },
      {
        text: 'Writing shorter prompts',
        correct: false,
        feedback:
          "No. Shorter prompts can help, but the chapter's first skill is tracking which meter each tool uses.",
      },
    ],
  },

  // Prompt caching
  {
    id: 'ch01-pp-09',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'p. 5',
    kind: 'multiple-choice',
    prompt: 'Why does each step of an agent loop re-send the whole conversation so far?',
    choices: [
      {
        text: 'The API remembers nothing between calls',
        correct: true,
        feedback:
          'Right. Each call stands alone, so every step must send the full history just to add one new action. Without caching, a ten-step session pays for its opening context ten times.',
      },
      {
        text: 'Re-sending makes the model answer faster',
        correct: false,
        feedback:
          'No. Re-sending adds input tokens to every step. It happens because the API keeps no memory, not because it speeds anything up.',
      },
      {
        text: 'Providers require it so they can bill more',
        correct: false,
        feedback:
          'Not quite. It follows from the API keeping no state between calls, and providers offer prompt caching to soften the cost.',
      },
      {
        text: "It doesn't; the provider stores the conversation for you",
        correct: false,
        feedback:
          'Not quite. The API is stateless. Caching stores recently processed input to make re-reading it cheaper, but you still send it each time.',
      },
    ],
  },
  {
    id: 'ch01-pp-10',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'p. 5',
    kind: 'multiple-choice',
    prompt: 'With prompt caching, what is a repeated prefix that is read from the cache billed at?',
    choices: [
      {
        text: 'Nothing: cached input is free',
        correct: false,
        feedback: 'Not quite. Cache reads are cheaper, but they are not free.',
      },
      {
        text: 'Half the base input rate',
        correct: false,
        feedback:
          'Not quite. The discount is bigger than that: cache reads cost a tenth of the base rate.',
      },
      {
        text: 'A tenth of the base input rate',
        correct: true,
        feedback:
          'Right. A repeated prefix is re-read at about 0.1× the normal input price, which is why caching changes the cost of agent loops so much.',
      },
      {
        text: 'The output rate',
        correct: false,
        feedback:
          'No. A cache read is still input, and it is billed at a fraction of the input rate, not at the output rate.',
      },
    ],
  },
  {
    id: 'ch01-pp-11',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'p. 5',
    kind: 'multiple-choice',
    prompt:
      'Anthropic charges a premium to write to the cache. Why does the chapter say an agent loop still comes out ahead?',
    choices: [
      {
        text: 'The write premium is refunded at the end of the month',
        correct: false,
        feedback: 'No. The chapter mentions no refund. The premium is a real cost.',
      },
      {
        text: 'Each step re-reads what earlier steps wrote, so the cheap reads quickly repay the premium',
        correct: true,
        feedback:
          'Right. Writing the cache is a small bet that you will read it again soon, and a loop that re-sends its history wins that bet on nearly every step.',
      },
      {
        text: 'Caching makes the model produce fewer output tokens',
        correct: false,
        feedback:
          "Not quite. Caching changes what repeated input costs. It doesn't change how much the model writes.",
      },
    ],
  },
  {
    id: 'ch01-pp-12',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'p. 7',
    kind: 'multiple-choice',
    prompt:
      'In the worked example, a 50-step afternoon on Sonnet 5 costs about $10.50 uncached but under $3 with 90% of each request cached. What does the chapter conclude from this?',
    choices: [
      {
        text: 'The price list is the best predictor of what agentic work costs',
        correct: false,
        feedback:
          "Not quite. The point is the opposite: the price list predicted none of the example's figures.",
      },
      {
        text: 'Caching only matters on frontier models',
        correct: false,
        feedback:
          'No. The example shows caching cutting the Sonnet 5 afternoon from about $10.50 to under $3, so it matters on mid-tier models too.',
      },
      {
        text: 'The cache write premium cancels most of the savings',
        correct: false,
        feedback:
          'Not quite. Even after counting the write premium, the cached afternoon costs less than $3.',
      },
      {
        text: 'The real cost is set by the mechanics, like model choice and caching, more than by the price list',
        correct: true,
        feedback:
          'Right. The drop from about $50 to $10 to $3 came from choosing a tier and caching, not from the listed price.',
      },
    ],
  },

  // Rate limits
  {
    id: 'ch01-pp-13',
    chapter: 'ch01',
    section: 'rate-limits',
    bookRef: 'p. 6',
    kind: 'multiple-choice',
    prompt:
      'Both a rate limit and a monthly spend cap return HTTP 429 "Too Many Requests." What tells them apart?',
    choices: [
      {
        text: "A rate-limit response includes a retry-after header; a spend-cap response doesn't, so you have to inspect the error body",
        correct: true,
        feedback:
          'Right. Same status code, but only the rate limit says how long to wait. To be sure which one you hit, check the error details.',
      },
      {
        text: 'They use different status codes, 429 and 402',
        correct: false,
        feedback:
          'Not quite. The chapter stresses that both return the same 429 status code, which is what makes them easy to confuse.',
      },
      {
        text: 'There is no way to tell them apart',
        correct: false,
        feedback: 'No. The retry-after header and the error body tell you which ceiling you hit.',
      },
    ],
  },
  {
    id: 'ch01-pp-14',
    chapter: 'ch01',
    section: 'rate-limits',
    bookRef: 'p. 6',
    kind: 'multiple-choice',
    prompt:
      'An agent treats every 429 response as "wait a bit, then retry." What happens when it hits the monthly spend cap?',
    choices: [
      {
        text: 'It recovers after a few seconds, like with a rate limit',
        correct: false,
        feedback:
          "Not quite. A spend cap doesn't refill continuously. It stays in force until the month turns or your usage tier rises.",
      },
      {
        text: 'It keeps waiting and retrying until the first of the month',
        correct: true,
        feedback:
          "Right. Rate limits are worth retrying; billing errors never are. An agent that can't tell them apart waits until the cap resets.",
      },
      {
        text: 'The provider switches it to a cheaper model',
        correct: false,
        feedback: 'No. The chapter describes no automatic switch. The requests are simply refused.',
      },
    ],
  },
  {
    id: 'ch01-pp-15',
    chapter: 'ch01',
    section: 'rate-limits',
    bookRef: 'p. 6',
    kind: 'multiple-choice',
    prompt:
      "Why does the chapter say a well-cached agent is harder to throttle on Anthropic's API?",
    choices: [
      {
        text: 'Cached requests skip the 429 check entirely',
        correct: false,
        feedback:
          "Not quite. Requests are still subject to limits. What changes is that cached input doesn't count toward one of them.",
      },
      {
        text: 'Caching raises your monthly spend cap',
        correct: false,
        feedback:
          "No. The cap goes up when your usage tier rises. Caching lowers what you spend, but it doesn't change the cap.",
      },
      {
        text: 'Cached input does not count toward the input-token limit',
        correct: true,
        feedback:
          "Right. Cache reads are exempt from Anthropic's input-token limits, so caching makes an agent both cheaper and less likely to hit the rate limit.",
      },
      {
        text: 'Cached requests are sent to a different server',
        correct: false,
        feedback:
          "Not quite. The chapter says nothing about servers. The benefit is that cached input isn't counted toward input-token limits.",
      },
    ],
  },
]
