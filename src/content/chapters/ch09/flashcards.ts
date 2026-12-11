import type { FlashCard } from '../../types'

// What You Keep Can Hurt You: flashcards (epic #6). Format: docs/adr/002-content-format.md
// Story #79. Every card was checked against the book; bookRef is the
// printed page where its answer can be found.
export const flashcards: FlashCard[] = [
  {
    id: 'ch09-fc-01',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 195',
    front: 'In the AT&T vendor breach, why could the 2023 attack reach customer records at all?',
    back: "The records were due for destruction in 2017 or 2018 but were still sitting in Vendor X's systems in January 2023, so an attack on that vendor could copy them.",
  },
  {
    id: 'ch09-fc-02',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 197',
    front:
      'Rec center example: if no row is ever deleted, what does the members table hold after ten years?',
    back: "About 30,000 bank accounts, 24,000 of them from people who already left, so a thief copying it gets five times as many accounts as next month's dues require.",
  },
  {
    id: 'ch09-fc-03',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 198',
    front: 'Storage limitation (GDPR)',
    back: 'Personal data may stay in identifying form only as long as its purpose needs; after that it should be deleted or altered so it can no longer be tied to anyone.',
  },
  {
    id: 'ch09-fc-04',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 210',
    front:
      'How does storing a payment token instead of the bank account shrink what a leaked members table exposes?',
    back: "The payment company holds the account and returns a reference meaningful only to it, so a stolen table yields tokens usable only through the center's own payment account, as long as the center's secret key is kept out of the database.",
  },
  {
    id: 'ch09-fc-05',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'p. 202',
    front: 'Data inventory',
    back: 'A file stored alongside the code that lists each kind of personal data the system keeps, every place a copy lives, the reason it is kept, and how long it may stay.',
  },
  {
    id: 'ch09-fc-06',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'p. 202',
    front:
      'What does keeping the data inventory in the code repository gain over a record written for lawyers?',
    back: 'A test can compare it with the database tables on each change, so a new column missing from it blocks the merge. A legal record usually names broad categories, not the columns a deletion job needs.',
  },
  {
    id: 'ch09-fc-07',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'p. 199',
    front:
      'Why can a query showing zero expired bank accounts in the members table still miss retained data?',
    back: "It looks at one table only, while copies of the same account can sit in nightly backups, the data warehouse, application logs, a support ticket screenshot, the search index and the payment company's records.",
  },
  {
    id: 'ch09-fc-08',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'p. 207',
    front:
      'Logging without sensitive data: how does it keep bank accounts out of logs, and how is it tested?',
    back: 'Log lines record only fields on an allowed list, such as the member id and outcome, so new fields stay out until added on purpose. A test sends a fake account number and fails if it appears in any captured log.',
  },
  {
    id: 'ch09-fc-09',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 203',
    front: 'Retention as code',
    back: 'Deletion done by a scheduled program that applies each retention period, like a nightly job emptying bank accounts 13 months after a member leaves. It should report rows changed and alert after two missed nights, since a dead job also shows zero.',
  },
  {
    id: 'ch09-fc-10',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 204',
    front: 'Why split a fast-growing table like checkins into monthly partitions for retention?',
    back: 'An expired month can be removed with one statement that drops its partition, which in PostgreSQL avoids the cleanup overhead a mass DELETE of millions of rows would cause.',
  },
  {
    id: 'ch09-fc-11',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 204',
    front: 'Time to live (TTL), and the caution when relying on it',
    back: 'A time limit on a stored item after which the storage service deletes it by itself. Removal can lag (DynamoDB typically acts within a few days of expiry), so record the TTL in the inventory and do not assume the data vanishes on time.',
  },
  {
    id: 'ch09-fc-12',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'p. 211',
    front: 'Legal hold',
    back: 'A recorded instruction naming data that must be kept, why, who can lift it and when to review it. Every deletion job checks it first and skips the held data while other deletions keep running.',
  },
  {
    id: 'ch09-fc-13',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 200',
    front: "Why can't one database transaction guarantee a member is erased everywhere?",
    back: 'A transaction is all-or-nothing only within one database. The search index, warehouse and payment company store data separately, so a crash midway can leave the member half erased with no record of the skipped steps.',
  },
  {
    id: 'ch09-fc-14',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 207',
    front: 'Erasure fan-out',
    back: "An erasure is recorded as one row per system holding the person's data. Each system's worker deletes its copy and marks its row done; failed rows stay pending for retry, and repeated failure raises an alert.",
  },
  {
    id: 'ch09-fc-15',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 207',
    front:
      'In erasure fan-out, how should a retry that finds nothing to delete be treated, and which copy goes first?',
    back: 'As success, because the worker may have removed the copy just before crashing. The main database copy should be deleted first so the next warehouse load cannot bring the member back.',
  },
  {
    id: 'ch09-fc-16',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'p. 207',
    front: 'When can the fan-out row for an outside payment company be marked done?',
    back: "Only once that company confirms in writing that it deleted the member's data, because the center's final check cannot search another company's systems.",
  },
  {
    id: 'ch09-fc-17',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'p. 208',
    front: 'Crypto-shredding',
    back: "Each person's sensitive fields are encrypted with a key unique to them, and erasing the person means destroying that key, which leaves every encrypted copy, backups included, unreadable without anyone editing them.",
  },
  {
    id: 'ch09-fc-18',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'p. 209',
    front: 'Which copies does crypto-shredding fail to protect?',
    back: 'Any copy that stored the value decrypted, such as a warehouse load that decrypted the account on the way in. Destroying the key does nothing to plain text.',
  },
  {
    id: 'ch09-fc-19',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'p. 209',
    front: 'Crypto-shredding: why back up the key store, but keep those backups only briefly?',
    back: "With no backup, one failure could make every member's data unreadable for good; with long-lived backups, restoring an old key store revives destroyed keys. A short period, such as seven days, balances the two.",
  },
  {
    id: 'ch09-fc-20',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'p. 210',
    front:
      'What must a team do after restoring an old backup over the live database, and where must the erasure table live?',
    back: 'Before putting the database back in service, reapply every logged erasure request and rerun the nightly deletion job, since the restore revives erased data. The erasure table must live outside that database, with its own backups.',
  },
]
