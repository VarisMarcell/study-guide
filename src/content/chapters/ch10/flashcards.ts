import type { FlashCard } from '../../types'

// Someone Else's Rows: flashcards (epic #6). Format: docs/adr/002-content-format.md
// Story #81. Every card was checked against the book; bookRef is the
// printed page where its answer can be found.
export const flashcards: FlashCard[] = [
  {
    id: 'ch10-fc-01',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'p. 227',
    front: 'Multi-tenant system',
    back: 'One running copy of the software and its database serving many customer organizations, each a tenant. In the booking example, 400 clinics share the same tables, told apart only by a clinic id column.',
  },
  {
    id: 'ch10-fc-02',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'p. 224',
    front:
      'What check did Azure AD Graph skip that let an actor token from one Entra ID tenant act in another tenant?',
    back: "It never confirmed that the user named on the unsigned impersonation token belonged to the tenant the signed actor token came from, so an attacker could pose as another tenant's users, even a Global Administrator.",
  },
  {
    id: 'ch10-fc-03',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'p. 234',
    front: 'Blast radius of a credential',
    back: 'Everything a person holding the credential without permission could reach before it stops working. A team sets it through four dials: the tenants, the data and the actions it covers, plus how long it lasts.',
  },
  {
    id: 'ch10-fc-04',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'p. 238',
    front:
      "How does a composite foreign key stop one clinic's appointment from pointing at another clinic's patient?",
    back: "The appointment's clinic id and patient id together must match a patient row's clinic id and id, so the database itself rejects an appointment for clinic 12 that references a clinic 31 patient.",
  },
  {
    id: 'ch10-fc-05',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'p. 228',
    front:
      "Priya at clinic 12 changes a URL from appointment 5001 to 5002 and sees clinic 31's visit. What check was missing?",
    back: 'An object-level authorization check. The route only confirmed she was a signed-in clinic user; nothing verified that the specific row she requested belonged to her clinic.',
  },
  {
    id: 'ch10-fc-06',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'p. 238',
    front:
      "Why should a handler answer 404 Not Found, not 403 Forbidden, when a caller asks for another clinic's record?",
    back: "A 403 would confirm the record exists in some other clinic, and a single record's existence is worth hiding. Adding the caller's clinic to the loading query makes the row simply not found.",
  },
  {
    id: 'ch10-fc-07',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'p. 230',
    front:
      'How did the Next.js flaw CVE-2025-29927 let requests skip permission checks in middleware?',
    back: 'Next.js obeyed its internal x-middleware-subrequest header from anyone. Sending the middleware name five times made it think its loop limit was reached, so the page was served without running middleware at all.',
  },
  {
    id: 'ch10-fc-08',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'p. 245',
    front: 'Central authorization',
    back: 'Keeping every permission rule in a single module that decides whether a given user may take a given action on a given record. Each handler calls it before acting, and list handlers ask it for a query filter.',
  },
  {
    id: 'ch10-fc-09',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 239',
    front: 'Row-level security',
    back: 'A database feature that enforces a policy condition on every row a query reads or writes, so the tenant filter holds whatever code sent the query, including a new handler that forgot it.',
  },
  {
    id: 'ch10-fc-10',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 241',
    front: 'In a PostgreSQL row-level security policy, how do USING and WITH CHECK differ?',
    back: 'USING filters which existing rows a query can see, silently dropping those that fail. WITH CHECK tests each row a statement writes and raises an error on failure, so clinic 12 staff cannot insert a clinic 31 appointment.',
  },
  {
    id: 'ch10-fc-11',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 241',
    front:
      'Which database roles skip PostgreSQL row-level security policies, and how should the service connect?',
    back: "Superusers, roles with BYPASSRLS, and the table owner unless FORCE ROW LEVEL SECURITY is on, plus members inheriting the owner's rights. The service should use a role that is none of these, with FORCE on for every table.",
  },
  {
    id: 'ch10-fc-12',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 243',
    front: 'Why is a plain SET of the clinic setting dangerous with pooled database connections?',
    back: "The value stays on the connection after its transaction commits, so a later request that borrows the connection without setting a clinic sees the earlier clinic's rows. SET LOCAL limits the value to the transaction instead.",
  },
  {
    id: 'ch10-fc-13',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'p. 232',
    front: 'Fail closed versus fail open',
    back: 'A check fails closed if a missing value or an error causes it to refuse the request, and fails open if that same problem lets the request through.',
  },
  {
    id: 'ch10-fc-14',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'p. 232',
    front:
      'An appointment query adds its clinic filter only when a clinic id is passed. What happens when one is missing?',
    back: "The query runs with no WHERE clause and quietly returns every clinic's appointments. The safe version throws an error instead, so the mistake surfaces in a log or page where someone can notice it.",
  },
  {
    id: 'ch10-fc-15',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'p. 234',
    front:
      'What does the booking service do with a verified token lacking a clinic id claim, or a URL naming another clinic?',
    back: 'It answers 403 Forbidden before running any query. The clinic comes only from the verified token, so a clinic number typed into the URL that differs from it is refused without revealing anything.',
  },
  {
    id: 'ch10-fc-16',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'p. 241',
    front:
      'Under the clinic isolation policy, what happens if a query runs with no clinic id set on the connection?',
    back: 'Reading or converting the setting fails, either because it never existed or because it was left as an empty string, so the query errors out and nothing is returned.',
  },
  {
    id: 'ch10-fc-17',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'p. 247',
    front: 'Isolation test, and why must its test database hold two clinics, not one?',
    back: "A test that poses as one tenant and attempts to read or change a different tenant's data. With a single clinic there are no foreign rows to leak, so the test would pass even with the filter missing.",
  },
  {
    id: 'ch10-fc-18',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'p. 248',
    front:
      'Why must the isolation test reach the database through the same role the service uses in production?',
    back: 'A superuser, a BYPASSRLS role or a table owner without FORCE would bypass the policies, letting the test pass regardless of what the policies say.',
  },
  {
    id: 'ch10-fc-19',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'p. 249',
    front:
      'Negative requirement, and why do feature requests and one-clinic tests tend to miss it?',
    back: "A requirement stating what must never happen, such as one clinic seeing another's appointments. A feature request rarely mentions the other clinics, and test data with one clinic has no foreign rows that could leak.",
  },
  {
    id: 'ch10-fc-20',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'p. 250',
    front:
      "Why also run a route's isolation test against a second database with row-level security switched off?",
    back: "With the policy on, a handler missing its clinic filter still passes. In a database where the policy is deliberately off, the unfiltered route returns clinic 31's rows and the test fails, exposing the missing filter.",
  },
]
