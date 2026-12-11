import type { Explanation } from '../../types'

// The Price of Speed: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch01-ex-01',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'Ch 1, pp. 1–3 (Figures 1.1, 1.2)',
    title: 'Tokens, tokenizers and why the price list can mislead you',
    body: `Every agent runs on a **large language model**: a program that takes text in and produces text out. Providers such as Anthropic, OpenAI and Google host these models and sell access as a metered service.

The meter counts **tokens**, short fragments of text a few characters long. A **tokenizer** splits everything you send (**input**) and everything the model returns (**output**) into tokens. Prices are quoted in dollars per million tokens, and input and output almost always have different rates.

The catch is that the tokenizer can change between model generations, so the unit you budget in is not fixed. The book's example:

- A new model is announced with a price cut of **one third**.
- Its tokenizer turns the same text into about **30% more tokens**.
- 0.67 × 1.3 ≈ 0.87, so the bill only drops by about **13%**, not 33%.

Nobody is being dishonest here, but if you budget from the price list alone you can be off by double digits. That is the lesson of the whole chapter in miniature.`,
  },
  {
    id: 'ch01-ex-02',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'Ch 1, pp. 3–4 (Table 1.1)',
    title: 'Model tiers: pick the tier the job needs',
    body: `Each provider sells a **family** of models, not a single one:

- a **frontier model**, the most capable (and most expensive) one they offer
- one or more **middle tiers** that give up some capability for a lower price
- a **small, fast tier** for high-volume work where speed matters more than depth

The price gap between the top and bottom of one family is large. When the book was written it was more than **ten times** at more than one major provider.

So the useful question is not "which model is best?" but **"which tier does this job actually need?"** Sending routine work to a frontier model is the first and most common way teams overpay.`,
  },
  {
    id: 'ch01-ex-03',
    chapter: 'ch01',
    section: 'subscription-vs-api',
    bookRef: 'Ch 1, pp. 4–5',
    title: 'Subscription vs. API: two separate meters',
    body: `There are two ways to pay for these models:

- **The API**, metered per token.
- **A flat-rate subscription** (for example Claude Pro or ChatGPT Plus, $20 a month), which gives a generous but limited amount of use inside the provider's own apps.

These are **separate products with separate meters**. Paying for one gives you nothing on the other.

This gets expensive when a tool accepts either kind of credential. Claude Code, for example, can run on a Pro subscription's included usage, but if an API key is set in your environment (\`ANTHROPIC_API_KEY\`) it quietly bills that key at normal per-token rates instead, while the subscription goes unused.

So the first budgeting skill is bookkeeping, not arithmetic: **know which meter each tool is drawing from.**`,
  },
  {
    id: 'ch01-ex-04',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'Ch 1, p. 5 (Figure 1.3)',
    title: 'Prompt caching: the loop re-buys its past',
    body: `An agent doesn't send one request and stop. It works in a **loop**, and the API remembers nothing between calls, so every step re-sends the whole conversation so far just to add one new action. Without help, a ten-step session pays for its opening context ten times.

**Prompt caching** fixes most of this. The provider stores recently processed input, and when the start of a new request (the **prefix**) matches it, those tokens are re-read at about **one tenth** of the normal input price.

- **OpenAI** applies the discount automatically once a prompt is 1,024 tokens or longer.
- **Anthropic** charges extra to **write** to the cache (1.25× the input rate for a five-minute cache, 2× for one hour). That is a small bet that you will read it again soon, and an agent loop wins that bet on almost every step.

The result: what agentic work really costs depends less on the price list than on **how much of each request is already cached**.`,
  },
  {
    id: 'ch01-ex-05',
    chapter: 'ch01',
    section: 'rate-limits',
    bookRef: 'Ch 1, pp. 5–6 (Figure 1.4)',
    title: 'Rate limits and the spending cliff',
    body: `Providers limit both **how fast** you can use the API (requests and tokens per minute) and **how much** you can spend in a month. Hitting either one returns the same response: **HTTP 429, "Too Many Requests."**

They behave very differently:

- **Refills**: Rate limit: continuously; Monthly spend cap: when the month turns or your usage tier rises
- **\`retry-after\` header**: Rate limit: yes, says how many seconds to wait; Monthly spend cap: no
- **What it means**: Rate limit: wait a moment, then continue; Monthly spend cap: stop: you need more budget

Because the status code is the same, your code has to **look at the error body** to tell them apart (Anthropic marks the spend cap with the error code \`enforced_spend_limit_reached\`). An agent that treats every 429 as "wait and retry" will keep waiting until the first of the month. OpenAI's guidance says the same thing: retry rate limits, never retry billing errors.

One bonus: at Anthropic, cached input does not count toward input-token rate limits, so a well-cached agent is both **cheaper and harder to throttle**.`,
  },
  {
    id: 'ch01-ex-06',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'Ch 1, pp. 6–7 (Figure 1.5)',
    title: 'What an afternoon of agent work actually costs',
    body: `Price-list arithmetic goes wrong in both directions. Multiply the frontier rate by every token your team might send and the estimate is scary enough to cancel the project. Treat a $20 subscription as a developer's monthly cost and the estimate won't survive the first serious sprint.

The book's worked example is an afternoon of **50 agent steps**, each carrying about **100,000 tokens** of context, so about **5 million input tokens** in total:

- frontier model, no caching: about **$52.50**
- Sonnet 5, no caching: about **$10.50**
- Sonnet 5 with 90% of each request cached: about **$2.65**, even after paying the cache-write premium

None of those numbers comes straight from the price list. The drop from about $50 to under $3 comes entirely from the mechanics: choosing the right tier and caching.

For real-world scale, Anthropic reports API-billed agentic development averaging around **$13 per developer per active day**, or **$150–$250 per developer per month**. That is a budget a team can plan around, as long as the plan is built on these mechanics.`,
  },
]
