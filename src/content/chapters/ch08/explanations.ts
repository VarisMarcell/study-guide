import type { Explanation } from '../../types'

// Where the Data Lives: explanations (epic #3). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 8 - Where the Data Lives" (docs/book/ch08.pdf).
export const explanations: Explanation[] = [
  {
    id: 'ch08-ex-01',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 165–167',
    title: 'How a routine migration took down an API',
    body: `A **migration** is a small script of database commands that changes the **schema** (the tables, their columns and column types) and runs once when a change ships. Customers shouldn't notice one, but its harm depends on things that never appear in the migration file: how many rows the table holds and how busy it is. The same statement that finishes in under a second on a laptop table of a few hundred rows can take half an hour in production.

**Railway, October 28, 2025:** a migration added a column with an index to a table of about one billion records that nearly every API operation used. It didn't use PostgreSQL's \`CONCURRENTLY\` option, and by Railway's account the build locked the whole table, so every query queued behind it. The API servers kept accepting requests, each waiting request held a connection, and every connection slot filled, including the ones meant for administrators. Engineers couldn't log in to cancel the build, so it ran until it finished on its own after about 30 minutes. Full restoration came 41 minutes after the change went live.

Railway's three fixes: reject any pull request that creates an index without \`CONCURRENTLY\`, set connection-pooler limits low enough to protect PostgreSQL, and guarantee administrators a way in.`,
  },
  {
    id: 'ch08-ex-02',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'p. 168',
    title: 'Which lock each statement takes',
    body: `PostgreSQL makes each statement take a **lock** first, so two statements can't change one table in conflicting ways. A stronger lock stops more of the work on the table:

- **\`SELECT\`** takes the weakest lock. It conflicts only with the strongest one.
- **An ordinary \`CREATE INDEX\`** is in the middle: it blocks writes (inserts, updates, deletes) but lets reads continue.
- **Most forms of \`ALTER TABLE\`** take the strongest lock, \`ACCESS EXCLUSIVE\`, which stops reads and writes alike.

A lock is normally held until the end of the **transaction** (a group of statements that succeed or fail as one). So a migration that adds a column and builds its index in one transaction keeps the strongest lock from its \`ALTER TABLE\` until the index is finished, and reads and writes both wait for the whole build. Sharing a transaction is common: Active Record in Ruby on Rails wraps each migration in one by default.`,
  },
  {
    id: 'ch08-ex-03',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 168–169',
    title: 'The lock queue: a quick statement can still stop a table',
    body: `A statement that needs only a moment can do as much damage as a long one by **waiting its turn**.

Adding a column with no default to an \`enrollments\` table of eight million rows takes PostgreSQL almost no time, because it rewrites no rows. But suppose a report has been reading the table for twenty minutes when that migration runs:

1. The \`ALTER TABLE\` needs the strongest lock, so it waits for the report. By default PostgreSQL lets it wait indefinitely.
2. Lock requests wait in order, so every later query lines up behind the \`ALTER TABLE\`, even a \`SELECT\` that could have run alongside the report.
3. The table stops serving reads and writes for as long as the report runs, even though the migration hasn't changed anything yet.`,
  },
  {
    id: 'ch08-ex-04',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 172–173',
    title: 'Lock timeouts and concurrent index builds',
    body: `**Limit the wait.** Start a migration with \`SET lock_timeout = '2s';\` and PostgreSQL aborts any statement that waits more than two seconds for a lock. The queries behind it then run after at most a two-second stall, because the migration never held the lock, and the team retries a minute later. Set it in the migration's own session: the PostgreSQL docs warn that setting it for the whole server affects every session. \`pg_blocking_pids()\` shows which sessions a stuck migration is waiting on.

**Build indexes without blocking writes.** A timeout does nothing once a long build already holds its lock, so on a busy table use \`CREATE INDEX CONCURRENTLY\`. Writes continue throughout, but it has three costs:

- It reads the table twice and waits for older transactions, so it takes significantly longer.
- It can't run inside a transaction, so a migration tool that wraps scripts in one has to be told not to.
- A failed build leaves an **invalid index** that queries ignore but every write still updates. The documented fix is to drop it and try again.

Don't give a concurrent build a short lock timeout: it would abort the build during its long waits.`,
  },
  {
    id: 'ch08-ex-05',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 175–176, 183–185',
    title: 'Check migrations automatically, and keep agents away from production',
    body: `The wording of an \`ALTER TABLE\` doesn't reveal which lock it takes, so write down what each kind of change does and check migrations in the build. In PostgreSQL 18, for example:

- A column with a default that differs per row (like \`clock_timestamp()\`) rewrites the whole table: add it with no default, then backfill.
- Changing a column's type normally rewrites the table: add a new column and use expand and contract.
- \`SET NOT NULL\` scans the whole table under the strongest lock: add a \`CHECK\` rule marked \`NOT VALID\`, validate it, then set \`NOT NULL\`.

A build check (like the Rails library strong_migrations) can reject unsafe forms before anyone merges them, but it only reads the file and won't catch a dangerous backfill.

An agent can write a correct migration without seeing the eight million rows, the twenty-minute report or the servers still on old code. A line in \`CLAUDE.md\` is only guidance. A **hook** can block a \`.sql\` file write that has \`CREATE INDEX\` without \`CONCURRENTLY\`, but it sees only the agent's own edits, so the same check must run in the build. A deny rule like \`Bash(psql *)\` misses a full path or \`sh -c\`. The dependable control is keeping **production credentials out of the agent's reach** and requiring a person's approval for the production step.`,
  },
  {
    id: 'ch08-ex-06',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'pp. 169–170, 187',
    title: 'Why a fast schema change can still break running code',
    body: `A deploy usually replaces servers a few at a time, so for some minutes old and new code run side by side, while a migration takes effect at one moment. During that overlap **one schema has to work for both versions of the code**.

- **Renames:** \`ALTER TABLE enrollments RENAME COLUMN grade TO final_grade;\` finishes almost instantly, yet every server still running \`SELECT grade FROM enrollments\` starts failing the moment it takes effect.
- **Drops:** an **ORM** (a library that turns rows into objects) can break even when no source code mentions the column. Active Record keeps each table's column list in memory, so dropping a column can cause errors until the app restarts. The Rails docs ask for two steps: first deploy code telling the ORM to ignore the column, then drop it.

**GitHub, August 2025:** a migration dropped a column "no longer in direct use," but the ORM still referenced it, and errors reached about 4% of web and REST API traffic. Later that month the same thing hit a table behind Copilot, with failures peaking at 77%. GitHub then blocked all drop-column operations for the time being.`,
  },
  {
    id: 'ch08-ex-07',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'pp. 173–174',
    title: 'Expand and contract, step by step',
    body: `**Expand and contract** splits a breaking change into steps that each work with the code before and after them:

1. **Expand** the schema to support both the old and new design.
2. Move all the code to the new design.
3. **Contract** the schema by removing the old design.

Each phase ships separately, so the running code always matches the running schema, and every step before the last can be reversed by going back one.

Renaming \`grade\` to \`final_grade\` takes six steps:

1. Add an empty \`final_grade\` column. Nothing breaks, because no code knows about it.
2. Deploy code that writes both columns and still reads \`grade\`.
3. Once every server runs that code, backfill old rows, then confirm the columns agree on every row.
4. Deploy code that reads \`final_grade\` and still writes both, so going back one version loses nothing.
5. Deploy code that stops using \`grade\`.
6. Once every server runs that, drop \`grade\`. This last step can't be undone.

On a table nobody uses, six steps aren't worth it. On a busy table, they let the team stop at any point with every server working.`,
  },
  {
    id: 'ch08-ex-08',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'pp. 174–175',
    title: 'Backfilling in batches',
    body: `A **backfill** fills a new column for rows that already exist, and it's the hard step of expand and contract.

One \`UPDATE\` across eight million rows is a single transaction. An update locks each row it changes and holds those locks until the transaction ends, and a failure at the seven millionth row throws all the work away.

Instead, backfill **in batches**, **pause between them**, and run **outside the migration's own transaction**:

- At 10,000 rows a batch, the job runs 800 short transactions, each releasing its locks when it commits.
- A condition like \`AND final_grade IS NULL\` in each batch's \`WHERE\` lets a job that dies at batch 412 simply restart, skipping rows already filled.
- The pauses matter because PostgreSQL writes a new version of every updated row and has to clean up the old ones later, and that work competes with normal traffic.

Long changes need a way to stop. In May 2026 a routine migration on a large, busy table used up GitHub's database connection capacity, and about 1.3% of requests failed at the peak. GitHub's follow-up included circuit breakers that pause a running migration when the database is under strain.`,
  },
  {
    id: 'ch08-ex-09',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 170–172',
    title: "Some changes can't be undone, and replicas aren't backups",
    body: `A migration that adds \`midterm_grade\` can be undone by dropping it, since nothing is stored there yet. A migration that **drops** \`grade\` can't. Adding the column back restores the table's shape, but all eight million grades now read \`NULL\`. The same goes for \`TRUNCATE\` and for a \`DELETE\` with the wrong condition. A migration tool's "down" step can restore shape, not contents, so put irreversible statements last and review them most carefully.

After that, only a **backup** brings data back, and it has to survive whatever destroyed the database:

- A **read replica** doesn't count: it applies the \`DROP COLUMN\` moments after the main database does.
- A backup must be a copy from an **earlier moment**, kept where the failure can't reach it.

**UniSuper, May 2024:** the Australian pension fund ran a private cloud on Google Cloud, duplicated in two locations, but both belonged to one subscription. A setting left empty during setup gave the cloud an unknown one-year lifetime, and when it ended the private cloud was deleted in both locations. Recovery used backups kept outside that subscription, and UniSuper reported no member data lost and systems fully restored within 14 days.`,
  },
  {
    id: 'ch08-ex-10',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 176–177',
    title: 'RPO, RTO and point-in-time recovery',
    body: `Know the cost of a restore before you need one. Two numbers state it:

- **Recovery point objective (RPO):** how far back the recovered data may reach, set by how much data loss the business can tolerate.
- **Recovery time objective (RTO):** how long the system may stay unavailable.

With a nightly backup at 02:00, a table destroyed at 14:00 loses twelve hours of changes, and one destroyed just before the next backup loses nearly 24. The recovery clock starts at the damage: if finding the problem takes an hour and the restore takes two, the system is back at 17:00.

**Point-in-time recovery** replays a saved log of changes on top of a full backup to reach any chosen moment. It must be set up in advance, the replay adds to recovery time, and it rewinds the whole database, so recovering one table usually means restoring to a separate server and copying it back. A \`pg_dump\` file only returns the database to when the dump began. \`pg_restore -t\` can bring back one named table from a \`pg_dump -Fc\` file, as of the dump.

Keep one copy where a mistaken delete in your main account can't reach, such as an AWS isolated backup vault owned by the backup service's own account.`,
  },
  {
    id: 'ch08-ex-11',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 177–178, 186',
    title: 'Restore drills',
    body: `A recovery point and recovery time are only claims until someone measures them. A **restore drill** restores a real backup to a separate server on a schedule:

- **Time** the restore on data of production size.
- **Read** the data, for example \`SELECT count(*) FROM enrollments;\` returns about 8,000,000 and student 4417's row is there. Amazon's guidance names restoring without querying the result, and assuming a backup exists, as common mistakes.
- **Start the application** against the restored copy, because a backup that restores can still be unusable.
- Cover **every recovery method** you plan to rely on, since in an outage a team falls back on what it has practiced.

**Linear, January 2024:** a migration ran \`TRUNCATE TABLE … CASCADE\`, which the author and reviewers misread. It emptied every table pointing to the new tables, deleting production issue descriptions, comments and more. Linear had point-in-time recovery but had never tested it, so it used the full backup it practiced with, at first losing more than two extra hours of changes, and restoring over 99% of the lost data took 36 hours. The restore also confused its sync service, which didn't expect a cached ID to move backward.`,
  },
  {
    id: 'ch08-ex-12',
    chapter: 'ch08',
    section: 'connection-budgets',
    bookRef: 'pp. 178–179, 188',
    title: 'Treat connections as a budget',
    body: `PostgreSQL starts a separate process for each **connection**, and its default limit is typically **100**. Most apps keep a **connection pool** of open connections shared by the requests in one server. Pools add up: 30 servers with a pool of 10 each can open **300** connections against a limit of 100, even though each pool looks small.

The useful number is often smaller still. A widely used starting formula for busy connections is **2 × CPU cores + disks**, which gives 9 for a database with four cores and one disk. That 9 has to cover all 30 servers.

- A sharing program like **PgBouncer** lets many clients take turns. In transaction mode a client holds a database connection only during a transaction, though that mode breaks features that need one connection to stay with one client.
- \`reserved_connections\` (default zero) and \`superuser_reserved_connections\` can hold slots back, but a reserve only helps if the login engineers use in an outage is allowed to use it, so a drill should test that login.

**Clerk, September 2025:** each container's pool replaced its connections every 15 minutes, and over time those replacements lined up, so every container reconnected at once. Adding **jitter**, a small random amount per connection, fixed it. A budget has to cover how fast connections open, not just how many are open.`,
  },
  {
    id: 'ch08-ex-13',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'pp. 179–180',
    title: 'Indexes, EXPLAIN and the N+1 query problem',
    body: `Everyday queries decide how fast a database answers. A class roster runs \`SELECT student_id, grade FROM enrollments WHERE section_id = 812;\`, and without an index PostgreSQL reads all eight million rows to find about thirty. **\`EXPLAIN\`** shows the path a query takes: a **sequential scan** reads every row, or a plan uses an index. Every index has to be updated on each write, so remove ones that queries seldom use.

A cost that hides in application code is the **N+1 query problem**: one query for a list, then one more for each item in it. Listing 30 sections with their instructors can run 1 query for the sections plus 30 for instructors, **31 in all**. An ORM makes this easy to write, because \`section.instructor\` looks like reading a field. Fetching all 30 instructors in one query (\`WHERE id IN (the 30 ids)\`) brings it down to **2**.

Queries that run in sequence add up, so the 31-query page is slower even when none of its queries is slow.`,
  },
  {
    id: 'ch08-ex-14',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'pp. 180–181',
    title: 'Tail latency: why many small waits hurt',
    body: `**Tail latency** is the response time of the slowest requests, often reported as the **p99**, the time within which 99 of every 100 requests finish.

When a request waits on many parts, rare slowness becomes common. The chance that at least one of n parts is slow, if each is slow 1% of the time independently, is 1 − 0.99ⁿ:

- **2 queries:** about 2%
- **31 queries** (the N+1 page): about 27%
- **100 servers** in parallel: about 63%, the figure from the 2013 paper "The Tail at Scale"

Queries to one database often slow down together, so the real figure for the N+1 page would be lower than 27%, but the lesson holds: drop the extra queries.

A request that truly needs 100 servers can't drop them. The paper's remedy is a **hedged request**: send to one copy of the data, send to a second copy if the first is slow, and use whichever answers first.`,
  },
  {
    id: 'ch08-ex-15',
    chapter: 'ch08',
    section: 'caching',
    bookRef: 'pp. 181–182',
    title: 'Request coalescing and caching',
    body: `**Request coalescing** sends identical requests that arrive together to the database once and shares the answer. Discord had a **hot partition**: a flood of reads on one busy channel slowed queries across its whole cluster. It added services between its API and databases that coalesce requests, and it moved from 177 Cassandra servers to 72 ScyllaDB servers. The p99 for fetching old messages fell from 40–125 ms to 15 ms (Discord gives no separate figure for coalescing).

The quickest read never reaches the database. A **cache** is a fast store holding copies of recent answers:

- **Lazy loading:** check the cache first. On a miss, read the database and save the answer.
- **Write-through:** update the cache every time the database is written.
- A **time to live** makes an out-of-date entry eventually expire, for example \`student:4417:grades\` for five minutes.

A cache is a second copy, so it can disagree with the database. And when a popular entry expires, many servers can ask the database for it at the same moment. Coalescing eases that pile-up when the requests pass through one shared point.`,
  },
  {
    id: 'ch08-ex-16',
    chapter: 'ch08',
    section: 'caching',
    bookRef: 'pp. 182–183',
    title: 'Check that a cached answer belongs to the user who asked',
    body: `A cache and its connections often serve every user at once, so an application should be able to check **whose answer it received**.

**OpenAI, March 20, 2023:** ChatGPT cached user information in Redis through a shared pool of connections. A bug in the \`redis-py\` library meant that when a request was canceled at the wrong moment, its answer stayed in the connection, and the next request on that connection, possibly another user's, received it. Usually that caused an error, but when the data happened to fit, the request treated another user's data as its own. Some users saw other users' chat titles, and payment details of up to 1.2% of ChatGPT Plus subscribers active in a nine-hour window may have been exposed (not full card numbers).

One of OpenAI's fixes checks that data from the cache matches the user who asked for it. That only works if an answer carries some record of its owner. A careful cache key wouldn't have helped, because the fault was in the connection, not in the stored data.`,
  },
]
