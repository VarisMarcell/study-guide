import type { PracticeProblem } from '../../types'

// Someone Else's Rows: problems (epic #5, story #118). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 10 - Someone Else's Rows" (docs/book/ch10.pdf).
export const problems: PracticeProblem[] = [
  // The incident
  {
    id: 'ch10-pp-01',
    chapter: 'ch10',
    section: 'the-incident',
    bookRef: 'pp. 224–225',
    kind: 'multiple-choice',
    prompt:
      "An attacker sent Azure AD Graph a signed actor token from their own tenant, wrapped in an unsigned impersonation token naming a user in a victim's tenant. What check did Azure AD Graph skip?",
    choices: [
      {
        text: "Whether the actor token's signature was genuine",
        correct: false,
        feedback:
          'No. The actor token really was signed by Microsoft, since the attacker got it legitimately in their own tenant. Checking the signature would have passed.',
      },
      {
        text: "Whether the user named in the impersonation token belonged to the actor token's tenant",
        correct: true,
        feedback:
          "Right. An actor token is only meant to act for users in the tenant it was issued for. Azure AD Graph never compared the two tenants, so it handled the request as the victim's user.",
      },
      {
        text: 'Whether the actor token had passed its 24-hour expiry',
        correct: false,
        feedback:
          'No. The attacker could use a fresh token. The 24-hour lifetime made the token harder to stop, but expiry was not the missing check.',
      },
      {
        text: "Whether the request met the victim tenant's Conditional Access rules",
        correct: false,
        feedback:
          'No. Conditional Access never ran because no sign-in took place, but those rules check sign-ins, not tokens. The missing comparison was between the two tenants.',
      },
    ],
  },

  // Tenant isolation
  {
    id: 'ch10-pp-02',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'pp. 227–228',
    kind: 'multiple-choice',
    prompt:
      'Priya signs in to the booking service as user 77 at clinic 12. She then asks for appointment 5002, which belongs to clinic 31. Which question decides whether she gets it?',
    choices: [
      {
        text: 'Authentication: is this really user 77?',
        correct: false,
        feedback:
          'No. That question was already answered when she signed in, and the answer was yes. Knowing who she is does not say which records she may read.',
      },
      {
        text: 'Authorization: may user 77 read this particular record?',
        correct: true,
        feedback:
          'Right. Authorization decides whether this person may take this action on this record. The answer is no, because 5002 belongs to clinic 31.',
      },
      {
        text: 'Neither: any signed-in clinic user may read any appointment',
        correct: false,
        feedback:
          'No. That is exactly the mistake the chapter warns about. All 400 clinics share the same tables, so a signed-in user must still be checked against the row they reach.',
      },
    ],
  },
  {
    id: 'ch10-pp-03',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'pp. 233–234',
    kind: 'multiple-choice',
    prompt:
      "Priya's verified token says `clinic_id: 12`. She sends `GET /clinics/31/appointments`. What should the booking service do?",
    choices: [
      {
        text: 'Run the query for clinic 31, since that is the clinic in the URL',
        correct: false,
        feedback:
          'No. The 31 is just something she typed. Taking the clinic from the URL lets anyone reach any clinic by editing it.',
      },
      {
        text: 'Answer 403 Forbidden before running any query',
        correct: true,
        feedback:
          'Right. The clinic comes only from the verified token. The URL asks for 31, the token says 12, so the service refuses and runs no query.',
      },
      {
        text: 'Ignore the URL and return clinic 12’s appointments instead',
        correct: false,
        feedback:
          'No. The book has the service refuse a request whose clinic does not match the token, rather than quietly answer a different question than the one asked.',
      },
    ],
  },
  {
    id: 'ch10-pp-04',
    chapter: 'ch10',
    section: 'tenant-isolation',
    bookRef: 'p. 238',
    kind: 'multiple-choice',
    prompt:
      "The `appointments` table has a composite foreign key: `(clinic_id, patient_id)` must match a row's `(clinic_id, id)` in `patients`. What happens when someone inserts an appointment for clinic 12 that points to patient 914, who belongs to clinic 31?",
    choices: [
      {
        text: 'The insert succeeds, since patient 914 exists',
        correct: false,
        feedback:
          'It would with a foreign key on `patient_id` alone. The composite key also compares the clinic, and clinic 12 has no patient 914.',
      },
      {
        text: 'The database refuses it with a foreign-key violation',
        correct: true,
        feedback:
          'Right. The pair (12, 914) matches no patient row, so the database itself stops a reference from crossing between clinics.',
      },
      {
        text: "The database changes the appointment's clinic to 31 to match the patient",
        correct: false,
        feedback:
          'No. A foreign key never rewrites data. It either accepts the row or raises an error.',
      },
    ],
  },

  // Object-level checks
  {
    id: 'ch10-pp-05',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'pp. 228–229',
    kind: 'multiple-choice',
    prompt:
      'Before any request reaches `GET /appointments/:id`, the service checks that the caller is a signed-in clinic user. The route then runs `SELECT * FROM appointments WHERE id = $1`. Priya changes the URL from 5001 to 5002 and sees another clinic’s appointment. What is missing?',
    choices: [
      {
        text: 'A stronger sign-in, such as a second factor',
        correct: false,
        feedback:
          'No. Priya really is a signed-in clinic user. A stronger sign-in would only confirm that more firmly.',
      },
      {
        text: 'An object-level check that row 5002 belongs to her clinic',
        correct: true,
        feedback:
          'Right. Whether a request is allowed depends on the record it reaches, not only on the route. OWASP ranks broken object-level authorization first among API risks for 2023.',
      },
      {
        text: 'A rule hiding the link to 5002 in her browser',
        correct: false,
        feedback:
          'No. Hiding a link does nothing against a request sent straight to the server, which is what editing the URL does.',
      },
    ],
  },
  {
    id: 'ch10-pp-06',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'pp. 230–231',
    kind: 'multiple-choice',
    prompt:
      'In CVE-2025-29927, a request carrying a forged `x-middleware-subrequest` header skipped every check in Next.js middleware. Where does the chapter say the check that keeps clinics apart belongs?',
    choices: [
      {
        text: 'In middleware, after upgrading to a fixed Next.js release',
        correct: false,
        feedback:
          'No. Middleware is still worth having to turn bad requests away early, but Vercel itself advised against using it as the only protection for routes.',
      },
      {
        text: 'At a gateway in front of the service',
        correct: false,
        feedback:
          'No. A gateway can be skipped if the service is reachable another way, such as through an internal server that fetches any URL a user gives it.',
      },
      {
        text: 'In the query that reads the rows',
        correct: true,
        feedback:
          'Right. Every request for a row runs that query, so a filter like `WHERE clinic_id = 12` there cannot be skipped by the request.',
      },
    ],
  },
  {
    id: 'ch10-pp-07',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'p. 238',
    kind: 'multiple-choice',
    prompt:
      'The handler now runs `WHERE id = $1 AND clinic_id = $2`, with `$2` from the verified token. Priya (clinic 12) asks for appointment 5002, which belongs to clinic 31. Which answer should she get, and why?',
    choices: [
      {
        text: '403 Forbidden, because she may not read it',
        correct: false,
        feedback:
          'Not here. A 403 would tell her that appointment 5002 exists in some other clinic. For a single record, its existence is worth hiding.',
      },
      {
        text: '404 Not Found, because no row matches both her id and her clinic',
        correct: true,
        feedback:
          'Right. The query finds nothing for clinic 12, and a 404 reveals nothing about whether 5002 exists elsewhere.',
      },
      {
        text: '200 OK with an empty body',
        correct: false,
        feedback:
          'No. The handler in the book returns 404 when no row comes back. A 200 would wrongly say the request succeeded.',
      },
    ],
  },

  // Failing closed
  {
    id: 'ch10-pp-08',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'pp. 231–232',
    kind: 'multiple-choice',
    prompt:
      'A function adds `WHERE clinic_id = $1` only `if (clinicId)`. A nightly reminder job calls it without a clinic. What happens?',
    choices: [
      {
        text: 'It throws an error saying no clinic id was given',
        correct: false,
        feedback:
          'That is what the fail-closed version does. This version just skips the filter when the id is missing.',
      },
      {
        text: 'It returns no rows',
        correct: false,
        feedback:
          'No. With no `WHERE` clause the query has nothing narrowing it down, so it returns rows rather than none.',
      },
      {
        text: 'It returns every appointment from all 400 clinics, with no error',
        correct: true,
        feedback:
          'Right. This check fails open: a missing value lets everything through. The mistake leaks data silently instead of showing up in a log.',
      },
    ],
  },
  {
    id: 'ch10-pp-09',
    chapter: 'ch10',
    section: 'failing-closed',
    bookRef: 'p. 234',
    kind: 'multiple-choice',
    prompt:
      'A token passes every check (signature, algorithm, `iss`, `aud`, `exp`) but has no `clinic_id` claim, because it was issued that way by mistake. What does the booking service do?',
    choices: [
      {
        text: 'Answers 403 Forbidden and runs no query',
        correct: true,
        feedback:
          'Right. A missing clinic means a mistake somewhere, so the service refuses. That is failing closed.',
      },
      {
        text: 'Runs the query without a clinic filter, since the token is otherwise valid',
        correct: false,
        feedback:
          'No. That would fail open and could return every clinic’s rows. A valid signature does not make up for the missing clinic.',
      },
      {
        text: 'Uses the clinic id from the URL instead',
        correct: false,
        feedback:
          'No. The clinic comes only from the verified token. Anything in the URL is just what the caller typed.',
      },
    ],
  },

  // Row-level security
  {
    id: 'ch10-pp-10',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 241',
    kind: 'multiple-choice',
    prompt:
      "The `appointments` policy has `USING (clinic_id = current_setting('app.clinic_id')::int)` and the same condition in `WITH CHECK`. With `app.clinic_id` set to 12, Priya tries to insert an appointment for clinic 31. What happens?",
    choices: [
      {
        text: 'The row is silently left out and the insert reports success',
        correct: false,
        feedback:
          'No. Silently leaving rows out is what `USING` does for rows a query reads. Rows being written are tested by `WITH CHECK`.',
      },
      {
        text: 'The insert raises an error',
        correct: true,
        feedback:
          'Right. `WITH CHECK` tests each row a statement writes and raises an error when it fails, so she cannot create a clinic 31 appointment.',
      },
      {
        text: 'The insert succeeds, because policies only filter reads',
        correct: false,
        feedback:
          'No. A policy covers rows a query can see and, through `WITH CHECK`, rows it writes.',
      },
    ],
  },
  {
    id: 'ch10-pp-11',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'pp. 241–242',
    kind: 'multiple-choice',
    prompt:
      'Row-level security with a clinic policy is on for every table. The service connects as `booking_app`, which is not a superuser and has no `BYPASSRLS`, but it has been granted the owner role `booking_owner`. `FORCE ROW LEVEL SECURITY` is off. What does `booking_app` see?',
    choices: [
      {
        text: 'Only the clinic set in `app.clinic_id`',
        correct: false,
        feedback:
          'No. A member of the owning role inherits its rights, and without `FORCE` the owner skips the policies.',
      },
      {
        text: 'No rows at all',
        correct: false,
        feedback:
          'No. Hiding every row is what happens to a role the policy applies to when no policy exists yet. This role skips the policy instead.',
      },
      {
        text: 'Every clinic’s rows',
        correct: true,
        feedback:
          'Right. It acts as the owner, and the owner skips the policies unless `FORCE ROW LEVEL SECURITY` is on. The service should use a role that neither owns the tables nor belongs to the owning role.',
      },
    ],
  },
  {
    id: 'ch10-pp-12',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'p. 243',
    kind: 'multiple-choice',
    prompt:
      "The service pools its database connections. Request A sets clinic 31 with a plain `SET app.clinic_id = '31'` and finishes. Request B borrows the same connection and sets no clinic. The pool does not reset connections. What does B's query get?",
    choices: [
      {
        text: "Clinic 31's rows, left over from request A",
        correct: true,
        feedback:
          'Right. A plain `SET` keeps its value on the connection after the transaction commits, so B inherits clinic 31.',
      },
      {
        text: 'An error, because no clinic is set',
        correct: false,
        feedback:
          'That is what happens if A used `SET LOCAL` or `set_config(..., true)`, which end with the transaction. A plain `SET` outlives it.',
      },
      {
        text: "Every clinic's rows",
        correct: false,
        feedback:
          'No. The policy still applies. It just compares rows with the clinic A left behind, which is 31.',
      },
    ],
  },

  // Isolation tests
  {
    id: 'ch10-pp-13',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'pp. 247, 249',
    kind: 'multiple-choice',
    prompt:
      "A test signs in as Priya and checks that today's list is exactly appointments 5001 and 5003. The test database holds only clinic 12. The handler has no clinic filter. What does the test show?",
    choices: [
      {
        text: 'It fails, catching the missing filter',
        correct: false,
        feedback:
          'No. With only clinic 12 in the data there are no other rows to leak, so the unfiltered handler returns exactly 5001 and 5003.',
      },
      {
        text: 'It passes, and the bug goes unnoticed',
        correct: true,
        feedback:
          'Right. A test against one clinic passes whether or not the filter works. The isolation test database must hold at least two clinics.',
      },
      {
        text: 'It errors, because the handler cannot run without a filter',
        correct: false,
        feedback:
          'No. A query with no `WHERE` clause runs fine. It just returns every row it can see.',
      },
    ],
  },
  {
    id: 'ch10-pp-14',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'p. 248',
    kind: 'multiple-choice',
    prompt:
      'An isolation test with two clinics passes. Which setup would make that pass meaningless?',
    choices: [
      {
        text: 'The route under test connects to the database as a superuser',
        correct: true,
        feedback:
          'Right. A superuser, a `BYPASSRLS` role or a table owner without `FORCE` skips the policies. The test must use the same role as production.',
      },
      {
        text: 'The test also reads Priya’s own appointment 5001 and expects 200',
        correct: false,
        feedback:
          'No. That step is useful: it proves the route answers at all, so the 404s for clinic 31 mean something.',
      },
      {
        text: 'The test runs automatically on every change',
        correct: false,
        feedback:
          'No. That is where the book wants it, so a handler missing the filter fails before it is merged.',
      },
    ],
  },
  {
    id: 'ch10-pp-15',
    chapter: 'ch10',
    section: 'isolation-tests',
    bookRef: 'pp. 250–251',
    kind: 'multiple-choice',
    prompt:
      'The `appointments` table already has a clinic policy, so a new handler with no clinic filter still passes the isolation test. How does the book make the test catch the missing filter?',
    choices: [
      {
        text: 'Add a line to `CLAUDE.md` saying every handler must filter by clinic',
        correct: false,
        feedback:
          'No. Claude Code treats `CLAUDE.md` as guidance it might not follow, and a line there does not change what the test can detect.',
      },
      {
        text: 'Also run the test against a second test database with row-level security turned off on purpose',
        correct: true,
        feedback:
          'Right. There the unfiltered handler returns clinic 31’s 5002 and 5004, so the test fails until the filter is added.',
      },
      {
        text: 'Delete the policy from the production database',
        correct: false,
        feedback:
          'No. The policy is protection worth keeping. Only a separate test database leaves it off, and on purpose.',
      },
    ],
  },
]
