import type { PracticeProblem } from '../../types'

// The Contract Is the Architecture: problems (epic #5, story #115). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 7 - The Contract Is the Architecture" (docs/book/ch07.pdf).
export const problems: PracticeProblem[] = [
  // Contract tests
  {
    id: 'ch07-pp-01',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'p. 143',
    kind: 'multiple-choice',
    prompt:
      "A widely used Java method has never returned null, though its documentation never promises that. A new version starts returning null in a rare case, and callers crash. According to Hyrum's Law, what went wrong?",
    choices: [
      {
        text: 'Nothing on the producer side: the documentation never promised it, so the callers broke the contract',
        correct: false,
        feedback:
          "No. Hyrum's Law says that with enough users, what the written contract promises stops mattering. Any behavior callers can observe ends up depended on.",
      },
      {
        text: 'Never returning null had become part of the real contract, because callers could observe it and relied on it',
        correct: true,
        feedback:
          'Right. Once callers stopped checking for null, that behavior joined the unwritten part of the contract, and changing it broke them.',
      },
      {
        text: 'The compiler should have rejected the new version, since its return type changed',
        correct: false,
        feedback:
          'No. The declared type did not change, so no compiler check fails. The broken part of the contract was never written anywhere a tool could check.',
      },
    ],
  },
  {
    id: 'ch07-pp-02',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'pp. 149–150',
    kind: 'multiple-choice',
    prompt:
      'Version 1 of an order API answers GET /orders/1042 with {"order_id": 1042, "total": 59.99}. Which change in version 2 would oasdiff report as breaking for existing clients?',
    choices: [
      {
        text: 'Adding a coupon_code field to the GET /orders/{id} response',
        correct: false,
        feedback:
          'No. A version 1 client still finds order_id and total and can skip a field it does not know. Adding response fields is the kind of change Stripe lists as backward compatible.',
      },
      {
        text: 'Adding an optional coupon_code field that clients may send with POST /orders',
        correct: false,
        feedback:
          'No. An optional field does not change what an old client has to send, so its old requests are still valid.',
      },
      {
        text: 'Requiring a coupon_code in every POST /orders request',
        correct: true,
        feedback:
          'Right. A version 1 client that sends only {"total": 24.50} is now sending an invalid order. oasdiff treats a new required request field as breaking.',
      },
      {
        text: 'Releasing version 2 with no changes to any request or response',
        correct: false,
        feedback:
          'No. With nothing changed, a client written for version 1 keeps working, so there is nothing for oasdiff to report.',
      },
    ],
  },
  {
    id: 'ch07-pp-03',
    chapter: 'ch07',
    section: 'contract-tests',
    bookRef: 'p. 150',
    kind: 'multiple-choice',
    prompt:
      "After the Cloudflare outage, you write a contract test for the proxy's end of the feature-file contract. You feed it a file with 201 features. When should the test pass?",
    choices: [
      {
        text: 'When the proxy loads the file, since a tolerant reader accepts whatever it is given',
        correct: false,
        feedback:
          'No. Loading a file that breaks the 200-feature limit is what went wrong. Tolerance covers fields a reader does not know, not input that breaks a published limit.',
      },
      {
        text: 'When the proxy stops with an error, so that someone notices the bad file',
        correct: false,
        feedback:
          'No. Crashing is what the newer proxy did when it called unwrap, and visitors got 500-range errors.',
      },
      {
        text: 'When the proxy keeps serving and scores every request 0 until a good file arrives',
        correct: false,
        feedback:
          'No. That is what the older proxy did, and rules that blocked low scores turned away ordinary visitors.',
      },
      {
        text: 'Only when the proxy refuses the file and keeps serving with the last good one',
        correct: true,
        feedback:
          'Right. Refusing the file and falling back to the last good one keeps the limit and keeps the proxy running. The same test should cover a file that lists a feature twice.',
      },
    ],
  },

  // Schema evolution
  {
    id: 'ch07-pp-04',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'p. 148',
    kind: 'multiple-choice',
    prompt:
      'In a Protocol Buffers schema, field 3 used to hold an email address. The team removes it and later gives number 3 to a new phone number field. What happens to an old program that reads the new messages?',
    choices: [
      {
        text: 'It treats each phone number as an email address',
        correct: true,
        feedback:
          'Right. The encoded message identifies fields by number, so the old program reads field 3 the way it always has. That is why a removed field’s number must be marked reserved.',
      },
      {
        text: 'It ignores field 3, because it does not recognize the new field’s name',
        correct: false,
        feedback:
          'No. Protocol Buffers matches fields by number, not by name. The old program does recognize number 3, which is the problem.',
      },
      {
        text: 'Nothing: removing a field is always safe in Protocol Buffers',
        correct: false,
        feedback:
          'No. Removing a field is safe once no reader needs it, but only if its number is reserved and never handed to a different field.',
      },
    ],
  },
  {
    id: 'ch07-pp-05',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'p. 149',
    kind: 'multiple-choice',
    prompt:
      'Which schema change can you make without worrying about the readers that already exist?',
    choices: [
      {
        text: "Changing a field's type, say from a number to text",
        correct: false,
        feedback:
          'No. This breaks readers. Even if the format survives, code that expects the old type may not handle the new one.',
      },
      {
        text: 'Renaming a field',
        correct: false,
        feedback:
          'No. It depends on the format. Protocol Buffers matches by number, so a rename may be fine there, but JSON matches by name, so readers looking for the old name lose it.',
      },
      {
        text: 'Adding an optional field',
        correct: true,
        feedback:
          'Right. Existing readers do not know the field, so they ignore it and keep working.',
      },
      {
        text: 'Adding a new value to a fixed list, such as a new order status',
        correct: false,
        feedback:
          'No. It depends on the reader. An old reader may not know the new value and can end up with an empty default.',
      },
    ],
  },
  {
    id: 'ch07-pp-06',
    chapter: 'ch07',
    section: 'schema-evolution',
    bookRef: 'p. 150',
    kind: 'multiple-choice',
    prompt:
      'A phone app update reaches users before the server is upgraded. The new app sends {"total": 24.50, "coupon_code": "SAVE10"} to POST /orders on a server still running version 1. Which property decides whether the order goes through?',
    choices: [
      {
        text: 'Backward compatibility: the new app must still work with old orders',
        correct: false,
        feedback:
          'No. Backward compatibility asks whether a new version works for things built against the old one. Here the old side, the server, is receiving data from the new side.',
      },
      {
        text: 'Forward compatibility: the old server must cope with what the new app sends',
        correct: true,
        feedback:
          'Right. The order works only if the version 1 server ignores coupon_code. A server that rejects unknown fields would refuse it.',
      },
      {
        text: 'Neither: the order always fails until the server is upgraded',
        correct: false,
        feedback:
          'No. A server built to ignore fields it does not know will accept the order. Forward compatibility has to be built into the old side in advance.',
      },
    ],
  },

  // Versioning and sunsets
  {
    id: 'ch07-pp-07',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'p. 151',
    kind: 'multiple-choice',
    prompt:
      'Stripe sets an account’s default API version from its first request. Why does Stripe still recommend that each program send a header such as Stripe-Version: 2026-09-30.endive?',
    choices: [
      {
        text: 'Without the header, every request runs against the newest version',
        correct: false,
        feedback:
          'No. Without it, requests use the account’s default version, which was set by the first request, not the newest one.',
      },
      {
        text: 'The header makes breaking changes impossible',
        correct: false,
        feedback:
          'No. Stripe’s two major releases a year may still contain breaking changes. The header only pins which version the program gets.',
      },
      {
        text: 'Stripe rejects any request that does not name its version',
        correct: false,
        feedback: 'No. Requests without the header still work, using the account default.',
      },
      {
        text: 'So the program does not depend on an account setting that someone could change',
        correct: true,
        feedback:
          'Right. The program names the version it was written against, so a change to the account’s default cannot change the shapes it receives.',
      },
    ],
  },
  {
    id: 'ch07-pp-08',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'pp. 151–152',
    kind: 'multiple-choice',
    prompt:
      'An API response carries Deprecation: @1688169599 and Sunset: Sat, 31 Dec 2018 23:59:59 GMT. What do the two headers tell the client?',
    choices: [
      {
        text: 'Deprecation: the resource has already stopped working. Sunset: when it will come back',
        correct: false,
        feedback:
          'No. A deprecated resource still works. Sunset is the time after which it is expected to stop answering, not to return.',
      },
      {
        text: 'Deprecation: still works, but build nothing new on it. Sunset: expect it to stop answering after this time',
        correct: true,
        feedback:
          'Right. Deprecation does not change how the resource behaves, and its value counts seconds since 1970. Sunset gives an ordinary date for when it goes away.',
      },
      {
        text: 'Both say the same thing, written in two different date formats',
        correct: false,
        feedback:
          'No. The formats differ, but so do the meanings: one warns not to build on the resource, and the other says when it will stop answering.',
      },
    ],
  },
  {
    id: 'ch07-pp-09',
    chapter: 'ch07',
    section: 'versioning-sunsets',
    bookRef: 'p. 152',
    kind: 'multiple-choice',
    prompt: 'What should a client do about the Deprecation and Sunset headers?',
    choices: [
      {
        text: 'Check every response for both headers and log a warning for its team when either appears',
        correct: true,
        feedback:
          'Right. A client that ignores both may find the resource gone one day with no warning.',
      },
      {
        text: 'Stop calling the resource as soon as it sees a Deprecation header',
        correct: false,
        feedback:
          'No. A deprecated resource still works. The header is a warning to plan a move, not a signal to stop right away.',
      },
      {
        text: 'Nothing: the server keeps old versions running for as long as clients use them',
        correct: false,
        feedback:
          'No. Versions keep old clients working for a while, but an interface can still be retired. That is what the Sunset header warns about.',
      },
    ],
  },

  // Tolerant readers
  {
    id: 'ch07-pp-10',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'pp. 146, 152',
    kind: 'multiple-choice',
    prompt:
      'A handler for Stripe events was written to recognize payment_intent.succeeded and payment_intent.payment_failed. Stripe later starts sending a new event type. What should a tolerant reader do with it?',
    choices: [
      {
        text: 'Return an error so that Stripe stops sending the new type',
        correct: false,
        feedback:
          'No. Stripe lists new event types as a backward-compatible change and tells customers to handle them gracefully. Rejecting them breaks a handler that should keep working.',
      },
      {
        text: 'Treat it as payment_intent.payment_failed, the safer guess',
        correct: false,
        feedback:
          'No. Guessing what an unknown event means turns it into a wrong answer. A tolerant reader takes only what it needs.',
      },
      {
        text: 'Skip it and keep handling the types it knows',
        correct: true,
        feedback:
          'Right. A tolerant reader takes the data it needs and ignores the rest, so the producer can add event types without breaking it.',
      },
    ],
  },
  {
    id: 'ch07-pp-11',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'p. 152',
    kind: 'multiple-choice',
    prompt:
      'A tolerant reader receives a feature file that lists more than the published limit of 200 features. Following the Internet Architecture Board’s 2023 argument, what should it do?',
    choices: [
      {
        text: 'Accept it quietly. Being liberal in what you accept means taking whatever arrives',
        correct: false,
        feedback:
          'No. The IAB argued that silently accepting input a specification forbids is almost always wrong, because it hides the problem.',
      },
      {
        text: 'Refuse the file, report that it did, and keep working with the last good file',
        correct: true,
        feedback:
          'Right. Tolerance stops at the contract. Skipping an unknown field is fine, but a file that breaks a published limit should be turned away, loudly.',
      },
      {
        text: 'Load only the first 200 features and drop the rest without saying anything',
        correct: false,
        feedback:
          'No. That is still silently accepting forbidden input, and the model would run on a set of features nobody chose.',
      },
      {
        text: 'Crash, so the bad file cannot do any damage',
        correct: false,
        feedback:
          'No. Crashing is what the newer Rust proxy did, and it sent errors to visitors across the network.',
      },
    ],
  },
  {
    id: 'ch07-pp-12',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'p. 145',
    kind: 'multiple-choice',
    prompt:
      'Cloudflare\'s older proxy gave every request a bot score of 0, which its documentation defines as "not evaluated." Why did sites end up blocking their own visitors?',
    choices: [
      {
        text: 'A score of 0 tells sites to block everything until Bot Management recovers',
        correct: false,
        feedback:
          'No. The documentation says 0 means the request was not evaluated. It is not an instruction to block.',
      },
      {
        text: 'The older proxy crashed and returned 500-range errors',
        correct: false,
        feedback:
          'No. The newer proxy crashed. The older one kept serving, which is how the 0 scores reached the sites’ rules.',
      },
      {
        text: 'The sentinel 0 sat just below the real scores, so a rule blocking scores below 30 read it as the strongest sign of a bot',
        correct: true,
        feedback:
          'Right. A value meaning "no answer" should never look like a real answer to the code that reads it. This one looked like the lowest score of all.',
      },
    ],
  },

  // The strangler fig
  {
    id: 'ch07-pp-13',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'p. 153',
    kind: 'multiple-choice',
    prompt:
      'A team replaces an old system using the strangler fig. What does the facade in front of the two systems do?',
    choices: [
      {
        text: 'It receives every request and sends each one to whichever system now owns that feature',
        correct: true,
        feedback:
          'Right. Customers keep using one interface and do not know a migration is under way, while features move to the new system one at a time.',
      },
      {
        text: 'It copies every request to both systems and compares their answers',
        correct: false,
        feedback:
          'No. The book describes a facade that routes each request to one system or the other, not one that runs both.',
      },
      {
        text: 'It switches all traffic from the old system to the new one on a single cutover date',
        correct: false,
        feedback:
          'No. The point of the strangler fig is to avoid a big switch. The new system takes over one feature at a time.',
      },
    ],
  },
  {
    id: 'ch07-pp-14',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'p. 153',
    kind: 'multiple-choice',
    prompt:
      'A new course registration app depends on an old student records system that stores semesters as codes like 202610 and status as one letter, like E. Where should 202610 become "Fall 2026" and E become "enrolled"?',
    choices: [
      {
        text: 'In each part of the app that reads a student record',
        correct: false,
        feedback:
          'No. Then the old format spreads through the whole app, and a change to the old system means changes everywhere.',
      },
      {
        text: 'In the old records system, which should be rewritten to use the new terms first',
        correct: false,
        feedback:
          'No. The situation is an old system whose contract the new program cannot change.',
      },
      {
        text: 'In the browser, just before the values are shown to the student',
        correct: false,
        feedback:
          'No. The rest of the app would still pass around the old codes. The goal is that only one small part ever sees them.',
      },
      {
        text: 'In an anti-corruption layer between the two systems',
        correct: true,
        feedback:
          'Right. The layer translates the old system’s terms into the app’s own, so only it knows the old format, and only it changes when the old system does.',
      },
    ],
  },
  {
    id: 'ch07-pp-15',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'p. 153',
    kind: 'multiple-choice',
    prompt:
      "Fowler's original 2004 strangler fig article warns that even old bugs often need to be added to the rewritten system. Why?",
    choices: [
      {
        text: 'Customers have come to depend on that behavior, and the contract they see has to hold still during the migration',
        correct: true,
        feedback:
          "Right. This is what Hyrum's Law predicts: any behavior users can observe, bugs included, ends up depended on.",
      },
      {
        text: 'Fixing bugs is out of scope until the old system is fully switched off',
        correct: false,
        feedback:
          'No. The reason is not scheduling. Users rely on the bug’s behavior, so removing it would change the contract they see.',
      },
      {
        text: 'The facade cannot route requests to a system that behaves differently',
        correct: false,
        feedback:
          'No. The facade only routes requests. The concern is the customers behind it, who would notice the difference.',
      },
    ],
  },
]
