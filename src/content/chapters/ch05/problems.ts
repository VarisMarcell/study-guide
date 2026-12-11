import type { PracticeProblem } from '../../types'

// Exactly Once: problems (epic #5, story #113). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 05 - Exactly Once".
export const problems: PracticeProblem[] = [
  // At-least-once delivery
  {
    id: 'ch05-pp-01',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'pp. 91–92',
    kind: 'multiple-choice',
    prompt:
      'A sender sends a message over the network and never gets a reply confirming it arrived. The message must not be lost. Why can this lead to duplicates even when nothing is buggy?',
    choices: [
      {
        text: 'The sender cannot tell whether the message or only the reply was lost, so it sends again, and the receiver may get two copies',
        correct: true,
        feedback:
          'Right. Silence looks the same either way. A sender that must not lose the message resends, which gives at-least-once delivery: every message arrives, some more than once.',
      },
      {
        text: 'Networks copy packets on purpose so that at least one gets through',
        correct: false,
        feedback:
          'No. The duplicate comes from the sender resending after a missing reply, not from the network copying messages.',
      },
      {
        text: 'It cannot: without a bug, a message is only ever delivered once',
        correct: false,
        feedback:
          'Not quite. The chapter stresses that a message can arrive twice without any bug at all, just from a lost reply and a retry.',
      },
    ],
  },
  {
    id: 'ch05-pp-02',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'p. 92',
    kind: 'multiple-choice',
    prompt: 'Which of these operations is idempotent?',
    choices: [
      {
        text: 'Adding ten to a stored value',
        correct: false,
        feedback:
          'No. Each repeat adds another ten, so doing it twice has a different effect than doing it once. It behaves like the counter in Figure 5.2.',
      },
      {
        text: 'Starting a rerun of a failed workflow',
        correct: false,
        feedback:
          "No. Every call starts another workflow. That is exactly why each copy of CircleCI's completion event produced another rerun.",
      },
      {
        text: 'Setting a stored value to ten',
        correct: true,
        feedback:
          'Right. However many times you set it to ten, it ends up ten, like a light switch pressed on again. The effect of several runs equals the effect of one.',
      },
      {
        text: 'Crediting a deposit to an account balance',
        correct: false,
        feedback:
          'No. A credit adds money to a balance, so it behaves like the counter. The Kraken brief points out that a deposit must be credited exactly once.',
      },
    ],
  },
  {
    id: 'ch05-pp-03',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'pp. 97–98',
    kind: 'multiple-choice',
    prompt:
      "A receiver takes a message from a queue like Amazon SQS, but its conditional update changes no rows because another receiver holds the claim. The row isn't marked yet. What should it do with its copy of the message?",
    choices: [
      {
        text: 'Delete it, since another receiver is already handling the event',
        correct: false,
        feedback:
          'Not quite. If the claiming receiver dies and every copy has been deleted, no copy is left to come back and take over, so the workflow never gets its rerun.',
      },
      {
        text: 'Leave it on the queue, so it becomes visible again after the visibility timeout and can take over if the claim is abandoned',
        correct: true,
        feedback:
          'Right. A copy left on the queue comes back later; a deleted copy never does. Each receiver should keep its copy until the row is marked.',
      },
      {
        text: 'Start the rerun anyway, in case the claiming receiver has died',
        correct: false,
        feedback:
          'No. A receiver whose update changed no rows has not taken over the claim, so starting a rerun risks a duplicate.',
      },
    ],
  },

  // Idempotency keys
  {
    id: 'ch05-pp-04',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 93',
    kind: 'multiple-choice',
    prompt:
      'A client sends a request with an idempotency key, gets no reply, and sends the same request again with the same key. With Stripe-style idempotency, what does the retry get?',
    choices: [
      {
        text: 'The saved status and body of the first request, without the work being done again',
        correct: true,
        feedback:
          'Right. The receiver records the key with the result of the first request, so a repeat returns that result instead of repeating the work.',
      },
      {
        text: 'An error saying the key was already used',
        correct: false,
        feedback:
          'No. The point of the key is that a retry is safe. Stripe saves the first response and returns it again for repeats.',
      },
      {
        text: 'A fresh result, because the server runs every request it receives',
        correct: false,
        feedback:
          'No. Running the work again is what the key prevents. The receiver looks the key up and answers with the stored result.',
      },
    ],
  },
  {
    id: 'ch05-pp-05',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 94',
    kind: 'multiple-choice',
    prompt:
      'A buggy sender may publish the same event twice and give each copy a different idempotency key. What should the receiver use to recognize the duplicate?',
    choices: [
      {
        text: 'The idempotency key, as usual',
        correct: false,
        feedback:
          'Not here. A unique constraint only catches the second copy if both copies carry the same identifier. Two different keys look like two different requests.',
      },
      {
        text: 'The time the message arrived',
        correct: false,
        feedback:
          'No. Two copies can arrive at different times, and unrelated events can arrive at the same time, so arrival time does not identify an event.',
      },
      {
        text: 'A value that both copies share and no other event has, such as the ID of the workflow run that failed',
        correct: true,
        feedback:
          'Right. The identifier has to be the same on both copies and unique to that event. The failed run’s ID meets both conditions.',
      },
    ],
  },
  {
    id: 'ch05-pp-06',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'p. 99',
    kind: 'multiple-choice',
    prompt:
      'A receiver starts a rerun and then dies before marking its row. Later another receiver takes over the claim. What is the only thing that can stop a second rerun?',
    choices: [
      {
        text: 'A shorter lease limit',
        correct: false,
        feedback:
          'No. The row looks like a claim abandoned before the work began, so a takeover starts a second rerun whatever the limit is.',
      },
      {
        text: "The claim time acting as a fencing token on the receiver's row",
        correct: false,
        feedback:
          'Not quite. The claim time guards only the row. It cannot undo or block a rerun that has already started in another system.',
      },
      {
        text: 'The service that starts reruns, if both requests carry the same idempotency key and the service honors it',
        correct: true,
        feedback:
          'Right. Only that service can refuse the second rerun, and only because both requests carry the same key, such as the failed run’s ID.',
      },
    ],
  },

  // Races
  {
    id: 'ch05-pp-07',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 93',
    kind: 'multiple-choice',
    prompt:
      'A receiver checks an idempotency record for the event ID and, if it finds nothing, starts a rerun and then records the ID. Two copies of the event arrive at the same moment. What can go wrong?',
    choices: [
      {
        text: 'Nothing, because the record catches every duplicate',
        correct: false,
        feedback:
          'Not quite. The record catches a copy that arrives after the first is recorded. Two copies that check at once both see an empty record.',
      },
      {
        text: 'Both copies find nothing, both start a rerun, and the ID ends up recorded twice',
        correct: true,
        feedback:
          'Right. Checking and writing are separate steps, so both copies can check before either writes. Checking for an earlier copy is necessary but not sufficient.',
      },
      {
        text: 'The second copy waits for the first to finish, so only one rerun starts',
        correct: false,
        feedback:
          'No. A plain read does not wait for anything. Waiting only happens when the database itself does the check as part of the write.',
      },
    ],
  },
  {
    id: 'ch05-pp-08',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'pp. 93–94',
    kind: 'multiple-choice',
    prompt:
      "The record of handled events is a table with a unique constraint on its ID column. Copy 1's insert hasn't committed yet when copy 2 inserts the same ID. In PostgreSQL, what happens to copy 2's insert?",
    choices: [
      {
        text: "It waits until copy 1's insert commits or rolls back, then is refused if copy 1 committed and let in if it rolled back",
        correct: true,
        feedback:
          'Right. The database does the check as part of the write, and a provisional row makes the second insert wait for the outcome.',
      },
      {
        text: "It is refused immediately, because copy 1's row is already in the table",
        correct: false,
        feedback:
          "Not quite. Copy 1's row is still provisional. If copy 1 rolled back, the row would vanish, so PostgreSQL waits to see before refusing.",
      },
      {
        text: 'Both inserts succeed, because neither has committed',
        correct: false,
        feedback:
          'No. That is the race a unique constraint exists to prevent. The database never lets two rows with the same ID both commit.',
      },
    ],
  },
  {
    id: 'ch05-pp-09',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 104',
    kind: 'multiple-choice',
    prompt:
      'The runc flaws came from checking which file a path pointed to and later using that path again. What is this kind of race called, and how is it fixed in a filesystem?',
    choices: [
      {
        text: 'A serialization failure, fixed by running at a stricter isolation level',
        correct: false,
        feedback:
          'No. Isolation levels are a database setting. A filesystem path has no transactions to isolate.',
      },
      {
        text: 'Time-of-check to time-of-use, fixed by adding a unique constraint on the path',
        correct: false,
        feedback:
          'Half right. The name is correct, but a filesystem often cannot merge the check into the write the way a database constraint does.',
      },
      {
        text: 'Time-of-check to time-of-use, fixed by opening the file once and doing both steps through its file descriptor',
        correct: true,
        feedback:
          'Right. A descriptor keeps pointing to the same file even if the path is redirected, so the check and the use see the same file.',
      },
    ],
  },

  // Optimistic concurrency (conditional updates, leases, fencing)
  {
    id: 'ch05-pp-10',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 96',
    kind: 'multiple-choice',
    prompt:
      'Two receivers find an old, unmarked claim and both want to take it over. Why should the takeover be a single conditional update instead of reading the claim time first?',
    choices: [
      {
        text: 'Both receivers could read the old claim time before either writes, so both would take over and start two reruns',
        correct: true,
        feedback:
          'Right. Putting the test (unmarked and older than the limit) in the WHERE clause lets the database check it as part of the write.',
      },
      {
        text: 'A unique constraint can check the claim age, but only inside an update',
        correct: false,
        feedback:
          'No. A unique constraint only refuses repeated identifiers. It cannot test whether a claim is old.',
      },
      {
        text: 'Reading the claim time is not allowed inside a transaction',
        correct: false,
        feedback:
          'No. Reading is allowed. The problem is the gap between reading and writing, which another receiver can slip into.',
      },
    ],
  },
  {
    id: 'ch05-pp-11',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'p. 97',
    kind: 'multiple-choice',
    prompt:
      'Under Read Committed in PostgreSQL, two receivers run the takeover update at once. The first commits a new claim time. What happens to the second, and what must its receiver do?',
    choices: [
      {
        text: 'It raises a serialization error, so the receiver retries the transaction',
        correct: false,
        feedback:
          'Not at Read Committed. That error happens at the Serializable level. Here the waiting update simply changes nothing.',
      },
      {
        text: 'It rechecks its condition against the updated row, changes no rows, and the receiver must check the row count and not start a rerun',
        correct: true,
        feedback:
          'Right. The new claim time is too recent, so the condition fails. Changing no rows is not an error, so the receiver has to look at the count.',
      },
      {
        text: 'It overwrites the claim time too, and both receivers start a rerun',
        correct: false,
        feedback:
          'No. The waiting update re-evaluates its WHERE clause after the first commits, and the fresh claim time no longer matches.',
      },
    ],
  },
  {
    id: 'ch05-pp-12',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'pp. 98–99',
    kind: 'multiple-choice',
    prompt:
      'A receiver holding a lease is paused by its garbage collector past the limit, and another receiver takes over. When the paused receiver resumes, how is it stopped from acting on the lost claim?',
    choices: [
      {
        text: 'Its renewals and final mark succeed only if the claim time is still the one it wrote, so they change no rows',
        correct: true,
        feedback:
          'Right. The claim time works like a fencing token: every takeover writes a new one, so a write carrying the old one is refused.',
      },
      {
        text: 'It notices the pause on its own clock and gives up the claim',
        correct: false,
        feedback:
          'No. A paused receiver carries on as if nothing happened and still believes it holds the claim. It cannot detect the pause by itself.',
      },
      {
        text: 'Renewal prevents this, since a working receiver always renews in time',
        correct: false,
        feedback:
          'Not quite. Renewal only helps while nothing stops the receiver. A paused receiver cannot renew, so it can lose the claim without knowing.',
      },
    ],
  },
  {
    id: 'ch05-pp-13',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'pp. 94–95',
    kind: 'multiple-choice',
    prompt:
      "A receiver's insert claiming an event was accepted. It still has to commit the insert and start the rerun, and it might die between the two. Which order does the chapter recommend, and why?",
    choices: [
      {
        text: 'Start the rerun first, so the work is never skipped',
        correct: false,
        feedback:
          'No. If it dies before committing, the insert is rolled back but the rerun keeps going, and the next copy is accepted and starts a second rerun.',
      },
      {
        text: 'Commit first: dying afterward means no rerun, which is milder than a duplicate rerun that uses up credits',
        correct: true,
        feedback:
          'Right. With no rerun the workflow just stays failed, as if reruns were off. A second rerun is itself a duplicate, and the lease covers the no-rerun case.',
      },
      {
        text: 'Order does not matter, because the database rolls back both steps together',
        correct: false,
        feedback:
          'No. Starting a rerun is not a change inside the database, so a rollback cannot undo it.',
      },
    ],
  },

  // The outbox
  {
    id: 'ch05-pp-14',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'p. 100',
    kind: 'multiple-choice',
    prompt:
      'When a workflow fails, the sender records the failure in its database and publishes a completion event. What problem does the transactional outbox solve?',
    choices: [
      {
        text: 'The sender can die between the two steps, leaving a recorded failure with no event or an event for a failure never recorded',
        correct: true,
        feedback:
          'Right. Writing the event into an outbox table in the same transaction as the change means both are committed or neither is.',
      },
      {
        text: 'Receivers can get two copies of the same event',
        correct: false,
        feedback:
          'No. The outbox protects the sender. Receivers can still get duplicates, so they still need to be idempotent.',
      },
      {
        text: 'Two copies of an event can both pass the idempotency check at once',
        correct: false,
        feedback:
          "No. That race is on the receiver's side and is solved with a unique constraint or conditional update.",
      },
    ],
  },
  {
    id: 'ch05-pp-15',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'p. 100',
    kind: 'multiple-choice',
    prompt:
      'A team adds a transactional outbox with a relay that publishes each outbox row. Can its receivers stop worrying about duplicate events?',
    choices: [
      {
        text: 'Yes, because the outbox delivers each event exactly once',
        correct: false,
        feedback:
          'No. The outbox guarantees the change and the event are committed together, not that the event is published once.',
      },
      {
        text: 'Yes, because the relay runs in the same transaction as the change',
        correct: false,
        feedback:
          'No. The relay is a separate process that reads the outbox afterward. Only the event row is written in the same transaction.',
      },
      {
        text: 'No, because the relay can die after publishing an event and before recording that it did, then publish it again',
        correct: true,
        feedback:
          'Right. The relay itself has two steps and can die between them, so receivers still have to be idempotent.',
      },
    ],
  },
]
