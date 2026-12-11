import type { Explanation } from '../../types'

// The Contract Is the Architecture: explanations (epic #3). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 7 - The Contract Is the Architecture"
// (docs/book/ch07.pdf).
export const explanations: Explanation[] = [
  {
    id: 'ch07-ex-01',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 142–144',
    title: 'What a contract is, and its unwritten parts',
    body: `A **contract** is the set of assumptions one program makes about another: which fields a response has, what type each field is, how large a file can grow. Some of it is written down in documentation or code. The rest exists only as expectations built into the program on the other side, and a change on one side can break those without anyone noticing until the other side fails.

**Cloudflare, November 18, 2025:** a file builder regenerated Bot Management's feature file every five minutes from a database query, and the proxy reserved room for at most 200 features. Two unwritten contracts broke:

- **Builder ↔ database:** the query asked for one table's columns without naming a database, assuming it would only ever see the \`default\` database. A permissions change made the \`r0\` tables visible too, so every column came back twice and the file passed 200 features.
- **Builder ↔ proxy:** the 200-feature limit was written only in the proxy's own code.

The newer Rust proxy's limit check worked, but the code called \`unwrap\` on its result, so the error became a panic and visitors got 500-range errors. Cloudflare called it the first outage in more than six years to stop most traffic through its network.`,
  },
  {
    id: 'ch07-ex-02',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 143, 159',
    title: "Hyrum's Law: users depend on everything they can observe",
    body: `Because a contract includes whatever the other side has come to rely on, its unwritten part keeps growing. **Hyrum's Law** says that with enough users, the written promise doesn't matter: every behavior users can observe will be depended on by somebody.

- A Java method that has never returned \`null\` soon has callers that stop checking for it, so "never returns null" becomes part of its real contract even if the docs never say so.
- Some producers fight this on purpose. TLS reserves meaningless values (such as \`0x0A0A\`) that clients send now and then, so servers keep handling unknown values instead of depending on seeing only known ones.

**GitHub, January 2023:** a Git upgrade changed how source archives were compressed. The files inside were identical, but the bytes and therefore the checksums changed, and builds that pinned those checksums failed across many open-source projects. GitHub rolled back and then wrote the guarantee down: byte-for-byte stable archives for at least a year, with six months' notice before any change.`,
  },
  {
    id: 'ch07-ex-03',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 144–145',
    title: 'Treat your own generated data as untrusted input',
    body: `Cloudflare's bad file came from its own database, so nothing along the way treated it as suspect. But data a system generates for itself is still **untrusted input** at the point where another program reads it, because the reader can't know what went wrong upstream.

- Check that a configuration is **meaningful**, not just well formed. A file that lists the same feature twice parses fine but makes no sense, and a duplicate check would have caught Cloudflare's file even under 200 features.
- When the check fails, **refuse the input safely** instead of crashing. Cloudflare's first listed fix was to check its own generated files as carefully as customer input, at the point where each file is loaded.
- Decide the fallback per case. For Bot Management, Cloudflare now uses the last good configuration where it can, and otherwise lets traffic through with less checking. That suits a bot score, but letting everyone through would be the worse failure for a login check.

A load-time check only protects the program doing the loading. After a second outage on December 5, 2025, from another change sent everywhere at once, Cloudflare now rolls most internal configuration out gradually while watching the network's health.`,
  },
  {
    id: 'ch07-ex-04',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 145, 158',
    title: 'Sentinel values must not look like real answers',
    body: `When a program has no real answer, the value it returns instead is part of the contract too. A value that stands for "no answer" is a **sentinel value**, and it should never look like a real answer to the code that reads it.

Cloudflare's older proxy didn't crash on the bad file. It gave every request a bot score of **0**, which the documentation defines as "not evaluated." But real scores run from 1 (surely a bot) to 99 (surely a person), so 0 sits just below the lowest real score. A site rule that blocks scores below 30 read it as proof of a bot, and sites turned away their own visitors.

**Atlassian, April 2022** shows a close cousin: one API field accepted both site identifiers and app identifiers. A list of whole-site IDs was passed where app IDs were meant, and the API deleted 883 sites belonging to 775 customers. Separate fields, or identifiers that carry their kind in their own text, would have let the API refuse the wrong kind.`,
  },
  {
    id: 'ch07-ex-05',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 150–151',
    title: 'Contract testing and three chances to stop a bad file',
    body: `**Contract testing** checks each side of an interface against a shared record of what the other side expects.

Cloudflare's breaking change came from database permissions, not code, so no test of the builder's code would have run. A check has to run on **every file the builder produces**, in production, against the limits the proxy publishes, before the file goes anywhere. Contract tests still help at the proxy's end: feed it a file with 201 features, or one that lists a feature twice, and pass only if the proxy refuses it and keeps serving with the last good file.

That gives a bad file three chances to be stopped:

1. The **builder's check**, before the file is sent.
2. The **gradual rollout**, after it reaches only a few servers.
3. The **proxy at load time**, which refuses it and keeps the last good one.`,
  },
  {
    id: 'ch07-ex-06',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 147–148',
    title: 'Every service boundary is a contract to keep',
    body: `Inside one program, a compiler (in a language like Java) checks that each call's types match, and both sides ship together in the same release. Split the program into services and that call becomes a network request no compiler checks, between two sides that ship on their own schedules.

Splitting a course registration app into an enrollment service and a billing service, for example, turns one function call into an interface that needs:

- a schema
- a version
- a compatibility check
- a plan for when the other side is down

Before splitting a program into services, count the contracts the split creates, and split only where the team is ready to keep each one.`,
  },
  {
    id: 'ch07-ex-07',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 154–156',
    title: "Don't trust an agent's memory of an interface",
    body: `Research gives little reason to trust a model's memory of an API:

- In a 2025 study, open-source models calling four well-known web APIs from memory invented endpoint addresses up to 39% of the time and parameter names up to 31%.
- Another study found models used deprecated library functions in 25–38% of otherwise reasonable completions, and 70–90% when the surrounding code was itself out of date.
- In a 2026 study, even with structured documentation of the updated interface in the prompt, only about two thirds of the generated code ran without errors.

These studies tested models that are now out of date, but they agree that a model can be wrong about an interface without noticing. So an agent writing a client should work from the producer's **specification**, for example through a Claude Code skill that carries the spec or an MCP server that reads the service's own definitions. A **hook** can run the compatibility check whenever the agent edits a schema, but it sees only the agent's edits, so the same check must run in the build too.

When an agent fixes a crash on bad input, check whether the fix **refuses the input loudly** or quietly substitutes a value later code will misread, like the proxy's score of 0.`,
  },
  {
    id: 'ch07-ex-08',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'pp. 146–147',
    title: 'Backward and forward compatibility',
    body: `- A change is **backward compatible** when the new version keeps working for everything built against the old version.
- A change is **forward compatible** when the old version can cope with what the new version produces.

The two words often describe one change from its two sides. When Stripe adds a field to a response (for example, \`payment_record\` on Payment Intents in a September 2026 release), the new API is backward compatible because existing clients keep working, and the new responses are forward compatible with those clients because each client skips a field it doesn't know.

Forward compatibility has to be built into the old side in advance, since old code can't know what a later version will send. Stripe also lists adding new **event types** as a compatible change and tells customers to handle unfamiliar ones gracefully. A webhook handler that recognizes only \`payment_intent.succeeded\` and \`payment_intent.payment_failed\` stays forward compatible if it skips every other type.

Because the two sides of an interface are never updated at exactly the same moment, each must work with both versions of the other for a while.`,
  },
  {
    id: 'ch07-ex-09',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'pp. 148–149',
    title: 'Schemas and which changes are safe',
    body: `A **schema** is a written description of a data format: each field, its type and whether it is required. **Protocol Buffers** gives every field a number that identifies it in the encoded message.

What happens to existing readers after a schema change:

- **Add an optional field:** safe. Old readers ignore a field they don't know.
- **Rename a field:** depends. Protocol Buffers matches fields by number, JSON by name.
- **Remove a field and reserve its number:** depends. Readers that still use it get an empty default.
- **Add a value to a fixed list** (like a new order status): depends. The format survives, but code expecting only the known values may not.
- **Change a field's type:** breaks. The old reader decodes the new value wrongly.
- **Reuse a removed field's number:** breaks. If field 3 once held an email address and is later given to a phone number, old programs read each phone number as an email address. That's why a deleted field's number must be marked \`reserved\`.`,
  },
  {
    id: 'ch07-ex-10',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'pp. 149–150',
    title: 'Automated compatibility checks with oasdiff',
    body: `A rule is only as good as the check that enforces it, so a compatibility check should run automatically every time someone changes an interface's written contract. For a web API, that contract is often an **OpenAPI** description listing each address (like \`/orders/{id}\`) and the fields each request and response carries.

The open-source tool **oasdiff** compares two versions of an OpenAPI description and reports changes that can break existing clients. It asks a backward-compatibility question: does a client written for version 1 still work against a version 2 server?

- Adding \`coupon_code\` to the \`GET /orders/1042\` **response** is fine. A version 1 client still finds \`order_id\` and \`total\` and skips the new field.
- Making \`coupon_code\` **required** in every \`POST /orders\` **request** is breaking. A version 1 client sending \`{"total": 24.50}\` is now sending an invalid order.

With \`--fail-on ERR\`, oasdiff exits with an error on a breaking change, which can stop an automated build before it ships.

The other direction matters when the client ships first, like a phone app update that reaches users before the server is upgraded. A version 1 server accepts a new client's extra \`coupon_code\` only if it ignores unknown fields. A server that rejects them refuses the order.`,
  },
  {
    id: 'ch07-ex-11',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'p. 151',
    title: 'Versioning a public API',
    body: `A public interface can't be upgraded in step with every client, so its owner gives it **versions**.

**Stripe** runs every request against a specific API version, which decides what parameters the request can send and what shape the returned objects have:

- An account's default version is set by its **first request**, so a program keeps receiving the same shapes until the account's owner chooses to upgrade.
- Since September 2024, Stripe has released a new version **every month with no breaking changes**, plus **two major versions a year** that may contain them.
- Stripe recommends that each program **name the version it was written against** in a header, such as \`Stripe-Version: 2026-09-30.endive\` (a date plus a code name), so it doesn't depend on an account setting someone could change.

The Firefox outage in this chapter's briefs is a warning about the opposite: Mozilla left its load balancers on an "Automatic (default)" setting, so Google's change to that default switched them to HTTP/3 without Mozilla choosing it.`,
  },
  {
    id: 'ch07-ex-12',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'pp. 151–152',
    title: 'Deprecation and Sunset headers',
    body: `A version keeps an old client working until its owner upgrades, but an interface can still be retired. Two HTTP headers, each from its own standard, warn the clients still using it:

- **\`Deprecation\`** says a resource (such as one API address) has been or will be deprecated. It still works, but clients shouldn't build anything new on it. Its value is an \`@\` sign and the number of seconds since 1970. The standard's example is \`Deprecation: @1688169599\`, which is June 30, 2023, 23:59:59 GMT.
- **\`Sunset\`** gives the time after which the resource is expected to stop answering, as an ordinary date. The standard's example is \`Sunset: Sat, 31 Dec 2018 23:59:59 GMT\`.

(Those two example dates come from different standards and are unrelated.)

A client that ignores both headers may find the resource gone one day. So a client should check every response for both and log a warning for its team when either appears.`,
  },
  {
    id: 'ch07-ex-13',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'p. 152',
    title: 'Tolerant readers, and where tolerance stops',
    body: `Producers keep adding to their contracts, so a reader should be ready for the additions a producer is allowed to make. Martin Fowler calls this a **tolerant reader**: it takes only the data it needs and ignores the rest. Stripe gives its clients the same advice, to ignore unfamiliar fields and event types.

The idea goes back to the **robustness principle** from early internet standards: be liberal in what you accept from others. A 1989 standard added that software must not break when a protocol that defines four error codes starts sending a fifth.

**Tolerance stops at the contract.** In 2023 the Internet Architecture Board argued that silently accepting input a specification forbids is almost always wrong, because it hides the problem. By that standard, a feature file with more than 200 features is input to refuse. A tolerant reader can skip a field it doesn't recognize, but it should turn away a file that breaks a published limit, report that it did, and keep working with the last good file. Cloudflare's older proxy did the opposite: it accepted the bad file without an error and scored every request 0.`,
  },
  {
    id: 'ch07-ex-14',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'p. 153',
    title: 'Anti-corruption layers',
    body: `When a new program has to work with an old one whose contract it can't change, a translation layer keeps the old contract from spreading through the new program. Eric Evans named this an **anti-corruption layer** in his book on domain-driven design. It sits between the two systems and translates each request from one system's way of representing data to the other's, so the old system's design doesn't limit the new one.

Example: an old student records system stores a semester as \`202610\` and a status as the single letter \`E\`. The anti-corruption layer turns those into the registration app's own terms, **Fall 2026** and **enrolled**.

- Only one small part of the app knows the old format.
- When the old system changes, only the layer has to change with it.`,
  },
  {
    id: 'ch07-ex-15',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'pp. 153–154',
    title: 'The strangler fig: replacing a system without stopping it',
    body: `Martin Fowler named the **strangler fig** approach after a vine that grows around a tree until it takes the tree's place. A new system grows around the edges of the old one and takes over **one feature at a time**.

- A **facade** receives every request and sends each one to whichever system now owns that feature, old or new.
- Customers keep using the same interface and don't know a migration is under way.
- An anti-corruption layer often helps the old and new systems run side by side.

The approach works only because **the contract customers see holds still** for the whole migration. Fowler's original 2004 article warns that even old bugs often need to be added to the rewritten system, which is exactly what Hyrum's Law predicts: someone has come to depend on them.`,
  },
]
