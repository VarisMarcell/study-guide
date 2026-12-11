import type { PracticeProblem } from '../../types'

// What You Keep Can Hurt You: problems (epic #5, story #117). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 9 - What You Keep Can Hurt You" (docs/book/ch09.pdf).
export const problems: PracticeProblem[] = [
  // The incident
  {
    id: 'ch09-pp-01',
    chapter: 'ch09',
    section: 'the-incident',
    bookRef: 'pp. 194–196',
    kind: 'multiple-choice',
    prompt:
      "In January 2023, attackers copied records about 8,931,656 AT&T Mobility customers from a vendor's systems. What does the chapter say decided how much they could take?",
    choices: [
      {
        text: 'The flaw the attackers used, which stayed open for months before anyone noticed',
        correct: false,
        feedback:
          'No. The flaw was fixed on January 6, and no unauthorized activity was found after January 8. The attack itself lasted about a week.',
      },
      {
        text: 'Data that was due to be destroyed in 2017 or 2018 was still in the vendor’s systems',
        correct: true,
        feedback:
          'Right. The contracts required the data to be deleted, destroyed or returned, but it stayed years past that deadline. Data that no longer existed could not have been stolen.',
      },
      {
        text: 'AT&T never asked the vendor whether the data had been destroyed',
        correct: false,
        feedback:
          'No. AT&T asked several times between 2016 and 2020, and both companies said they were destroying data as their agreements required.',
      },
      {
        text: 'The stolen records were used for widespread fraud, which made the breach larger',
        correct: false,
        feedback:
          'No. AT&T told the FCC it found no fraud tied to the breach. The size of the breach was about how many records were there to copy.',
      },
    ],
  },

  // Retention as blast radius
  {
    id: 'ch09-pp-02',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 197',
    kind: 'multiple-choice',
    prompt:
      'A recreation center gains 3,000 members a year, and each stays two years, so it always has about 6,000 current members. It never deletes a row. After ten years, how many of the bank accounts in its members table belong to people who have left?',
    choices: [
      {
        text: 'About 6,000',
        correct: false,
        feedback:
          'That is the number of current members, whose accounts the center still needs. The former members are the ones that keep piling up.',
      },
      {
        text: 'About 24,000 of 30,000',
        correct: true,
        feedback:
          'Right. Ten years of 3,000 joins gives 30,000 rows, and only about 6,000 are current. An attacker who copies the table takes five times as many accounts as the center needs.',
      },
      {
        text: 'About 30,000 of 36,000',
        correct: false,
        feedback:
          'No. Ten years of 3,000 joins a year is 30,000 rows in total, and that total already includes the 6,000 current members.',
      },
    ],
  },
  {
    id: 'ch09-pp-03',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 198',
    kind: 'multiple-choice',
    prompt:
      "The center's privacy notice promises to delete a member's bank details 13 months after they leave, because banks allow 13 months to dispute a withdrawal. Member 1184 left on May 15, 2024. In November 2026 the account is still in the table. What went wrong?",
    choices: [
      {
        text: 'The retention period was too short to cover disputes',
        correct: false,
        feedback:
          'No. The 13 months was chosen to match the dispute window, so the period itself was fine. The problem is that it was never applied.',
      },
      {
        text: 'Nothing: storage limitation lets the center keep the data as long as it keeps the member’s row',
        correct: false,
        feedback:
          'No. Storage limitation says personal data may be kept in a form that identifies the person only as long as its purpose requires. Keeping the row does not justify keeping the bank account.',
      },
      {
        text: 'No program was scheduled to empty the field, and a promise in a document deletes nothing by itself',
        correct: true,
        feedback:
          'Right. The deadline was June 15, 2025, but nothing ran on that date, so the account stayed 17 months past it.',
      },
    ],
  },
  {
    id: 'ch09-pp-04',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 199',
    kind: 'multiple-choice',
    prompt:
      'After the nightly deletion job runs, a team counts the former members whose bank account is still stored more than 13 months after they left. The count is zero. What does that prove?',
    choices: [
      {
        text: 'Every copy of those bank accounts is gone',
        correct: false,
        feedback:
          'No. The query checks only one table. Backups, the data warehouse, logs, the search index, support tickets and the payment company can all still hold the account.',
      },
      {
        text: 'The members table keeps the promise, but copies in other places may still exist',
        correct: true,
        feedback:
          'Right. Zero shows the main table matches the retention period. Each other copy has its own owner and retention period and needs its own check.',
      },
      {
        text: 'The deletion job has stopped running',
        correct: false,
        feedback:
          'No. Zero is what a working job should produce after each night’s run. A non-zero count is the number of accounts the center promised to delete and still holds.',
      },
    ],
  },

  // Data inventory
  {
    id: 'ch09-pp-05',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'p. 202',
    kind: 'multiple-choice',
    prompt:
      'Why does the chapter recommend keeping the data inventory as a file in the same repository as the code, instead of relying on the record of processing that lawyers keep for the GDPR?',
    choices: [
      {
        text: 'A test can compare it with the database on every change, so a new column with no entry fails the change',
        correct: true,
        feedback:
          'Right. If a developer adds a column such as members.phone and leaves it out, the test fails until the inventory lists it. A lawyers’ record usually names categories like "payment details", not columns.',
      },
      {
        text: 'The GDPR does not require any record of what personal data is kept',
        correct: false,
        feedback:
          'No. The GDPR already asks nearly every organization to keep such a record. The trouble is that it is written for lawyers, not for deletion jobs.',
      },
      {
        text: 'A file in the repository finds every copy automatically, including logs and other companies’ systems',
        correct: false,
        feedback:
          'No. A test can check the inventory against the database’s tables, but copies in logs, tickets and other companies’ systems still have to be listed by hand.',
      },
    ],
  },
  {
    id: 'ch09-pp-06',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'pp. 206–207',
    kind: 'multiple-choice',
    prompt:
      'The payment handler logs every request as written, so a line like `POST /members/2291/payment {"bank_account":"000123456789"}` ends up in the logs. Which change follows the pattern of logging without sensitive data?',
    choices: [
      {
        text: 'Keep logging whole requests, but delete the logs after one day',
        correct: false,
        feedback:
          'No. A shorter retention period shrinks the problem but still copies the bank account into a store many engineers search and that may be shipped to an outside service.',
      },
      {
        text: 'Write only fields from an allowed list, such as the member id and the outcome, and test that a fake account number never shows up in the logs',
        correct: true,
        feedback:
          'Right. A new field stays out of the logs until someone adds it on purpose, and the fake-number test catches a leak in any code the test runs.',
      },
      {
        text: 'Write every field except the ones on a list of known sensitive fields',
        correct: false,
        feedback:
          'No. With a block list, a new field such as iban goes into the logs until someone remembers to add it. An allowed list keeps it out by default.',
      },
      {
        text: 'Logging the member id is just as risky as logging the bank account, so stop logging payments',
        correct: false,
        feedback:
          'No. The id still points to a member, so the logs still need an inventory entry and a retention period, but a copied log no longer holds a bank account.',
      },
    ],
  },

  // Retention as code
  {
    id: 'ch09-pp-07',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 203',
    kind: 'multiple-choice',
    prompt:
      'A nightly job empties bank accounts that are past their retention period and reports how many rows it changed. Why should an alert also fire if the job has not run for two nights?',
    choices: [
      {
        text: 'Because a job that stopped shows zero deletions, the same as a job that ran and found nothing to delete',
        correct: true,
        feedback:
          'Right. On a dashboard, "nothing deleted" looks identical either way. Only an alert on missed runs tells them apart.',
      },
      {
        text: 'Because the job deletes nothing unless it runs at least twice in a row',
        correct: false,
        feedback:
          'No. Each run empties every expired field it finds. The alert is about noticing that runs have stopped.',
      },
      {
        text: 'Because the law requires deletion within two days of the deadline',
        correct: false,
        feedback:
          'The chapter gives no such legal deadline. The two-night alert is an operational check that the job is still running.',
      },
    ],
  },
  {
    id: 'ch09-pp-08',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'pp. 204–205',
    kind: 'multiple-choice',
    prompt:
      'The checkins table gets about 100,000 rows a month, and the center keeps check-ins for six months. What does the chapter suggest for deleting them?',
    choices: [
      {
        text: 'Run a DELETE for the expired rows every night, the same way the bank accounts are cleared',
        correct: false,
        feedback:
          'It would work, but PostgreSQL’s documentation notes that a bulk DELETE of millions of rows causes cleanup work that dropping a partition avoids.',
      },
      {
        text: 'Split the table into one partition per month and drop the oldest month with one statement',
        correct: true,
        feedback:
          'Right. Rows that pile up this fast are easier to delete a month at a time, and the other months are untouched.',
      },
      {
        text: 'Set a TTL on each row, since every database deletes expired items at the exact moment they expire',
        correct: false,
        feedback:
          'No. TTLs belong to storage services like Redis or DynamoDB, and DynamoDB, for one, typically deletes expired items within a few days, not at the exact moment.',
      },
    ],
  },
  {
    id: 'ch09-pp-09',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 206',
    kind: 'multiple-choice',
    prompt:
      'Before dropping a month of check-ins, a job saves hourly visit counts with no member ids. The center then publishes 41 visits between 5 and 7 a.m. and 40 visits between 6 and 7 a.m. What is the problem?',
    choices: [
      {
        text: 'None: totals with no member ids in them can never point to a person',
        correct: false,
        feedback:
          'No. A small count, like a single 5 a.m. visit, can still point to the one member who always arrives first.',
      },
      {
        text: 'Subtracting the two overlapping totals shows exactly one person came in before 6, which can single that person out',
        correct: true,
        feedback:
          'Right. The smallest-count rule has to hold across every total published, because subtracting overlapping totals can single out a person again.',
      },
      {
        text: 'The totals should have been computed after the check-ins were dropped',
        correct: false,
        feedback:
          'No. Once the partition is dropped there is nothing to count. The job writes the totals and drops the partition in one transaction, so both happen or neither does.',
      },
    ],
  },

  // Erasure fan-out
  {
    id: 'ch09-pp-10',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 200',
    kind: 'multiple-choice',
    prompt:
      "An erasure job clears member 2291's fields in the database, then crashes before deleting them from the search index. Why didn't a transaction prevent this half-finished erasure?",
    choices: [
      {
        text: 'Transactions only cover INSERT statements, not deletions',
        correct: false,
        feedback:
          'No. Inside one database, a single transaction can empty fields and delete rows together, all or nothing.',
      },
      {
        text: 'No transaction spans the database, the search index, the warehouse and the payment company, since each is a separate system with its own storage',
        correct: true,
        feedback:
          'Right. A transaction works inside one database. Across systems, steps that succeeded stay done, and nothing in the database records the step that was skipped.',
      },
      {
        text: 'The job should have deleted the payment records in the same transaction',
        correct: false,
        feedback:
          'No. The center has to keep payment records for its tax filings, so the erasure leaves them alone. That has nothing to do with the crash.',
      },
    ],
  },
  {
    id: 'ch09-pp-11',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 207',
    kind: 'multiple-choice',
    prompt:
      "In erasure fan-out, each system that holds member 2291's data has its own row in a table of erasure requests. The search-index worker crashed after deleting its copy but before marking its row done. On the retry, it finds nothing to delete. What should it do?",
    choices: [
      {
        text: 'Count it as success and mark the row done',
        correct: true,
        feedback:
          'Right. The worker may have deleted the copy before it crashed, so finding nothing means the goal is already met.',
      },
      {
        text: 'Report a failure, because a delete that removes nothing means something went wrong',
        correct: false,
        feedback:
          'No. That would leave the row pending forever and raise false alerts for a copy that is already gone.',
      },
      {
        text: 'Restore the copy from a backup so that it can be deleted properly',
        correct: false,
        feedback:
          'No. Bringing the data back would undo the erasure. A retry that finds nothing has nothing left to do.',
      },
    ],
  },
  {
    id: 'ch09-pp-12',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'pp. 209–210',
    kind: 'multiple-choice',
    prompt:
      "Member 2291 was erased on Wednesday. On Friday, the center restores Tuesday's backup over the live database. What should the restore procedure do before the database goes back into use?",
    choices: [
      {
        text: 'Nothing, since erasures are permanent once they are made',
        correct: false,
        feedback:
          'No. The restore puts the database back to Tuesday, so member 2291 and every bank account emptied since then come back.',
      },
      {
        text: 'Replay the table of erasure requests and run the nightly job, with that table kept outside the database being restored',
        correct: true,
        feedback:
          'Right. Replaying redoes the erasures made since the backup. If the table lived inside the restored database, the restore would roll it back too.',
      },
      {
        text: 'Delete all backups older than the restored one',
        correct: false,
        feedback:
          'That does not remove member 2291 from the database that was just restored. The erasures made since Tuesday still have to be applied again.',
      },
    ],
  },

  // Crypto-shredding
  {
    id: 'ch09-pp-13',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'p. 208',
    kind: 'multiple-choice',
    prompt:
      "Each member's bank account is encrypted with a key that belongs to that member alone. Member 2291's key is destroyed on November 3, 2026. What happens to the encrypted account in the October 20 backup?",
    choices: [
      {
        text: 'It is still readable until the backup is opened and edited',
        correct: false,
        feedback:
          'No. Nobody has to open the backup. Without the key, the scrambled value there cannot be turned back into the account.',
      },
      {
        text: 'It becomes unreadable, even though the encrypted value is still in the backup',
        correct: true,
        feedback:
          'Right. That is the point of crypto-shredding: it reaches frozen copies like backups that nobody edits.',
      },
      {
        text: 'It is removed from the backup automatically when the key is destroyed',
        correct: false,
        feedback: 'No. The encrypted value stays in the backup. It just cannot be read anymore.',
      },
    ],
  },
  {
    id: 'ch09-pp-14',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'pp. 208–209',
    kind: 'multiple-choice',
    prompt:
      'A team uses crypto-shredding for bank accounts. Which copy is **still readable** after a member’s key is destroyed?',
    choices: [
      {
        text: 'The encrypted value in last week’s warehouse export',
        correct: false,
        feedback:
          'No. That copy kept the encrypted value, so destroying the key makes it unreadable too.',
      },
      {
        text: 'A warehouse table that decrypted the account during loading',
        correct: true,
        feedback:
          'Right. Decrypting on the way in made a plain copy, and the destroyed key does not reach it. Crypto-shredding covers only copies that kept the encrypted value.',
      },
      {
        text: 'The encrypted value in the live members table',
        correct: false,
        feedback:
          'No. The live table holds the encrypted value as well, so it is unreadable once the key is gone.',
      },
      {
        text: 'None of them, as long as the key store is never backed up',
        correct: false,
        feedback:
          'No. A plain copy is readable whatever happens to the key. And a key store with no backup puts every member’s data one failure away from being lost, so the chapter recommends short-lived key-store backups instead.',
      },
    ],
  },

  // Legal hold
  {
    id: 'ch09-pp-15',
    chapter: 'ch09',
    section: 'legal-hold',
    bookRef: 'p. 211',
    kind: 'multiple-choice',
    prompt:
      'Member 2950 left 13 months ago and is disputing a withdrawal, so a legal hold covers their bank account. What happens on the next nightly run?',
    choices: [
      {
        text: 'The whole nightly job pauses until the dispute closes',
        correct: false,
        feedback:
          'No. The hold names specific data. Every other member’s deletions keep running as usual.',
      },
      {
        text: 'The job skips member 2950’s bank account and clears the other expired accounts',
        correct: true,
        feedback:
          'Right. The job checks the holds before deleting. When the dispute closes and the named person lifts the hold, the next run empties the skipped field.',
      },
      {
        text: 'The job clears the account anyway, since the 13-month retention period has passed',
        correct: false,
        feedback:
          'No. A legal hold exists to stop deletion on purpose, even when the retention period has run out.',
      },
    ],
  },
]
