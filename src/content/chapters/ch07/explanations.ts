import type { Explanation } from '../../types'

// The Contract Is the Architecture: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch07-ex-01',
    chapter: 'ch07',
    section: 'the-incident',
    bookRef: 'Ch 7, pp. 137–142 (Figures 7.1–7.4)',
    title: 'The incident: how a permissions change took down Cloudflare',
    body: `**Cloudflare** sits between websites and their visitors (335 cities, about 115 million requests per second on average). Software on each server, the **core proxy**, handles every request. One service inside it, **Bot Management**, gives each request a **bot score** from 1 (almost surely a bot) to 99 (almost surely a person). Site owners write rules on that score, such as blocking anything under 30.

The score comes from a machine learning model that judges requests by **features**. The feature list lives in a **configuration file** that is rebuilt **every five minutes** and pushed to every server. The proxy reserves room for at most **200 features**; normal use was about **60**.

The chain of events on **November 18, 2025** (all times UTC):

1. **11:05**: Cloudflare began gradually giving database users explicit read permission on the \`r0\` tables, which they had previously reached only through \`default\`.
2. The file builder's query on \`system.columns\` named the table (\`http_requests_features\`) but **not the database**. On a machine that had the new permission, it got every column twice, once from \`default\` and once from \`r0\`.
3. The file filled with duplicate features and went **over 200**.
4. **11:28**: The newer proxy (written in **Rust**) saw the limit check fail and called \`unwrap\` on the error, which **panics**. Request threads died and visitors got **500-range errors**.
5. The older proxy (NGINX + Lua) didn't crash. It gave every request a score of **0**, so sites that block low scores **blocked their own visitors**.

Because each new file was built on whichever machine ran the query, files came out good or bad depending on whether that machine had the change yet, so the network **kept failing and recovering**. Engineers first suspected a huge attack (made more believable when the separately hosted status page went down by coincidence).

By **13:37** they had found the file; at **14:24** they stopped new files; by **14:30** a known-good file was everywhere; full recovery took until **17:06**. Cloudflare said that in over six years, no earlier outage had cut off most of the traffic flowing through its network.`,
  },
  {
    id: 'ch07-ex-02',
    chapter: 'ch07',
    section: 'the-incident',
    bookRef: 'Ch 7, pp. 142–145 (Figures 7.5, 7.6)',
    title: 'What went wrong: two contracts, both partly unwritten',
    body: `The permissions change set things off, but the crash itself came from an \`unwrap\` call that **converted a limit check that was working correctly into a panic**. Two gaps let the bad file get that far:

- **database → file builder**: The assumption: rows come only from \`default\`; Where it was written: nowhere
- **file builder → proxy**: The assumption: at most 200 features; Where it was written: only inside the proxy's code

The proxy's check itself worked. It just had no **safe way to react** when the check failed. Also, Cloudflare's report describes no check of the file's size before it was sent to every server.

The lessons and fixes the book draws out:

- **Your own data is still untrusted input.** Cloudflare's first listed fix was to treat files generated inside its own systems with the same suspicion as customer input, validating at load time so a bad file is rejected instead of crashing the reader.
- **Check that data is meaningful, not just well formed.** Google's configuration guidance says this. A file listing the same feature twice is valid but meaningless, and a duplicate check would have caught it even under 200.
- **Roll changes out gradually.** On **December 5, 2025**, a different config change pushed everywhere at once kept **28%** of applications behind Cloudflare from being served for about **25 minutes**. Cloudflare now rolls most internal config changes out in stages while watching health.
- **Pick the fallback per case.** For Bot Management, Cloudflare now falls back to its last known good configuration, and if none is usable it lets traffic pass with reduced checking. That fits a bot score, but letting everyone through would be the wrong fallback for a login check.`,
  },
  {
    id: 'ch07-ex-03',
    chapter: 'ch07',
    section: 'unwritten-contracts',
    bookRef: 'Ch 7, pp. 142–143, 159 (Figure 7.5; GitHub brief)',
    title: "Contracts and Hyrum's Law",
    body: `A **contract** is the set of assumptions one program makes about another: which fields a response has, each field's type, how big a file can get, and so on. Some of it is written down (docs, code). The rest exists only as **expectations baked into the other side's code**, and those unwritten parts are the dangerous ones, because one side can change and quietly break them, and the damage only shows up when the other side fails.

**Hyrum's Law** (named for engineer Hyrum Wright): once a system has enough users, someone will depend on **every behavior they can observe**, no matter what the documentation promises. So the unwritten part of a contract keeps growing.

- **Java example:** a method that has never returned null soon has callers that stop checking for null. Not returning null is now part of its real contract.
- **Pushing back on purpose:** TLS reserves meaningless values (such as \`0x0A0A\`) that clients send now and then, so servers keep handling unknown values and never come to rely on seeing only known ones.
- **GitHub, January 2023:** an upgrade to Git 2.38 changed how source archives were compressed. The files inside were identical, but the archive bytes (and so the **checksum**) changed, and builds that pinned checksums failed across many open-source projects. GitHub rolled back and then promised byte-for-byte stability for at least **one year** with **six months' notice** of any change, turning an unwritten part of the contract into a written one.`,
  },
  {
    id: 'ch07-ex-04',
    chapter: 'ch07',
    section: 'unwritten-contracts',
    bookRef: 'Ch 7, pp. 145, 156, 158 (Figures 7.7, 7.16; Atlassian brief)',
    title: 'Sentinel values: "no answer" must not look like an answer',
    body: `What a program returns when it **has no real answer** is part of its contract too. A special value meaning "no answer" is a **sentinel value**.

At Cloudflare, Bot Management's docs define a score of **0** as "not evaluated." But 0 sits just below the real range (1–99), so a rule that blocks scores under 30 read it as the **most bot-like score possible**, and sites turned away real visitors. The rule: a sentinel should **never look like a real answer** to the code that reads it.

The book contrasts two ways to handle the same error (Figure 7.16):

- \`Err(e) => { alert(e); keep_last_good() }\`: refuse the bad file **loudly** and keep serving with the last good one.
- \`Err(_) => score = 0\`: **quietly** substitute a value that later code misreads.

**A close cousin: Atlassian, April 2022.** An internal deletion API accepted **site IDs and app IDs in the same field**. A miscommunication put whole-site IDs on a list meant to remove one app, and the API neither checked nor warned. It deleted **883 sites for 775 customers**; some couldn't work for up to **14 days**. Separate fields, or IDs that carry their kind in their own text, would have let the API refuse a site ID where it expected an app.`,
  },
  {
    id: 'ch07-ex-05',
    chapter: 'ch07',
    section: 'unwritten-contracts',
    bookRef: 'Ch 7, pp. 147–148 (Figure 7.9)',
    title: 'Every service boundary is a contract to keep',
    body: `Inside **one program**, the compiler verifies that the types in a call line up (in a language such as Java). Even where it doesn't, both parts are released together.

Split that program into **separate services** and the call turns into a request sent over the network, which **no compiler verifies**, and each side is released on its own timetable.

The book's example: splitting a course registration app into an **enrollment** service and a **billing** service turns one function call into an interface that needs:

- a schema
- a version
- a compatibility check
- a plan for when billing is down

Maintaining the contract at every boundary is a cost people often miss. So **before splitting, tally up the new contracts**, and only split where a team is prepared to maintain each of them.`,
  },
  {
    id: 'ch07-ex-06',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'Ch 7, pp. 146–147 (Figure 7.8)',
    title: 'Backward vs. forward compatibility',
    body: `Two terms that often describe **one change from its two sides**:

- **Backward compatible:** things built for the old version keep working with the **new** one.
- **Forward compatible:** the **old** version can handle whatever the new one puts out.

**Stripe's example.** Stripe publishes a list of changes it treats as backward compatible, including **adding fields to a response** and **adding new event types**. In a September 2026 release it added a \`payment_record\` field to Payment Intents:

- The new API is backward compatible: existing clients keep working.
- The new responses are forward compatible with old clients, because those clients **skip a field they don't know** and still read \`id\`, \`object\` and \`status\`.

Forward compatibility has to be **designed into the old side ahead of time**, because old code has no way to know what a later release will send. A webhook handler that knows only \`payment_intent.succeeded\` and \`payment_intent.payment_failed\` is forward compatible if it simply skips any other event type, which is what Stripe tells customers to do.

The two sides of an interface never get upgraded at the same instant, so for a while **each side must cope with either version of the other**.`,
  },
  {
    id: 'ch07-ex-07',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'Ch 7, pp. 148–149 (Figure 7.10)',
    title: 'Schemas and which changes are safe',
    body: `A **schema** is a written description of a format, giving every field along with its type and whether it must be present. Teams write schemas down and follow rules for changing them because producers and readers change at different times.

**Protocol Buffers** tags each field with a **number** that stands for it in the encoded message. If you remove a field, mark its number \`reserved\` so it's never reused. If field 3 once held an email and is later reused for a phone number, an old reader will treat every phone number as an email.

What happens to **existing readers** after each kind of change (Figure 7.10):

- **add an optional field**: Readers: survive; Why: they ignore unknown fields
- **rename a field**: Readers: it depends; Why: Protobuf matches by number, JSON by name
- **remove a field (reserve its number)**: Readers: it depends; Why: readers still using it get an empty default
- **add a value to a fixed list (e.g. a new order status)**: Readers: it depends; Why: the format copes, code expecting each value may not
- **change a field's type**: Readers: **break**; Why: old reader decodes the new value wrongly
- **reuse a removed field's number**: Readers: **break**; Why: the email/phone mix-up above`,
  },
  {
    id: 'ch07-ex-08',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'Ch 7, pp. 149–150',
    title: 'Automated compatibility checks (oasdiff)',
    body: `A rule means little without something enforcing it, so a **compatibility check should run by itself** on every change to an interface's written contract.

For a web API that contract is often an **OpenAPI description**, a file that records the API's addresses (such as \`/orders/{id}\`) plus the fields carried by each request and response and which of those are mandatory. The open-source tool **oasdiff** compares two versions and reports changes that can **break existing clients**. With \`--fail-on ERR\` it exits with an error, which can stop an automated build.

The book's order API example:

- v1 answers \`GET /orders/1042\` with \`{"order_id": 1042, "total": 59.99}\`.
- v2 **adds \`coupon_code\` to the response**: safe. A v1 client still finds \`order_id\` and \`total\` and skips the rest.
- v2 **requires \`coupon_code\` in every \`POST /orders\`**: breaking. A v1 client sending \`{"total": 24.50}\` is now sending an invalid order.

oasdiff checks **backward** compatibility (new server, old clients). The reverse direction matters when the **client is released first**, for example a phone app update that users install before the server is upgraded. Forward compatibility asks whether the old v1 server copes with v2 clients. If the new app sends \`coupon_code\` to \`POST /orders\`, the order goes through only if the old server **ignores fields it doesn't know**. A server that rejects unknown fields would turn the order away.`,
  },
  {
    id: 'ch07-ex-09',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'Ch 7, pp. 150–151 (Figure 7.11)',
    title: 'Contract testing and three chances to stop a bad file',
    body: `Cloudflare's breaking change came from **database permissions, not code**, so no test of the file builder's code would ever have run. Code tests alone can't catch that. Instead, a check has to run **on every file the builder produces, in production**, measuring it against limits the proxy ought to publish, before the file is distributed.

**Contract testing** verifies each side of an interface against a **common record of the other side's expectations**. It still helps at the proxy end: a test can hand the proxy a file with **201 features**, or one listing a feature twice, and succeeds only if the proxy **rejects the file and carries on with the last good one**.

Together that gives a bad file **three chances to be stopped**:

1. **The builder's check**, before the file leaves the builder.
2. **The gradual rollout**, once the file has reached just a few servers.
3. **The proxy at load time**, which rejects it and keeps the last good file.

The builder's check is the main defense; the other two catch whatever gets past it.`,
  },
  {
    id: 'ch07-ex-10',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'Ch 7, pp. 154–155 (Figure 7.15)',
    title: "AI angle: don't trust an agent's memory of an API",
    body: `Studies of language models writing calls to real interfaces (Figure 7.15):

- One **2025** study: open-source when open-source models had to call four familiar web APIs without the spec, they made up endpoint addresses in as many as **39%** of cases and parameter names in as many as **31%**.
- Another study: among otherwise plausible completions, **25–38%** used **deprecated** Python library functions, and that jumped to **70–90%** if the code nearby was outdated.
- A **2026** study: even with structured docs for the updated interface in the prompt, only about **two thirds** of the generated code ran without errors.

The models tested are now out of date and none of the studies looked at an agent shipping a client to production, but together they suggest a model can misremember an interface without realizing it.

What to do with an agent like Claude Code:

- Work from the **producer's specification**, not memory. Keep the spec in a **project skill** (loaded only when relevant) or read the service's definitions through an **MCP server**.
- Use a **hook** to run the team's compatibility check whenever the agent edits a schema and block breaking edits. A hook sees only the agent's own edits, so the same check must **also run in the build**.
- When reviewing an agent's fix for a crash on bad input, check whether it **refuses the input loudly** or **substitutes a value** that later code will misread, like the proxy's score of 0.`,
  },
  {
    id: 'ch07-ex-11',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'Ch 7, pp. 151–152, 157 (Figure 7.12; Firefox brief)',
    title: 'API versions, Deprecation and Sunset headers',
    body: `Clients of a public interface can't all be upgraded together, so its owner assigns it **versions**.

**Stripe's approach:**

- Every request runs against a **specific API version**, which fixes what parameters it can send and the shape of what comes back.
- An account's default version comes from its **first request**, and code written against it keeps seeing the same shapes until the owner opts to upgrade.
- Since **September 2024**: a new version **every month** with no breaking changes, plus **two major versions a year** that may break things.
- Stripe recommends naming the version in code with a header such as \`Stripe-Version: 2026-09-30.endive\` (a date plus a code name), which keeps the program from relying on an account setting that someone might change.

**Retiring an interface.** Two HTTP headers, each from its own standard, warn clients still using it:

- **\`Deprecation\`**: Meaning: still works, but build nothing new on it; Standard's example: \`@1688169599\` (seconds since 1970 = June 30, 2023, 23:59:59 GMT)
- **\`Sunset\`**: Meaning: expect it to stop answering after this time; Standard's example: \`Sat, 31 Dec 2018 23:59:59 GMT\`

(The two examples come from different standards, so the dates are unrelated.) A client that ignores both may find the resource gone one day, so a client should **look for both headers in each response** and **log a warning** for its team whenever one shows up.

**Firefox, January 2022** shows the cost of leaving the choice to someone else. Mozilla's load balancer was on Google Cloud's "Automatic (default)" setting, so when Google turned on HTTP/3 by default, Firefox's HTTP/3 code (which matched \`Content-Length\` case-sensitively, against the HTTP standard) looped forever and the browser was unusable for about **2 hours**. Like a program that never names its API version, the default left a key choice to the provider.`,
  },
  {
    id: 'ch07-ex-12',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'Ch 7, p. 152',
    title: 'Tolerant readers, and where tolerance stops',
    body: `Producers keep adding to their contracts, so readers should be ready for the additions a producer is **allowed** to make.

- A **tolerant reader** (Martin Fowler's term) reads just the data it needs and **disregards everything else**, so the producer can add fields without breaking it. Stripe gives its clients the same advice for unfamiliar fields and event types.
- This goes back to the **robustness principle** from early internet standards: be liberal in what you accept and conservative in what you send. A **1989** standard added that software must not break when a protocol with four error codes starts sending a fifth.

**But tolerance stops at the contract.** In **2023** the Internet Architecture Board argued that quietly going along with input that the specification prohibits is nearly always a mistake, since it **conceals the problem**.

Applied to Cloudflare:

- Skipping a field you don't recognize: fine, that's tolerance.
- A feature file with **more than 200 features** breaks a published limit. The reader should **refuse it, report that it did, and keep working with the last good file**.
- Cloudflare's older proxy did the opposite: it accepted the bad file without any error and quietly scored every request 0.`,
  },
  {
    id: 'ch07-ex-13',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'Ch 7, pp. 153–154 (Figures 7.13, 7.14)',
    title: 'Anti-corruption layers and the strangler fig',
    body: `**Anti-corruption layer** (named by Eric Evans in his domain-driven design book): a translating layer that sits between two systems and converts each request into the data format the other side uses, so the **old system's design doesn't constrain the new one**.

The book's example: an old student records system stores a semester as \`202610\` and a status as \`E\`. The layer turns these into **Fall 2026** and **enrolled**, so only one small part of the registration app knows the old codes. When the old system changes, only the layer changes.

**Strangler fig** (Martin Fowler's name, after a vine that grows around a tree until it replaces it): replace an old system **gradually, one feature at a time**, without stopping it.

- A **facade** receives every request and routes it to whichever system now owns that feature, old or new.
- Customers go on using the **same interface** and never learn that a migration is in progress.

This depends on the **contract customers see staying fixed**. Fowler's original **2004** article warns that even **old bugs** often have to be carried into the rewrite, which is exactly what Hyrum's Law predicts: someone depends on them.`,
  },
]
