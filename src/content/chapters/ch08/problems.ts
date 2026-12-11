import type { PracticeProblem } from '../../types'

// Where the Data Lives: problems (epic #5, story #116). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 8 - Where the Data Lives" (docs/book/ch08.pdf).
export const problems: PracticeProblem[] = [
  // Migration locks
  {
    id: 'ch08-pp-01',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 165-167',
    kind: 'multiple-choice',
    prompt:
      "Railway's migration built an index on a table of about one billion rows without `CONCURRENTLY`. While the table was locked, the engineers tried to cancel the build. Why couldn't they?",
    choices: [
      {
        text: 'PostgreSQL does not allow an index build to be canceled once it has started',
        correct: false,
        feedback:
          'No. Nothing in the account says the build could not be canceled. The engineers never got far enough to send the command.',
      },
      {
        text: 'Waiting requests had filled every connection slot, including those meant for administrators, so their login was refused',
        correct: true,
        feedback:
          'Right. Each blocked request held its connection open, and PgBouncer allowed more connections than PostgreSQL could take. With no slot free, the engineers could not log in to stop the build.',
      },
      {
        text: 'The build had already finished, so there was nothing left to cancel',
        correct: false,
        feedback:
          'No. The build ran for about 30 minutes and finished on its own. The outage lasted that long precisely because nobody could stop it.',
      },
      {
        text: 'The API servers had crashed, so the engineers had no way to reach the database',
        correct: false,
        feedback:
          'No. The API servers kept accepting requests the whole time, and that is what filled the connections. The database itself refused the engineers.',
      },
    ],
  },
  {
    id: 'ch08-pp-02',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'pp. 168-169',
    kind: 'multiple-choice',
    prompt:
      "A report has been reading `enrollments` for twenty minutes when a migration runs `ALTER TABLE` to add a column with no default. Adding that column takes almost no time. With PostgreSQL's default settings, what happens to a simple `SELECT` that arrives right after the migration starts?",
    choices: [
      {
        text: 'It runs right away, because a SELECT and the report can share the table',
        correct: false,
        feedback:
          'It could share the table with the report, but lock requests wait in order. The SELECT lines up behind the ALTER TABLE, which is itself waiting for the report.',
      },
      {
        text: 'It waits behind the ALTER TABLE, which waits for the report, so the table stops serving reads and writes until the report ends',
        correct: true,
        feedback:
          'Right. The ALTER TABLE needs the strongest lock and by default may wait indefinitely. Every later query queues behind it, even though the migration has not changed anything yet.',
      },
      {
        text: 'It fails at once with an error saying the table is locked',
        correct: false,
        feedback:
          'No. By default PostgreSQL makes statements wait for a lock rather than fail. The danger is a long wait, not an error.',
      },
      {
        text: 'It waits only for the moment the column is being added, since that is all the ALTER TABLE needs',
        correct: false,
        feedback:
          'No. The column itself is quick to add, but the ALTER TABLE cannot start until the report finishes, and everything behind it waits that long too.',
      },
    ],
  },
  {
    id: 'ch08-pp-03',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'p. 172',
    kind: 'multiple-choice',
    prompt:
      "A migration begins with `SET lock_timeout = '2s';`. A long report is still reading the table when the migration's `ALTER TABLE` runs. What happens?",
    choices: [
      {
        text: 'The report is aborted after two seconds so the migration can go ahead',
        correct: false,
        feedback:
          'No. The timeout applies to the statement that is waiting for a lock, which is the ALTER TABLE, not to the report that holds one.',
      },
      {
        text: 'The ALTER TABLE is aborted after two seconds, the queries behind it run, and the team can try again later',
        correct: true,
        feedback:
          'Right. Because the migration never got the lock, the queries behind it stall for at most two seconds, and a retry a minute later may find the table free.',
      },
      {
        text: 'The ALTER TABLE holds the lock for at most two seconds and then releases it',
        correct: false,
        feedback:
          'No. lock_timeout limits how long a statement waits to get a lock. It does nothing once a statement already holds one, which is why a long index build still needs CONCURRENTLY.',
      },
      {
        text: 'Nothing changes; the timeout only works when set for the whole server',
        correct: false,
        feedback:
          "Backwards. The timeout belongs in the migration's own session. The PostgreSQL documentation warns that setting it for the whole server affects every session.",
      },
    ],
  },
  {
    id: 'ch08-pp-04',
    chapter: 'ch08',
    section: 'migration-locks',
    bookRef: 'p. 173',
    kind: 'multiple-choice',
    prompt:
      '`CREATE INDEX CONCURRENTLY` lets inserts, updates and deletes continue while the index builds. Which of these is **not** one of its costs?',
    choices: [
      {
        text: 'The build takes significantly longer, since PostgreSQL reads the table twice',
        correct: false,
        feedback:
          'This is a real cost. It reads the table twice and waits for older transactions to finish.',
      },
      {
        text: 'It cannot run inside a transaction',
        correct: false,
        feedback:
          'This is a real cost. A migration tool that wraps each script in a transaction has to be told not to.',
      },
      {
        text: 'A failed build leaves an invalid index that has to be dropped before trying again',
        correct: false,
        feedback:
          'This is a real cost. Queries ignore the invalid index, but every write still has to update it.',
      },
      {
        text: 'It blocks reads on the table until the build finishes',
        correct: true,
        feedback:
          'Right, this is not a cost. Even an ordinary CREATE INDEX lets reads continue; it blocks writes. The concurrent build keeps both moving.',
      },
    ],
  },

  // Expand and contract
  {
    id: 'ch08-pp-05',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'p. 169',
    kind: 'multiple-choice',
    prompt:
      '`ALTER TABLE enrollments RENAME COLUMN grade TO final_grade;` rewrites no rows and finishes almost at once. Why can it still cause errors during a deploy?',
    choices: [
      {
        text: 'It takes the strongest lock and holds it for several minutes',
        correct: false,
        feedback:
          'No. The rename finishes almost at once. The problem is not how long it locks the table but which code is running when it takes effect.',
      },
      {
        text: 'Old and new versions of the code run side by side for some minutes, and servers still running `SELECT grade` fail the moment the rename takes effect',
        correct: true,
        feedback:
          'Right. A deploy replaces servers a few at a time, while the migration happens at one moment. During the overlap, one schema has to work for both versions, and a rename cannot.',
      },
      {
        text: 'Renaming a column deletes the data stored in it',
        correct: false,
        feedback: 'No. A rename keeps every value. Dropping a column is what destroys data.',
      },
      {
        text: 'PostgreSQL refuses to rename a column that has an index',
        correct: false,
        feedback:
          'No. The chapter describes no such rule. The rename succeeds; the old code is what breaks.',
      },
    ],
  },
  {
    id: 'ch08-pp-06',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'pp. 173-174',
    kind: 'multiple-choice',
    prompt:
      'A team renames `grade` to `final_grade` with expand and contract. The new column has been added, the code writes to both columns, and old rows have been backfilled. A query confirms the two columns agree on every row. What is the next step?',
    choices: [
      {
        text: 'Drop the old grade column',
        correct: false,
        feedback:
          'Too early. Servers still read grade. The column is dropped only after a version that no longer uses it runs on every server.',
      },
      {
        text: 'Ship a version that reads final_grade and keeps writing both columns',
        correct: true,
        feedback:
          'Right. Writing both means that going back one version loses nothing. Only a later version stops using grade, and after that the old column can be dropped.',
      },
      {
        text: 'Ship a version that reads and writes only final_grade',
        correct: false,
        feedback:
          'This skips a step. If that version had to be rolled back, the old code would read grade, which would be missing every change written since.',
      },
      {
        text: 'Run a second backfill that copies final_grade back into grade',
        correct: false,
        feedback:
          'Unnecessary. The code already writes both columns, and the check has just shown that they agree.',
      },
    ],
  },
  {
    id: 'ch08-pp-07',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'p. 187',
    kind: 'multiple-choice',
    prompt:
      'In August 2025 GitHub dropped a column that no code used directly, and pull request queries began to fail. What does the chapter say went wrong?',
    choices: [
      {
        text: 'The migration locked the table for too long',
        correct: false,
        feedback:
          'No. The failures came from queries asking for a column that no longer existed, not from waiting for a lock.',
      },
      {
        text: 'The ORM still referenced the column in queries it generated, so the contract step ran while the code still depended on it',
        correct: true,
        feedback:
          'Right. "No longer in direct use" was true of the source code but not of the queries the ORM built. The fix was to tell the ORM to ignore the column first, the step the Rails documentation asks for.',
      },
      {
        text: 'The dropped column held data that could not be restored from a backup',
        correct: false,
        feedback:
          'No. The incident was about failing queries, and GitHub recovered by telling the ORM to ignore the column, not by restoring data.',
      },
      {
        text: 'The backfill into the new column had not finished',
        correct: false,
        feedback:
          'No. There was no new column to fill. The column was simply removed while the ORM still expected it.',
      },
    ],
  },

  // Tested backups
  {
    id: 'ch08-pp-08',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 170-171',
    kind: 'multiple-choice',
    prompt:
      'A migration drops the `grade` column from a table of eight million rows. The team has a read replica and a migration "down" step that adds `grade` back. What actually brings the grades back?',
    choices: [
      {
        text: 'The down step, since it re-creates the column',
        correct: false,
        feedback:
          "No. The down step restores the table's shape but not its contents. Every row would hold NULL.",
      },
      {
        text: 'The read replica, since it is a separate copy',
        correct: false,
        feedback:
          'No. A replica follows the main database and applies the DROP COLUMN moments later, so it loses the grades too.',
      },
      {
        text: 'A backup from before the drop, kept where the failure cannot reach it',
        correct: true,
        feedback:
          'Right. A dropped column has no reverse, so only a copy from an earlier moment can bring the data back.',
      },
      {
        text: 'Running the migration again in reverse order',
        correct: false,
        feedback:
          'No. There is no reverse for a drop. Once the column is gone, its values exist only in a backup.',
      },
    ],
  },
  {
    id: 'ch08-pp-09',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 176-177',
    kind: 'multiple-choice',
    prompt:
      'A team takes a nightly backup at 02:00. A table is destroyed at 14:00. Finding the problem and deciding what to do takes one hour, and the restore takes two. What are the recovery point and the recovery time for this incident?',
    choices: [
      {
        text: '12 hours of changes lost, and 3 hours down',
        correct: true,
        feedback:
          'Right. The recovered data reaches back to 02:00, twelve hours before the damage. The recovery time is counted from the damage at 14:00, so registration returns at 17:00.',
      },
      {
        text: '12 hours of changes lost, and 2 hours down',
        correct: false,
        feedback:
          'No. The recovery time starts at the damage, not at the start of the restore, so the hour spent finding the problem counts.',
      },
      {
        text: '24 hours of changes lost, and 3 hours down',
        correct: false,
        feedback:
          'No. Nearly 24 hours would be lost only if the table were destroyed just before the next backup. Here the backup is twelve hours old.',
      },
      {
        text: 'No changes lost, and 3 hours down',
        correct: false,
        feedback:
          'No. A nightly backup returns the data to 02:00, so every change made between then and 14:00 is lost.',
      },
    ],
  },
  {
    id: 'ch08-pp-10',
    chapter: 'ch08',
    section: 'tested-backups',
    bookRef: 'pp. 177-178, 186',
    kind: 'multiple-choice',
    prompt:
      'A team restores a real backup to a separate server every month. Which of these drills best matches what the chapter recommends?',
    choices: [
      {
        text: 'Confirm that the restore command finished without errors',
        correct: false,
        feedback:
          'Not enough. A backup that restores can still be unusable. Restoring a backup without querying it is one of the mistakes a drill is meant to catch.',
      },
      {
        text: 'Time the restore on production-size data, query the data, start the application against the copy, and practice every recovery method the team plans to use',
        correct: true,
        feedback:
          'Right. Linear had point-in-time recovery but had never tested it, so it used the restore it practiced and lost more data. Its restore also confused its sync service, which is why the drill starts the application.',
      },
      {
        text: 'Restore a small sample of the data so the drill finishes quickly',
        correct: false,
        feedback:
          'No. The drill should time the restore on data of production size. A small sample says nothing about the real recovery time.',
      },
      {
        text: 'Check that a read replica is running, since it can stand in for a restore',
        correct: false,
        feedback:
          'No. A replica is not a backup: it applies a destructive change moments after the main database does.',
      },
    ],
  },

  // Connection budgets
  {
    id: 'ch08-pp-11',
    chapter: 'ch08',
    section: 'connection-budgets',
    bookRef: 'pp. 178-179',
    kind: 'multiple-choice',
    prompt:
      'Thirty application servers each keep a connection pool of 10. The PostgreSQL server runs with the typical default limit of 100 connections. What is the problem?',
    choices: [
      {
        text: 'There is none: each pool of 10 is well under the limit',
        correct: false,
        feedback:
          'This is the trap. Each pool looks small on its own, but pools add up across servers.',
      },
      {
        text: 'Together the pools can open 300 connections, three times what the database allows',
        correct: true,
        feedback:
          'Right. Connections are a budget with a fixed total, and 30 × 10 = 300 against a limit of 100.',
      },
      {
        text: 'The pools will open only 100 connections, but each one will be slower',
        correct: false,
        feedback:
          'No. The pools do not coordinate with each other. Each server can try to fill its own pool, for up to 300 in all.',
      },
      {
        text: 'PostgreSQL will raise its limit automatically to fit the pools',
        correct: false,
        feedback: "No. The limit is fixed by the server's setting. Requests beyond it are refused.",
      },
    ],
  },
  {
    id: 'ch08-pp-12',
    chapter: 'ch08',
    section: 'connection-budgets',
    bookRef: 'p. 179',
    kind: 'multiple-choice',
    prompt:
      'Using the widely cited starting formula of twice the processor cores plus the number of disks, a database with four cores and one disk should have about 9 busy connections. How can 30 servers share that budget?',
    choices: [
      {
        text: 'Give each server its own pool of 9',
        correct: false,
        feedback: 'No. That would be 270 connections. The 9 has to cover all 30 servers together.',
      },
      {
        text: 'Put a sharing program such as PgBouncer in front, so clients take turns and hold a connection only during a transaction',
        correct: true,
        feedback:
          'Right. In transaction mode a client holds a database connection only while a transaction runs. The cost is that features needing one connection to stay with one client break.',
      },
      {
        text: 'Raise max_connections to 300 so every pool fits',
        correct: false,
        feedback:
          'No. The limit of 100 is usually already more than a database can serve well. PostgreSQL starts a separate process for each connection.',
      },
      {
        text: 'Have every server open a new connection for each request and close it afterward',
        correct: false,
        feedback:
          "No. That does nothing to limit how many are open at once, and Clerk's incident shows that bursts of new connections cause trouble of their own.",
      },
    ],
  },

  // N+1 queries
  {
    id: 'ch08-pp-13',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'pp. 179-180',
    kind: 'multiple-choice',
    prompt:
      'A page lists 30 sections with their instructors. The code loads the sections, then reads `section.instructor` for each one through the ORM. How many queries does the page run, and how can it be fixed?',
    choices: [
      {
        text: '31 queries; fetch all 30 instructors in one query, for 2 in total',
        correct: true,
        feedback:
          'Right. One query for the list plus one per item is the N+1 problem. Loading the instructors together with WHERE id IN (the 30 ids) brings it down to 2.',
      },
      {
        text: '1 query; the ORM loads the instructors along with the sections',
        correct: false,
        feedback:
          'No. section.instructor looks like reading a field, which is why the problem is easy to miss, but each one triggers another query.',
      },
      {
        text: '30 queries; add an index on the instructors table',
        correct: false,
        feedback:
          'No. There is also the query for the sections, making 31. An index may make each query faster, but the page still makes 31 trips.',
      },
      {
        text: '31 queries; this is fine as long as each query is fast',
        correct: false,
        feedback:
          'No. Queries in sequence add up, and each extra one is another chance to hit a slow response.',
      },
    ],
  },
  {
    id: 'ch08-pp-14',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'p. 180',
    kind: 'multiple-choice',
    prompt:
      'Each query to a database is slow 1 percent of the time, independently of the others. About what share of N+1 pages, with 31 queries, will meet at least one slow query, compared with a two-query page?',
    choices: [
      {
        text: 'About 1 percent for both, since each query is slow 1 percent of the time',
        correct: false,
        feedback:
          'No. The more queries a page waits on, the more chances it has to meet a slow one. The chance is 1 minus 0.99 to the power of the number of queries.',
      },
      {
        text: 'About 31 percent against 2 percent',
        correct: false,
        feedback: 'Close, but the chances do not simply add. 1 − 0.99³¹ is about 27 percent.',
      },
      {
        text: 'About 27 percent against about 2 percent',
        correct: true,
        feedback:
          'Right. 1 − 0.99³¹ ≈ 27% and 1 − 0.99² ≈ 2%. The chapter notes the real figure would be lower, since queries to one database often slow down together.',
      },
      {
        text: 'About 63 percent against about 2 percent',
        correct: false,
        feedback:
          'No. 63 percent is the figure from "The Tail at Scale" for a request that waits on 100 servers, not 31 queries.',
      },
    ],
  },

  // Caching
  {
    id: 'ch08-pp-15',
    chapter: 'ch08',
    section: 'caching',
    bookRef: 'pp. 181-182',
    kind: 'multiple-choice',
    prompt:
      'An application caches student grades with lazy loading and a five-minute time to live. Which statement about this cache is true?',
    choices: [
      {
        text: 'The cache is updated every time the database is written, so it never disagrees with the database',
        correct: false,
        feedback:
          'That describes write-through, not lazy loading. And any cache is a second copy, so it can disagree with the database.',
      },
      {
        text: 'The application checks the cache first and reads the database only when the answer is missing, saving it for later reads',
        correct: true,
        feedback:
          'Right. The time to live makes an out-of-date answer expire eventually. When a popular entry expires, though, many servers can ask the database for it at the same moment.',
      },
      {
        text: "A careful cache key guarantees that no user ever receives another user's data",
        correct: false,
        feedback:
          "No. In OpenAI's 2023 incident the fault sat in a shared connection to Redis, not in the stored data, so the key could not help. The fix checked that cached data matched the user who asked.",
      },
      {
        text: 'Every read goes to the database first and the cache is only a backup',
        correct: false,
        feedback:
          'Backwards. The point of a cache is that the quickest read never reaches the database at all.',
      },
    ],
  },
]
