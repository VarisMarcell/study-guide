import type { Explanation } from '../../types'

// Someone Else's Rows: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch10-ex-01',
    chapter: 'ch10',
    section: 'the-incident',
    bookRef: 'Ch 10, pp. 223–227 (Figures 10.1–10.4)',
    title: 'The incident: one missing tenant check in Entra ID',
    body: `**Microsoft Entra ID** (called Azure Active Directory until 2023) signs people in to Microsoft 365, Azure and connected apps. Every customer organization gets its own **tenant**, a private directory that records its people, groups, admin roles and security configuration, including **Conditional Access** rules such as "refuse sign-ins from outside the country." The strongest role in a tenant is the **Global Administrator**.

**How the tokens worked.** When one Microsoft service (for example Exchange Online) calls another on a user's behalf, it uses two tokens nested together:

- an inner **actor token**, signed by Microsoft, naming the calling service and the tenant it was issued for
- an outer **impersonation token**, **not** signed, naming the user the call is for

Because the outer token is unsigned, anyone could write any user into it. The receiver is supposed to check that the named user belongs to the actor token's tenant. Actor tokens also lasted exactly **24 hours**, could not be revoked, and issuing one left no log the tenant could see.

**What went wrong.** In July 2025 researcher **Dirk-jan Mollema** found that **Azure AD Graph**, an older directory API, never compared the two tenants. Any tenant's admin could get an actor token in their **own** tenant, then pair it with an impersonation token naming a user in a **victim's** tenant. The attacker needed only:

1. the victim's **tenant ID** (revealed by Microsoft's public sign-in pages for any domain)
2. one user's **netId**, which is handed out in increasing order, so it could be found by counting up (minutes to hours)

Posing as any member let the attacker list every Global Administrator and then pose as one. From there they could read the whole directory and create users or grant admin roles. Conditional Access never ran (there was no sign-in), reads left **no log** at all, and changes were logged under the impersonated admin's name.

**Timeline (all 2025):**

- **Jul 14**: Reported to Microsoft
- **Jul 17**: Fix deployed worldwide
- **Jul 23**: Microsoft confirmed it resolved
- **Aug 6**: Stopped issuing Azure AD Graph actor tokens via the route Mollema used
- **Aug 31**: Extended access to Azure AD Graph ended
- **Sep 4**: Published as **CVE-2025-55241**, score **10.0** (the CVSS maximum)

Microsoft's monitoring showed no sign of abuse. The lesson for the chapter: one forgotten comparison between "whose data is this?" and "who is asking?" was enough to reach every tenant.`,
  },
  {
    id: 'ch10-ex-02',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'Ch 10, pp. 227–228 (Table 10.1)',
    title: 'Multi-tenant systems, and authentication vs. authorization',
    body: `A system is **multi-tenant** when one running copy of the software and its database serves many customer organizations (**tenants**). The same mistake as Entra ID's can happen in any such system.

The chapter's running example is an online **booking service used by 400 clinics**. All clinics share the same \`users\`, \`patients\` and \`appointments\` tables, and the **\`clinic_id\` column is the only thing that says which clinic owns a row**. Two clinics appear in the examples:

- **clinic 12**, Maple Street Dental (appointments 5001 and 5003)
- **clinic 31**, Riverside Physical Therapy (appointments 5002 and 5004)

Every request raises two separate questions:

- **Authentication**: Question: **Who** is making this request?; Example: Priya signs in and is user 77
- **Authorization**: Question: May this person do **this action** on **this record**?; Example: May user 77 read appointment 5002? No: it belongs to clinic 31

The danger is that a service can answer the first question correctly and simply never ask the second.`,
  },
  {
    id: 'ch10-ex-03',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'Ch 10, pp. 228–229 (Figure 10.5)',
    title: 'Object-level authorization: check the record, not just the route',
    body: `A **route** is a URL pattern the service answers, such as \`GET /appointments/:id\`. Suppose the service checks, before the route's code runs, that the caller is a signed-in clinic user, and the route then runs \`SELECT * FROM appointments WHERE id = $1\`.

Priya (user 77, clinic 12) opens appointment 5001, edits the URL to **5002**, and gets Riverside's 9:30 knee rehab appointment for patient 914. The route check was satisfied, since she is genuinely signed in as clinic staff, but no code ever asked which clinic owns row 5002.

So the decision to allow a request has to take into account **the record it ends up touching**, and not just the route it used. Confirming that the record being requested (the object) is owned by the caller's own tenant is called **object-level authorization**.

This is not a rare edge case:

- **OWASP**'s 2023 list of top API risks puts **Broken Object Level Authorization** at **#1**.
- OWASP's 2025 Top 10 for web applications also ranks **broken access control** first.`,
  },
  {
    id: 'ch10-ex-04',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'Ch 10, pp. 229–231 (Figures 10.6, 10.7)',
    title: 'A check a request can go around is only advice (Next.js middleware)',
    body: `Some checks can be skipped entirely. **Middleware** is code that a framework runs first, ahead of the page or handler a request is aimed at, and teams often put sign-in and permission checks there.

**The Next.js flaw (CVE-2025-29927).** Next.js marked its own internal requests with a header, \`x-middleware-subrequest\`, and used it to count middleware runs so a request couldn't loop forever. It never checked that the header actually came from itself, so it believed the header from anyone.

- In version 15.1.7 (tested by researchers **Allam Rachid** and **Allam Yasser**), the header held the middleware file's name repeated with colons, like \`middleware:middleware\`.
- At **five** copies, Next.js stopped running middleware. A request that sent five copies reached the page with **no permission check at all**.
- Affected: self-hosted apps on Next.js from 11.1.4 up to the fixed releases. Apps hosted on Vercel, Netlify or Cloudflare Workers were not affected, because on those platforms a separate routing layer, not the app, decides whether middleware runs.
- Published **March 21, 2025**, score **9.1**. Fixed in 15.2.3 and 14.2.25, later back-ported to 13.5.9 and 12.3.5. Version 11 got only a workaround: block outside requests carrying the header.
- Vercel's postmortem advised against using middleware as the **only** protection for routes.

**Other skippable checks:**

- **Hidden link or button in the browser**: A request sent straight to the server
- **Gateway in front of the service**: Reaching the service another way, or via an internal server that fetches URLs
- **Middleware**: A trick like the header above
- ****The query itself** (\`WHERE clinic_id = 12\`)**: Cannot be skipped: every request for a row runs it

Early checks are still useful for turning bad requests away, but the check that keeps clinics apart belongs **in the query that reads the rows**.`,
  },
  {
    id: 'ch10-ex-05',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'Ch 10, pp. 231–232 (Figure 10.8)',
    title: 'Fail closed: a missing tenant id should be an error, not "everything"',
    body: `Even a check inside the query can give the wrong answer when a value it needs is missing.

- A check **fails closed** if, when something it needs is absent or it breaks, it **says no**.
- It **fails open** if, in that same situation, it **says yes**.

The book's example is a function that lists appointments and only adds \`WHERE clinic_id = $1\` **if** a clinic id was passed in. Now imagine:

- a nightly reminder job started without a clinic, or
- a sign-in token mistakenly issued without one.

With no clinic id, the query has no \`WHERE\` clause and returns **every appointment from all 400 clinics**, with no error anywhere.

The fail-closed version throws an error (\`no clinic id\`) when the id is missing and only ever runs the filtered query. Both versions behave the same when the id is present; they differ only when something has **already** gone wrong elsewhere. The safe one turns that mistake into a visible error in a log or on a page instead of a silent leak.

The same refuse-by-default idea applies more widely: a **new user role should start with no permissions** until an administrator grants some.`,
  },
  {
    id: 'ch10-ex-06',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'Ch 10, pp. 233–234 (Figure 10.9)',
    title: 'Trust a claim only after checking it: where the tenant id comes from',
    body: `Every tenant check depends on knowing the caller's clinic, so the service must learn it from something an attacker can't change.

After Priya signs in, she gets an **access token**: signed data her browser attaches to each request. The sign-in service keeps a **private key** to itself and uses it to sign the token, and the booking service checks the signature with the matching **public key** (it can verify a signature but cannot create one). Every statement the token makes, such as who she is or which clinic she belongs to, is a **claim**. Her token uses the standard JSON Web Token claim names plus one custom claim:

- **\`iss\`**: Meaning: who issued it; Priya's value: \`login.bookings.example\`
- **\`aud\`**: Meaning: which service it is for; Priya's value: \`bookings-api\`
- **\`sub\`**: Meaning: the user id; Priya's value: \`77\`
- **\`exp\`**: Meaning: expiry, in seconds since 1970; Priya's value: —
- **\`clinic_id\`**: Meaning: custom claim added by the booking service's sign-in; Priya's value: \`12\`

**Before trusting any claim, the service checks:**

- the signature, using the issuer's key
- the algorithm: a token's own header names its signing algorithm, and an attacker can write a weak one such as \`none\` (no signature). The service rejects any algorithm other than the one it expects.
- \`iss\` is its own sign-in service, \`aud\` names this service (a missing \`aud\` is refused too), and \`exp\` has not passed

**Then:**

- A valid token with **no \`clinic_id\`** gets \`403 Forbidden\` and no query runs.
- The clinic id comes **only from the verified token**. If Priya requests \`/clinics/31/appointments\`, the 31 is just something she typed; it doesn't match the 12 in her token, so she gets \`403 Forbidden\` before any query.

Microsoft's own guidance for multi-tenant apps says the same: check that the token's tenant matches the tenant whose data is being touched. That is exactly the comparison Azure AD Graph skipped.`,
  },
  {
    id: 'ch10-ex-07',
    chapter: 'ch10',
    section: 'blast-radius',
    bookRef: 'Ch 10, pp. 234–235, 254 (Figures 10.10, 10.11; Salesloft Drift brief)',
    title: 'Blast radius: decide how far each credential reaches',
    body: `Token checks keep a **valid** token inside its own clinic, but a stolen token looks just like the owner's, because it works for anyone who hands it over. A **credential** is anything presented to prove identity (password, token, key). Its **blast radius** is the full extent of what a person using it **without permission** could get at before it expires or is cut off.

A team sets the radius whenever it creates a credential, using four "dials":

- **Tenants**: meant for one, worked against every tenant
- **Data**: the whole directory
- **Actions**: everything a Global Administrator can do
- **Time**: 24 hours, with no way to revoke

**Booking-service example.** A messaging company sends reminder texts and needs each patient's name, phone and appointment time. Three possible keys:

- **One key for every clinic**: all 400 clinics, every field, never expires
- **One key per clinic**: 1 clinic, every field, never expires
- **One key per clinic, three fields**: 1 clinic, only name/phone/time, expires after **1 hour** (fresh keys issued nightly)

All three do the job; the last one limits a theft to one clinic's reminders for an hour. Even better: the booking service sends each reminder's details itself, so the company holds **no key at all**.

**Brief: Salesloft Drift (August 2025).** Companies connected Drift, Salesloft's website chat product, to their own Salesforce instances, giving Drift tokens for each. From as early as **August 8 to at least August 18, 2025**, a group Google tracks as **UNC6395** used stolen Drift tokens to export many companies' Salesforce records and searched them for secrets (passwords, AWS keys, Snowflake tokens). On **August 20** all Drift tokens were revoked. Cloudflare found the attackers reached its instance on August 12, exported support-case text on August 17, and found **104 Cloudflare API tokens** in it, all of which it replaced. Because Drift held every customer's token, and each token could read whole tables, one theft put all of them at risk. A Salesforce user limited to what the chat actually needed would have left far less to take.`,
  },
  {
    id: 'ch10-ex-08',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'Ch 10, pp. 236–238 (Figures 10.12–10.14)',
    title: 'Database layouts and the tenant-scoped data model',
    body: `How you lay out the database decides what a forgotten filter can reach. Three options for the 400 clinics:

- **A **database per clinic****: A table change means: 400 migrations; What keeps clinics apart: the code that picks the database
- **A **schema per clinic** (a separate set of tables inside one PostgreSQL database)**: A table change means: 400 schema changes; What keeps clinics apart: the schema setting on the connection
- ****Shared tables** with \`clinic_id\`**: A table change means: 1 migration; What keeps clinics apart: every query, or a database policy

- **Database per clinic:** a query that forgets the clinic still can't reach another clinic's rows, and each clinic can be backed up, restored or deleted on its own. But every change to a table (a **migration**) must be run and kept in step 400 times.
- **Schema per clinic:** each request must set the connection's **search path** (e.g. \`clinic_12\`, then \`public\`). An unqualified table name is read from the first schema that has it. If \`clinic_12\` has no \`invoices\` table but \`public\` still holds an old one with every clinic's rows, \`SELECT * FROM invoices\` reads them all. And because connections get reused, a request that forgets to set the path inherits the previous clinic's setting.
- **Shared tables:** cheapest to run (one migration, one set of connections), but the whole job of separation falls on queries and database rules. The booking service uses this layout, so the rest of the chapter's patterns target it.

**Tenant-scoped data model:** each table with clinic data stores the owning clinic's id on every row. \`appointments\` has its own \`clinic_id\` column even though the clinic could be worked out from the patient, so that every query and check can use it directly.

**Composite foreign key:** a reference built from more than one column. Make the appointment's \`(clinic_id, patient_id)\` reference the patient's \`(clinic_id, id)\` (the \`patients\` primary key). Then an insert of appointment 5005 for **clinic 12** pointing at patient **914** (who belongs to clinic 31) fails with a foreign-key violation: the **database itself** stops references crossing between clinics.`,
  },
  {
    id: 'ch10-ex-09',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'Ch 10, pp. 238–239 (Figure 10.15)',
    title: 'Putting the check in the query: 404, not 403, and data outside the database',
    body: `A **handler** is the function that answers one route. Every handler that takes an id from the request needs an object-level check; OWASP recommends one in every function that uses client input to reach a database record.

The simplest form puts the caller's clinic **into the same query** that loads the record:

- **Before:** \`WHERE id = $1\` → Priya asks for 5002 and gets \`200 OK\`, knee rehab at Riverside.
- **After:** \`WHERE id = $1 AND clinic_id = $2\`, with \`$2\` taken from her **verified token** → no row, so the handler returns \`404 Not Found\`.

**Why 404 here but 403 earlier?** When Priya typed clinic 31 into the URL, a \`403\` revealed nothing new. But for a single record, its very **existence** is worth hiding: a \`403\` would tell her appointment 5002 exists in another clinic.

**Data lives outside the tables too.** A cache entry, an uploaded X-ray, a search index, a log line or a nightly export can all hold Riverside's data. Each needs the clinic id in its key or path and the same check before anyone reads it:

- cache key \`appointment:5002\` → \`clinic:31:appointment:5002\`
- upload \`/uploads/xray-914.png\` → \`clinic/31/xray-914.png\``,
  },
  {
    id: 'ch10-ex-10',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'Ch 10, pp. 239–242, 244–245, 255 (Figures 10.16–10.18, 10.21; Lovable brief)',
    title: 'Row-level security: let the database apply the filter',
    body: `A filter in every query works only if every developer writes it correctly every time; the next new handler may forget it. **Row-level security (RLS)** moves the filter into the database, which applies a condition to every row any query reads or writes, whatever code sent it.

In PostgreSQL you attach a **policy** (a condition each row must meet) to a table. A **role** is the account a program connects as.

- RLS turned on with **no policy yet** → every row hidden (fails closed).
- RLS **never turned on** → every row visible to anyone allowed to read the table.

**The booking service's setup:**

- In a migration: \`ENABLE ROW LEVEL SECURITY\` and \`FORCE ROW LEVEL SECURITY\` on \`appointments\`, plus a policy comparing \`clinic_id\` with a connection setting \`app.clinic_id\`. Repeat for **every** table with \`clinic_id\` (a policy on \`appointments\` does nothing for names and phones in \`patients\`).
- Per request: open a **transaction**, run \`set_config('app.clinic_id', $1, true)\` with \`$1\` = 12 from the verified token, then run queries. \`set_config\` is used because it accepts the id as a **query parameter** (sent separately from the query text), avoiding **SQL injection**.
- Result: \`SELECT id, reason FROM appointments\` returns only 5001 (cleaning) and 5003 (crown fitting).

**Two clauses:** \`USING\` silently leaves out existing rows that fail; \`WITH CHECK\` raises an **error** on a written row that fails, so Priya can't insert an appointment for clinic 31.

**Who skips the policies:**

- **superusers** and roles with **\`BYPASSRLS\`**
- the **table owner**, unless \`FORCE ROW LEVEL SECURITY\` is on, and any **member** of the owner role (e.g. \`booking_app\` granted \`booking_owner\`)
- a **view** owned by any of those, unless created with \`security_invoker\`

So the service should connect as a non-superuser role without \`BYPASSRLS\` that neither owns the tables nor belongs to the owning role. The nightly job doesn't need an exception either: it can set each clinic in turn. RLS **cannot** stop SQL injection, since an attacker running their own SQL can change \`app.clinic_id\` too.

**Browser-facing databases.** In **Supabase**, the browser queries the database directly with a **publishable key** that any visitor can read, so RLS is the only thing deciding what a request can reach. Supabase says to enable RLS on every reachable table; its server-only **secret key** skips every policy, and views skip policies by default.

**Brief: Lovable (March–May 2025).** Apps generated by Lovable could store data in Supabase. On **March 20, 2025**, researcher **Matt Palmer** found one app (Linkable) exposing about **500** users' emails. With **Kody Low** he checked **1,645** showcased projects and found **170** with RLS missing or too permissive (**303** exposed endpoints); one even let them insert a "paid" payment record without paying. Lovable's later pre-publish scan only checked whether a table had **any** policy. Published as **CVE-2025-48757** on May 30, 2025, score **9.3**, marked disputed. A scan for "a policy exists" can't tell a policy that separates users from one that admits everyone; an isolation test can.`,
  },
  {
    id: 'ch10-ex-11',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'Ch 10, pp. 241, 243–244 (Figures 10.19, 10.20)',
    title: "SET vs. SET LOCAL: keeping one request's clinic off the next",
    body: `Services often keep a **pool** of open database connections and lend one to each request. That makes **how** you set \`app.clinic_id\` matter.

- A plain **\`SET\`** keeps its value on the connection after the transaction commits. If request A sets clinic 31 with \`SET\`, and request B borrows the same connection without setting a clinic, **B sees clinic 31's rows**. Some pools reset connections on return; many don't.
- **\`SET LOCAL\`** or **\`set_config(..., true)\`** lasts only for the transaction. Request B would instead hit an **error**, because there is no clinic to compare with (failing closed).

- **\`SET\`**: Inside a transaction: the session; Outside one: the session
- **\`set_config(..., false)\`**: Inside a transaction: the session; Outside one: the session
- **\`SET LOCAL\`**: Inside a transaction: the transaction; Outside one: not set, just a warning
- **\`set_config(..., true)\`**: Inside a transaction: the transaction; Outside one: only its own statement

Notes from the book:

- \`SET\` and \`SET LOCAL\` can't take a query parameter, which is why the service uses \`set_config\`.
- The safe forms only help if nothing on that connection ever ran a session-wide \`SET\` or \`set_config(..., false)\` since the last reset.
- Why a missing clinic errors: on a connection where it was never set, \`current_setting\` raises an error; where an earlier transaction set it locally, it reads back as an **empty string**, and converting that to a number raises an error. Either way: no rows.
- **PgBouncer** in transaction mode can hand a connection to another request between any two transactions, lists \`SET\` as never supported in that mode, and doesn't reset connections between transactions by default.
- A pool can reset returned connections with \`DISCARD ALL\`, but that fails if a transaction is still open.`,
  },
  {
    id: 'ch10-ex-12',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'Ch 10, pp. 245–247 (Figures 10.22, 10.23)',
    title: 'Central authorization and relationship-based access control',
    body: `RLS keeps clinics apart, but the rules **inside** one clinic are finer-grained. At Maple Street Dental:

- **front desk**: May read: every appointment; May change: every appointment
- **dentist**: May read: their patients' appointments; May change: nothing
- **patient**: May read: their own appointments; May change: nothing

If every handler re-implements these rules, the copies drift apart and new handlers forget them. **Central authorization** puts every rule in **one module** answering one question, \`can(user, action, record)\`. Every handler asks it before acting; RLS still separates clinics underneath. A handler that returns a list instead gets a **filter from the module and adds it to its query**, so rows the user can't see are never fetched.

**Relationship-based access control (ReBAC)** derives permissions from stored relationships instead of storing permissions directly. Each relationship is a **tuple** written \`object#relation@user\`, the form used by Google's **Zanzibar** system.

- \`appointment:5001#patient@patient:880\` (appointment 5001 is for patient 880)
- \`patient:880#dentist@user:84\` (user 84 is patient 880's dentist)
- Rule: the dentist of an appointment's patient may read it.

So user 84 may read 5001 (allowed) but not 5003 (refused). The permission for 5001 is never stored itself; it follows from two tuples. Reassign patient 880 to a new dentist and access to all of that patient's appointments changes with it. A clinic service is small enough to keep these tuples in an ordinary table in its own database.`,
  },
  {
    id: 'ch10-ex-13',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'Ch 10, pp. 247–248 (Figure 10.24)',
    title: 'Isolation tests: attack your own service from another tenant',
    body: `None of the patterns **proves** clinic 31's data is out of reach. An **isolation test** does: it acts as one tenant and tries to reach another's data.

**Rule one: the test database holds at least two clinics.** With only one clinic, there is nothing to leak, so the test passes whether or not the filter works.

The book's test signs in as Priya (clinic 12) and:

1. reads her own appointment 5001 and expects \`200\` (proves the route works at all)
2. requests each of clinic 31's ids (5002, 5004) and expects \`404\`
3. tries to change the reason on 5002, expects \`404\`, then checks over a separate connection (service's role, clinic 31 set in its own transaction) that the reason is still **knee rehab**
4. lists the day's appointments and expects exactly \`[5001, 5003]\`

A second test sends an otherwise valid token with **no clinic id** and expects \`403\`.

**Making the test trustworthy:**

- Run it in the automated suite on **every change**, so a handler missing the filter fails before it's merged. Each new route that takes an id gets its own request using the other clinic's id.
- Connect through the **same role as production**. A superuser, a \`BYPASSRLS\` role or a table owner without \`FORCE\` would skip the policies and let the test pass regardless.
- With both a handler filter and a policy in place, the test passes if **either** works. So add a test that queries the tables directly as the service's role with \`app.clinic_id\` = 12 and **no \`WHERE\`**, expecting only clinic 12's rows, and the same query with no clinic set, expecting an **error**.
- Don't let tests leave a clinic on pooled connections: never set it with \`SET\` or \`set_config(..., false)\`, and end each transaction before returning the connection, or a later test can wrongly pass.`,
  },
  {
    id: 'ch10-ex-14',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'Ch 10, pp. 249–253 (Figures 10.25–10.29)',
    title: 'The AI angle: negative requirements, BaxBench, and testing what AI writes',
    body: `Most requirements say what a feature **should** do. Tenant isolation is a **negative requirement**: it says what must **never** happen. A developer asking for a "today's appointments" route won't mention the other 399 clinics, so nothing in the request makes the handler or its test account for them. With one clinic in the test data, a handler with no clinic filter returns 5001 and 5003, exactly as expected, and the bug goes unnoticed. That's true whether a person or Claude Code wrote it.

**BaxBench (2025)** measured this for AI-generated code: **11 models**, **28** server applications in **14** frameworks each (**392 tasks** per model), each written in one pass from an OpenAPI spec and attacked with expert-written exploits.

- The best model was both correct and secure in **just over a third** of attempts.
- Among working programs that could have the flaw: **improper access control 4–19%**, incorrect authorization (counted separately) **0–14%**, cross-site scripting **70–100%**.
- Prompts naming each task's likely vulnerabilities gave every model its best score, but the researchers called that unrealistic, since developers rarely know those in advance.

**The book's workflow for having Claude Code write the route:**

- State the negative requirement in the prompt and ask for the **isolation test first**.
- Because the table already has an RLS policy, the test would pass even without the handler's filter. So also run it against a **second test database with RLS turned off** on purpose; there an unfiltered handler returns 5002 and 5004 and the test fails.
- A prompt or a \`CLAUDE.md\` line can't **guarantee** a rule; Claude Code treats those as guidance. A **hook** running the developer's own script can refuse edits to anything but the handler, set to block if the script crashes or times out. (A hook that asks another model to decide gives no guarantee.)
- The hook only sees Edit and Write, **not shell commands**, so a **reviewer** checks the work in a fresh clone on a machine Claude Code never touched: the recorded "test fails" commit must exist by its id, the merged commit may differ only in the handler, the recorded commit must fail in the second database, and the merged commit must pass in both databases.
- The test then stays in the suite. The second database catches a removed filter; the usual one catches a handler that grabs a pool connection with no clinic set (it raises an error).`,
  },
]
