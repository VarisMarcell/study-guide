import type { Explanation } from '../../types'

// Where the Data Lives: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch08-ex-01',
    chapter: 'ch08',
    section: 'the-incident',
    bookRef: 'Ch 8, pp. 165–167 (Figures 8.1, 8.2)',
    title: 'Railway: one index build that took down an API',
    body: `**Railway** is a cloud platform for deploying apps, servers and databases. Its dashboard, command-line tool and public API all sit on one backend that stores its records in **PostgreSQL**.

A few terms first:

- **Schema**: the design of the tables (names, columns, column types).
- **Migration**: a short script of database commands that alters the schema and is run one time as part of a release.
- **Index**: an extra lookup structure kept beside a table so the database can locate rows without scanning all of them.
- **Lock**: a hold placed on a table or row so that conflicting statements have to wait their turn.

**What happened (October 28, 2025, times in UTC):**

- **18:34**: a "routine" migration added a column with an index to a table of about **one billion** rows that nearly every API operation used.
- The build did not use PostgreSQL's \`CONCURRENTLY\` option. By Railway's account it locked the whole table and every query queued behind it.
- **18:36** monitoring alerted; **18:41** an incident was declared.
- API servers kept accepting requests. Each one opened a **connection** that got stuck waiting. Railway's PgBouncer limits allowed more connections than PostgreSQL could take, so **every slot filled, including the ones meant for administrators**.
- Engineers could not log in to cancel the build. It finished on its own after about **30 minutes**.
- **19:00** gradual recovery, **19:15** full restoration: **41 minutes** after the change went live. Customers' already-running apps stayed up; the dashboard, CLI and API failed and GitHub deploys were delayed.

**Railway's three fixes:** an automated check that rejects pull requests creating an index without \`CONCURRENTLY\`; lower PgBouncer limits that PostgreSQL can actually handle; and connection limits per database user that leave administrators a way in.

**The lesson:** the danger depended on things the migration file never shows, namely the table's size and its traffic. On a laptop with a few hundred rows, the same statement finishes in under a second.`,
  },
  {
    id: 'ch08-ex-02',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'Ch 8, pp. 167–169 (Figures 8.3, 8.4)',
    title: 'Which lock each statement takes, and the lock queue',
    body: `Because a laptop test won't reveal locking problems, you need to **know which lock each statement takes**. The chapter's running example is a course-registration \`enrollments\` table with **eight million** rows (\`id\`, \`student_id\`, \`section_id\`, \`grade\`).

- **\`SELECT\`**: Lock strength: weakest; Reads: continue; Writes: continue
- **ordinary \`CREATE INDEX\`**: Lock strength: middle; Reads: continue; Writes: **blocked**
- **most \`ALTER TABLE\`**: Lock strength: strongest (\`ACCESS EXCLUSIVE\`); Reads: **blocked**; Writes: **blocked**

The weakest lock conflicts only with the strongest one.

**Locks last until the transaction ends.** A **transaction** is a group of statements that all succeed or all fail. If a migration adds a column **and** builds its index in one transaction, the strongest lock from the \`ALTER TABLE\` is held for the entire build. Some tools wrap every migration in a transaction by default; Active Record in Ruby on Rails is one.

**A quick statement can still cause a long outage by waiting.** Adding a column with no default takes almost no time because no rows are rewritten. But suppose a report has been reading \`enrollments\` for twenty minutes:

1. The \`ALTER TABLE\` needs the strongest lock, so it waits for the report. By default PostgreSQL lets it wait forever.
2. Lock requests wait **in order**, so every later query, even a plain \`SELECT\`, lines up behind the waiting \`ALTER TABLE\`.
3. The table stops serving reads and writes for as long as the report runs, even though the migration hasn't changed anything yet.`,
  },
  {
    id: 'ch08-ex-03',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'Ch 8, pp. 172–173 (Figures 8.8, 8.9)',
    title: 'Two defenses: a lock timeout and CONCURRENTLY',
    body: `**1. Limit how long a migration may wait for a lock.** Start the migration with:

\`\`\`sql
SET lock_timeout = '2s';
\`\`\`

Now any statement that waits more than two seconds for a lock is aborted. In the twenty-minute-report scenario, the \`ALTER TABLE\` gives up, the queries queued behind it run after at most a **two-second stall**, and the team retries a minute later. It never held the lock, so nothing was harmed.

- Set the timeout **in the migration's own session**, not server-wide (the PostgreSQL docs warn a server-wide setting affects every session).
- The **strong_migrations** library for Rails can handle the retries.
- \`pg_blocking_pids()\` shows which sessions are blocking a stuck migration.

**2. Build indexes on busy tables with \`CONCURRENTLY\`.** A timeout only helps with **waiting**; it does nothing once a long build already holds its lock.

\`\`\`sql
CREATE INDEX CONCURRENTLY enrollments_section_idx ON enrollments (section_id);
\`\`\`

This lets inserts, updates and deletes keep running during the build. It has **three costs**:

- **Writes during build**: Ordinary build: blocked; Concurrent build: continue
- **Speed**: Ordinary build: one scan, faster; Concurrent build: two scans and waits for older transactions, much slower
- **Inside a transaction?**: Ordinary build: allowed; Concurrent build: **not allowed** (tell your migration tool not to wrap it)
- **If it fails**: Ordinary build: nothing left behind; Concurrent build: leaves an **invalid index**: drop it and try again

An invalid index is ignored by queries but still has to be updated on every write.`,
  },
  {
    id: 'ch08-ex-04',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'Ch 8, pp. 175–176 (Table 8.1)',
    title: 'Risky schema changes and their safer versions (Table 8.1)',
    body: `You can't tell from the wording of an \`ALTER TABLE\` which lock it takes, so a team should **write down what each kind of change does** and **check migrations automatically**. Table 8.1 covers PostgreSQL 18:

- **Add a column with no default or a fixed default**: On a busy table: strongest lock briefly, no rewrite; Safer way: run with a lock timeout
- **Add a column whose default differs per row (e.g. \`clock_timestamp()\`)**: On a busy table: rewrites the table and its indexes under the strongest lock; Safer way: add with no default, then backfill
- **Change a column's type**: On a busy table: normally rewrites the table, blocking reads and writes; Safer way: add a new column, use expand and contract
- **Set \`NOT NULL\`**: On a busy table: scans the whole table under the strongest lock; Safer way: add a \`CHECK\` forbidding \`NULL\` marked \`NOT VALID\`, validate it, set \`NOT NULL\`, drop the check
- **Build an index**: On a busy table: blocks writes until done; Safer way: \`CONCURRENTLY\`, with **no** short lock timeout
- **Rename or drop a column**: On a busy table: fast, but breaks code still using it; Safer way: expand and contract

Two notes from the table's caption: every change except the concurrent build should get a lock timeout, because those locks also wait in the queue. A **short** timeout would wrongly abort a concurrent build during its long waits.

A check in the build can reject unsafe forms before anyone merges them. That is Railway's first fix, and strong_migrations does the same for Rails. Limits: such a check only reads the file, and strong_migrations says it **does not detect dangerous backfills**.`,
  },
  {
    id: 'ch08-ex-05',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'Ch 8, pp. 169–170, 187 (Figure 8.5, GitHub brief)',
    title: 'Why renames and drops break running code',
    body: `A lock only makes queries **wait**, but a schema change can make them **fail**, since the code and the schema are updated at different moments.

- A deploy replaces servers **a few at a time**, so for some minutes the old and new code versions run side by side.
- A migration takes effect **at one instant**.
- So the single schema must be compatible with **both versions** while they overlap.

**Rename example:** \`ALTER TABLE enrollments RENAME COLUMN grade TO final_grade;\` rewrites nothing and finishes instantly. Yet every server still on the old version (v41 in Figure 8.5) that runs \`SELECT grade ...\` starts erroring the moment it takes effect, while v42 servers work fine.

**Drop example:** a dropped column can break code that never mentions it. An **object-relational mapper (ORM)** turns rows into objects in your language. Active Record caches a table's column list in memory, so dropping a column can cause errors until the app restarts. The Rails docs therefore say: first deploy code telling the ORM to **ignore** the column, then run the migration that drops it.

**GitHub, August 2025 (brief):**

- **Aug 5, 15:33 UTC**: a migration dropped a column behind pull request features. No code used it directly, but the ORM still referenced it in generated queries. Errors peaked at about **4%** of all web and REST API traffic; most services recovered by **16:13** after a deploy told the ORM to ignore the column. That fix first reached only the largest production environment, causing a smaller follow-on incident that ended at **19:45**.
- **Aug 27**: the same thing on a table behind Copilot. An average of **36%** of Copilot requests failed for about **46 minutes**, peaking at **77%**. GitHub then blocked all drop-column operations for the time being.
- Lessons: the contract step ran while code still depended on the column; GitHub's phrase "no longer in direct use" was true of readable source but false of ORM queries; and "every server" must mean **every environment**.`,
  },
  {
    id: 'ch08-ex-06',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'Ch 8, pp. 173–175 (Figures 8.10, 8.11)',
    title: 'Expand and contract, step by step, with a safe backfill',
    body: `**Expand and contract** makes a breaking change in phases: **expand** the schema to support both old and new designs, **move** all the code to the new design, then **contract** by removing the old one. Each phase ships separately, so running code always matches the running schema, and every step except the last can be undone by stepping back.

Renaming \`grade\` to \`final_grade\` takes **six steps** (Figure 8.10, following student 4417's A-):

1. **Add the empty column** \`final_grade\` (no code knows about it, so nothing breaks).
2. **Write to both** columns; still read \`grade\`.
3. **Backfill** old rows so both columns agree.
4. **Read the new column**, still writing both (so going back one version loses nothing).
5. **Stop using the old column** entirely.
6. **Drop the old column**, only once step 5 is on every server. This step **cannot be undone**.

Steps 1–2 expand, 3–5 move data and code, 6 contracts. On an unused table this is overkill; on a busy one it lets you stop safely at any point before step 6.

**Backfill**: a job that populates a new column for the rows already in the table. It is the hard step. One \`UPDATE\` over eight million rows is a single transaction holding a lock on every changed row until it ends, and a failure at row seven million throws away all the work.

The strong_migrations advice: **batch it, pause between batches, and run it outside the migration's transaction**. Pauses matter because PostgreSQL writes a new version of each updated row and must clean up the old ones later, which competes with normal traffic.

\`\`\`sql
UPDATE enrollments SET final_grade = grade
WHERE id BETWEEN 4110001 AND 4120000 AND final_grade IS NULL;
\`\`\`

At **10,000 rows per batch** that is **800** short transactions, each releasing its locks on commit. If the job dies at **batch 412**, just restart it: the \`final_grade IS NULL\` condition skips finished rows.

A long change also needs **a way to stop**. GitHub reported that in **May 2026** a routine migration on a large, busy table used up its database connection capacity; about **1.3%** of requests failed at the peak. Its follow-up added **automated circuit breakers** that pause a running migration when the database is strained.`,
  },
  {
    id: 'ch08-ex-07',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'Ch 8, pp. 170–172 (Figures 8.6, 8.7)',
    title: "Irreversible changes and backups that can't be reached by the failure",
    body: `Some changes have **no undo**:

- A migration that **adds** \`midterm_grade\` can be reversed by dropping it, since nothing is stored there yet.
- A migration that **drops** \`grade\` cannot. Re-adding the column brings back the **layout**, but all eight million grades are gone and every row reads \`NULL\` (Figure 8.6).
- Same for \`TRUNCATE\` (empties a table) and a \`DELETE\` with the wrong condition.

A migration tool's "down" step can rebuild structure, not contents. Only a **backup** brings data back, so put irreversible statements **last** in a change and review them most carefully.

**A backup must survive whatever destroys the database:**

- A **read replica** (a live copy that follows the main database moments later) is **not** a backup. It applies the \`DROP COLUMN\` right after the main database does.
- A real backup is a snapshot **taken earlier** and stored **somewhere the failure can't touch**.

**UniSuper (May 2024):** an Australian pension fund investing over **$135 billion** for more than **647,000** members (2024 figures). It ran a private cloud on Google Cloud duplicated in **two locations**, but by UniSuper's account both copies belonged to **one subscription**.

- In early 2023, Google operators left a setting empty in an internal tool, so the cloud silently got a default **one-year** lifetime.
- In May 2024, after that year ended, the private cloud was deleted without notice, and UniSuper says the deletion hit **both** locations.
- Recovery used backups **outside** what was deleted: in Google Cloud Storage and with an additional provider. UniSuper reported **no member data lost** and full restoration within **14 days**.

Lesson: two copies that share one point of failure are really one copy.`,
  },
  {
    id: 'ch08-ex-08',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'Ch 8, pp. 176–178, 186 (Figures 8.12, 8.13, Linear brief)',
    title: 'RPO, RTO, point-in-time recovery and restore drills',
    body: `Know the cost of a restore **before** you need one. Two numbers describe it:

- **Recovery point objective (RPO)**: the furthest back the recovered data may go, which depends on how much lost data the business can accept.
- **Recovery time objective (RTO)**: how long the system may stay unavailable.

**Worked example (Figure 8.12):** nightly backup at **02:00**, table destroyed at **14:00** → **12 hours** of changes lost (destroyed just before the next backup → nearly **24**). If diagnosing takes one hour and restoring two, registration is back at **17:00**: **3 hours** down. The RTO clock starts **at the damage**, not when the restore begins.

**Point-in-time recovery (PITR)** replays a saved log of changes on top of a full backup to reach any chosen moment. You must set up the backup and log **in advance**, and replaying adds recovery time.

- A \`pg_dump\` file only returns you to the moment the dump began.
- PITR rewinds the **whole** database, so recovering one table usually means restoring to a separate server and copying that table back.
- \`pg_restore -t\` can restore one named table from a \`pg_dump -Fc\` dump (back to the dump's moment).
- Keep one copy where a mistaken delete in your main account can't reach it, e.g. Amazon's isolated backup vaults, held in an account owned by the backup service.

**Restore drill**: regularly restoring an actual backup onto a separate server. RPO and RTO are only claims until measured. A drill should:

1. Time the restore on **production-size** data.
2. **Query** the result (e.g. \`SELECT count(*) FROM enrollments;\` ≈ 8,000,000; student 4417's row exists).
3. **Start the application** against the restored copy.
4. Cover **every** recovery method you plan to rely on; in an outage, teams fall back on what they've practiced.

Amazon's guidance lists mistakes a drill catches, such as never querying a restored backup and assuming a backup exists.

**Linear (January 24, 2024):** a migration merged at **07:01 UTC** ran \`TRUNCATE TABLE <new_table> CASCADE;\` to clear two new internal tables. Reviewers thought \`CASCADE\` removed test rows; it actually empties **every table pointing to them by foreign key**, wiping production issue descriptions, comments and more. Caches hid the loss for **30 minutes**. At **09:56** Linear went offline; at **10:48** it returned on the **04:47** full backup, then replayed changes from its sync log until **January 26** (**36 hours** to restore over 99% of lost data; **12%** of workspaces missing data meanwhile). Linear **had** PITR, which could have reached 07:01, but had never tested it or built tooling for it, so it used the restore it practiced and at first lost over two more hours of changes. The restore also confused its sync service, which cached a position ID in Redis and didn't expect it to move backward. Fixes: remove \`TRUNCATE\` rights from production users, flag dangerous operations automatically, build PITR tooling.`,
  },
  {
    id: 'ch08-ex-09',
    chapter: 'ch08',
    section: 'connection-budgets',
    bookRef: 'Ch 8, pp. 178–179, 188 (Figures 8.14, 8.15, Clerk brief)',
    title: 'Connections are a budget with a fixed total',
    body: `A restore drill wouldn't have saved Railway: its engineers couldn't even connect. Treat connections as a **budget**.

- PostgreSQL starts a separate process per **connection**; the default limit is typically **100**.
- A **connection pool** is a set of open connections shared by the requests within one server.
- Pools **add up**: **30 servers × pool of 10 = 300** possible connections against a limit of 100, even though each pool looks small (Figure 8.14).

**The useful number is often smaller.** A widely used starting formula for busy connections is **2 × CPU cores + disks**, so a database with 4 cores and 1 disk gets **9**. Those 9 must serve all 30 servers.

**Ways to fit the budget:**

- **PgBouncer** lets many clients take turns. In **transaction mode**, a client holds a real connection only during a transaction (the catch is that features needing a single connection tied to one client stop working).
- PostgreSQL can reserve slots with \`reserved_connections\` and \`superuser_reserved_connections\`. The first defaults to **zero**, and a reserve is useless unless the account engineers log in with during an outage may draw on it, so **test that login in a drill**.

**Clerk (September 2025):** a sign-in and user-management provider. On **Sept 14** its cloud provider auto-applied a minor PostgreSQL upgrade. Older versions accepted new connections slowly, which accidentally spread them out; the new one accepted big batches almost instantly. Each container's pool replaced its connections every **15 minutes**, and over time those replacements lined up, so all containers reconnected at once. Failures started **Sept 15, 13:08 UTC** and recurred for three days. Metrics sampled every **60 seconds** couldn't show bursts lasting seconds. On **Sept 18, 03:19 UTC** Clerk added **jitter** (a small random amount per connection) to the lifetime, and the database stayed stable.

Lessons: budget **how fast** connections open, not just how many; an unwritten limit (the old slowness) can vanish in an upgrade; sample metrics more often than the burst you're hunting.`,
  },
  {
    id: 'ch08-ex-10',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'Ch 8, pp. 179–181 (Figures 8.16, 8.17)',
    title: 'Indexes, N+1 queries and tail latency',
    body: `Connection limits decide whether a database is **reachable**; everyday queries decide how **fast** it answers.

**Indexes and EXPLAIN.** A class roster runs \`SELECT student_id, grade FROM enrollments WHERE section_id = 812;\`. Without an index, PostgreSQL reads all **eight million** rows to find about **thirty**. \`EXPLAIN\` shows the path a query takes, such as a **sequential scan** (reads every row) or a plan using an index. Indexes aren't free: each must be updated on every write, and the docs advise removing ones queries rarely use.

**The N+1 query problem.** One query fetches a list, then one more query runs per item. Listing **30** sections with their instructors this way takes **31** queries. ORMs make this easy to write because \`section.instructor\` looks like reading a field. Fetching all 30 instructors in one query (\`WHERE id IN (...)\`) brings it to **2**.

**Why it matters: tail latency.** **Tail latency** is how long the slowest requests take, often reported as **p99** (99 out of every 100 requests finish within that time).

- Queries run **in sequence** add up; queries run **in parallel** wait for the slowest.
- From the 2013 paper "The Tail at Scale": if each server is slow (over a second) **1%** of the time, a request needing **100** servers in parallel is slow **63%** of the time. Math: 1 − 0.99¹⁰⁰, assuming servers are slow independently.
- Same math for the N+1 page: **31** queries → about **27%** of pages hit at least one slow query, vs about **2%** for the 2-query version. Queries to one database often slow down together, so the real N+1 figure would be lower than 27%.

**Hedged request**: when a request truly needs many servers, ask one copy of the data, then ask a second copy too if the first is slow, and take the first reply.`,
  },
  {
    id: 'ch08-ex-11',
    chapter: 'ch08',
    section: 'caching',
    bookRef: 'Ch 8, pp. 181–183 (Figures 8.18, 8.19)',
    title: 'Request coalescing, caches, and checking whose answer you got',
    body: `**Request coalescing**: when identical requests arrive together, query the database **once** and share the answer.

**Discord** stores messages in **partitions** by channel and time window. A flood of reads on one busy channel created a **hot partition** that slowed the whole cluster. Discord added services between its API and databases that coalesce identical requests, and moved from **177** Cassandra servers to **72** ScyllaDB servers. The p99 for fetching old messages fell from **40–125 ms** to **15 ms** (no separate figure for coalescing alone).

**Cache**: a quick store that keeps copies of recent answers. The fastest read never reaches the database.

- **Lazy loading**: check the cache; on a miss, read the database and save the answer (Figure 8.18).
- **Write-through**: update the cache every time the database is written.
- **Time to live (TTL)**: Amazon's guide suggests one per entry so stale answers eventually expire. Example: student 4417's grades under key \`student:4417:grades\` for five minutes.

**Cache risks:** a cache is a **second copy** of the data, so the two can fall out of agreement. Also, when a popular entry expires, many servers may query the database for it simultaneously; coalescing can soften this if the requests funnel through one shared point, as at Discord.

**OpenAI, March 20, 2023:** ChatGPT showed some users the titles of **other users'** chats. User info was cached in **Redis** through a shared connection pool. A bug in the **redis-py** library meant that if a request was canceled at the wrong moment, its answer stayed in the connection and the **next** request on that connection, possibly another user's, read it. Usually that produced an error, but if the data happened to have a matching shape, the requester accepted it as its own. The bug may have exposed payment details (not full card numbers) of up to **1.2%** of ChatGPT Plus subscribers active in a **nine-hour** window.

One fix: **check that data from the cache belongs to the user who asked**, which only works if each answer records its owner. Even a carefully designed cache key would not have prevented it, because the fault lay in the **connection** and not in the stored data.`,
  },
  {
    id: 'ch08-ex-12',
    chapter: 'ch08',
    section: 'agents-and-migrations',
    bookRef: 'Ch 8, pp. 183–185 (Figures 8.20, 8.21, 8.22)',
    title: "Agents can write a migration but can't see production",
    body: `Claude Code can write a clean migration in seconds, but the author knows of no study measuring how **safe** such migrations are. The closest work found, a 2025 paper, tests whether models translate SQL correctly between database systems, and its abstract doesn't mention locks or downtime.

**The core problem is visibility.** A migration file shows the statement and nothing else: not that \`enrollments\` has 8,000,000 rows, not that a report is twenty minutes in, and not that some servers still run version 41 and ask for \`grade\`. An agent in a repository usually can't see any of that, so it can write a **correct** statement with no way to know whether it's **safe to run now**.

**So the project must carry rules that hold regardless of production:**

- **CLAUDE.md** can say "use \`CONCURRENTLY\`" and "drop a column only after a deploy stopped using it", but Claude Code treats that file as **guidance**, not enforced configuration.
- A **hook** can enforce the first rule. Figure 8.21's \`PreToolUse\` hook runs a Python script before each Write/Edit; if a \`.sql\` file would gain a \`CREATE INDEX\` without \`CONCURRENTLY\`, it exits with **code 2**, which blocks the write. \`onFailure: "block"\` also blocks if the script can't start.
- Hook gaps: it only sees the agent's own file edits, so a Rails \`add_index\` call or a file written through a shell command slips past. **Run the same check in the build**, where it catches everyone's migrations (Railway's approach).

**Controlling what the agent can run:**

- **Deny rule \`Bash(psql *)\` in \`.claude/settings.json\`**: misses the program called by full path or via \`sh -c\`
- **Auto mode (a classifier model reviews riskier actions; blocks production deploys and migrations by default)**: a useful backstop, not a guarantee
- ****No production credentials** anywhere the agent can read, plus **human approval** of the production pipeline step**: the dependable control

That human approver should review each migration for what it does **to the data**, not just its syntax, and work out how it will behave with this table's size, its current traffic and whatever code is live right then.`,
  },
]
