import type { FlashCard } from '../../types'

// Exactly Once: flashcards (epic #6). Format: docs/adr/002-content-format.md
// Story #36. Every card was checked against the book; bookRef is the
// printed page where its answer can be found.
export const flashcards: FlashCard[] = [
  {
    id: 'ch05-fc-01',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 90',
    front: "What bug set off CircleCI's December 2025 flood of duplicate workflows?",
    back: 'A deployed change introduced a race in how workflows shut down, so a workflow failing while several jobs stopped at once published its completion event repeatedly, and each copy triggered an automatic rerun.',
  },
  {
    id: 'ch05-fc-02',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'p. 91',
    front: 'Why can a message arrive twice even when no code has a bug?',
    back: "A sender that gets no confirmation can't know whether the message or only the reply went missing, so if it must not lose messages it resends, and the receiver may end up with two copies.",
  },
  {
    id: 'ch05-fc-03',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'p. 92',
    front: 'At-least-once delivery',
    back: "A delivery guarantee under which no message is lost, but some may show up more than one time. Amazon's standard queues and Stripe's event notifications both warn about this.",
  },
  {
    id: 'ch05-fc-04',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'p. 92',
    front: 'Idempotent operation',
    back: 'An operation where doing it many times leaves the same result as doing it once, like setting a value to ten rather than adding ten, so a duplicate message causes no extra harm.',
  },
  {
    id: 'ch05-fc-05',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 93',
    front: 'Idempotency key',
    back: 'A unique ID the sender attaches to a request. The receiver stores it together with the outcome, so a repeat carrying that ID gets the original result back rather than redoing the work.',
  },
  {
    id: 'ch05-fc-06',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 93',
    front: 'Why is checking an idempotency record before acting not enough to stop duplicates?',
    back: 'Two copies arriving at the same instant can each look up the record before either writes to it. Both see no entry, both do the work, and the ID ends up recorded twice.',
  },
  {
    id: 'ch05-fc-07',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 93',
    front: 'How does a unique constraint close the check-then-record race?',
    back: 'It merges the check into the write. The database rejects any insert whose ID is already present, so the receiver skips the separate lookup and simply inserts, letting a duplicate fail.',
  },
  {
    id: 'ch05-fc-08',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 94',
    front: 'Besides catching retries, what else does an idempotency key let a receiver tell apart?',
    back: 'If the sender reuses one key for every resend, the receiver can separate a retry from a genuinely new request that merely looks the same, such as a customer buying an item a second time.',
  },
  {
    id: 'ch05-fc-09',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 94',
    front:
      'If a buggy sender may give each duplicate copy a different key, how should the receiver identify the event?',
    back: "By something all copies have in common that no other logged event carries, for example the failed workflow run's ID.",
  },
  {
    id: 'ch05-fc-10',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 95',
    front:
      'Once its claim insert is accepted, should a receiver commit first or start the rerun first?',
    back: 'Commit first. Dying after the commit just leaves the workflow failed, as if reruns were off, but dying after starting the rerun rolls back the insert, so another copy can start a second, costly rerun.',
  },
  {
    id: 'ch05-fc-11',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 95',
    front: 'Why must a claim in the idempotency record expire after a time limit?',
    back: "An unmarked row can't show whether its receiver is still working, so a receiver that died would hold the claim forever and every later copy would be turned away. A claim with a time limit is a lease.",
  },
  {
    id: 'ch05-fc-12',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 96',
    front:
      'How should a receiver take over an abandoned claim without two receivers both taking it?',
    back: 'With one conditional update that sets a fresh claim time only when the row is still unmarked and the old claim is past the limit, so the database tests and writes in a single step.',
  },
  {
    id: 'ch05-fc-13',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 97',
    front:
      'When two takeover updates race under Read Committed, why must each receiver check its row count?',
    back: 'The waiting update re-tests its condition on the row the first one changed, finds the claim too recent, and changes zero rows without any error. Only a receiver whose update changed a row may start the rerun.',
  },
  {
    id: 'ch05-fc-14',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 99',
    front: 'Fencing token',
    back: 'A number that goes up each time a lock or claim passes to a new holder, letting the system reject writes carrying a stale number, such as from a receiver waking from a long garbage-collection pause.',
  },
  {
    id: 'ch05-fc-15',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 99',
    front:
      'Once a rerun has started in another system, what is the only thing that can block a second one?',
    back: "The service that starts reruns, and only if the receiver passes it a stable identifier, like the failed run's ID, as an idempotency key that the service honors.",
  },
  {
    id: 'ch05-fc-16',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 100',
    front:
      'How can a rule spanning many rows, like a coupon limited to a hundred uses, be enforced under concurrency?',
    back: "Either keep a running count on the coupon's row and guard it with a conditional update, or use a stricter isolation level such as Serializable, which aborts a conflicting transaction that the app must retry.",
  },
  {
    id: 'ch05-fc-17',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'p. 100',
    front:
      'What goes wrong when a sender must both record a change in its database and publish an event about it?',
    back: 'They are two separate steps, and a crash between them leaves either an event announcing something never saved or a saved change that is never announced.',
  },
  {
    id: 'ch05-fc-18',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'p. 100',
    front: 'Transactional outbox',
    back: 'The sender saves each outgoing event to an outbox table inside the same transaction as the data change it describes, so both commit or neither does. A separate relay publishes the events afterward.',
  },
  {
    id: 'ch05-fc-19',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'p. 100',
    front: 'Does a transactional outbox remove the need for idempotent receivers?',
    back: 'No. The relay may crash after publishing an event but before noting that it did, so it can send the same event again.',
  },
  {
    id: 'ch05-fc-20',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 104',
    front: 'Time-of-check to time-of-use race',
    back: 'A program checks what a path points to, later uses the path again, and an attacker swaps the target in between, as in the 2025 runc flaws. In a filesystem, open the file once and act through its descriptor.',
  },
]
