import type { Explanation } from '../../types'

// What You Keep Can Hurt You: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch09-ex-01',
    chapter: 'ch09',
    section: 'the-incident',
    bookRef: 'Ch 9, pp. 194–196 (Figures 9.1, 9.2)',
    title: 'The AT&T vendor breach: data that should already have been gone',
    body: `**The setup.** AT&T reported 241.5 million wireless subscribers in 2023. Between 2015 and 2017 it gave customer data to a company the FCC calls **Vendor X**, which made personalized videos (for example, one explaining a customer's monthly bill). AT&T's contract was with **Supplier 1**, which subcontracted the work to Vendor X. Both contracts required the two companies to get rid of the data (delete, destroy or hand back) when the agreement ended or the work no longer needed it.

**What went wrong.** By AT&T's own account the data should have been destroyed in **2017 or 2018**. AT&T reviewed both companies several times from **2016 to 2020**, and each time they said they were destroying data as agreed. In early 2023 the data was still sitting in Vendor X's systems.

**The breach.** Between **January 1 and 8, 2023**, attackers got into Vendor X and copied it:

- records about **8,931,656** AT&T Mobility customers
- for all of them, the number of phone lines on the account
- for about **1%**, also bill balance, payment information and rate plan details
- AT&T reported the breach on **February 7, 2023**

**The settlement (September 2024).** AT&T agreed to pay a **$13 million** civil penalty and agreed to:

- run a security program and check vendors' safeguards more closely
- keep an **inventory** of which customer data each vendor holds
- require vendors to hold data no longer than the work calls for, then destroy or return it
- get **written confirmation** from vendors that data is gone, and **audit itself every year**

The key lesson: the attack happened in 2023, but the **size of the loss was set years earlier**, when nobody deleted data that was past its deadline.`,
  },
  {
    id: 'ch09-ex-02',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'Ch 9, pp. 196–197 (Table 9.1, Figure 9.3)',
    title: 'Why never deleting makes every breach bigger',
    body: `The chapter's running example is a campus **recreation center** that charges members **$25 a month** by automatic bank withdrawal. It has three tables:

- \`members\`: \`id\`, \`email\`, \`bank_account\`, \`joined_on\`, \`left_on\` (\`NULL\` means still a member)
- \`checkins\`: \`member_id\`, \`scanned_at\`, one row per card scan at the door
- \`payments\`: one row per monthly withdrawal

Assume **3,000** people join each year and each stays **two years**. Then about **6,000** people are current members at any time. But if the center never deletes anything:

- **After 10 years**: Bank accounts in the table: 30,000; Belonging to former members: 24,000

So by Year 10, **four out of five** stored bank accounts belong to people who already left. An attacker who copies the table then gets **five times** as many accounts as the center actually needs to collect next month's dues.

This is what **retention as blast radius** means: data you keep but no longer need adds nothing for you, yet it all becomes damage when something leaks.`,
  },
  {
    id: 'ch09-ex-03',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'Ch 9, pp. 197–199, 216 (Figure 9.4)',
    title: 'Storage limitation and retention periods: a promise deletes nothing',
    body: `Key terms (from the GDPR, which states the rule plainly; California's privacy law asks for the same thing):

- **Personal data**: any information about a person who can be identified, directly or by combining it with other information. A member's email, bank account, and even a member id the center can look up all count. The total count of 6,000 members does not.
- **Storage limitation**: keep personal data in identifiable form **no longer than its purpose requires**. In practice, that means deleting it or altering it so it can't be tied to a person.
- **Retention period**: how long a kind of data is kept before it is deleted.

The center needs a bank account while collecting dues, plus as long as a member could dispute a withdrawal. If banks allow **13 months** for disputes, the privacy notice promises deletion **13 months after \`left_on\`**.

But a written promise does nothing on its own. Member **1184** left on **May 15, 2024**, so the account should be gone by **June 15, 2025**. With no program scheduled to clear it, the account is still there in **November 2026**, **17 months** late.

**Check the running system, not the document.** A query that counts former members whose \`bank_account IS NOT NULL\` and whose \`left_on\` is more than 13 months ago should return **zero** after each nightly cleanup. Any other number is how many promised deletions didn't happen.

Real example: France's regulator (CNIL) found **more than 15 million** contracts at **Free Mobile** that had ended over five years earlier (about 3 million over ten), even though its privacy policy set retention periods. In January 2026 it fined Free Mobile **€27 million** (and the sister company Free **€15 million**), and gave it six months to delete contracts ended more than ten years earlier (and keep only what accounting requires from more recent ones), at **€50,000 per day** of delay. The retention failure counted against Free Mobile whether or not the attacker had seen those old records.`,
  },
  {
    id: 'ch09-ex-04',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'Ch 9, pp. 199–200, 202–203 (Figures 9.5, 9.8)',
    title: 'Data inventory: you cannot delete a copy you do not know about',
    body: `Clearing \`members.bank_account\` fixes one table. Member 1184's account can still live in at least **six other places**:

- **nightly backups** (one copy per night, all of them)
- a **data warehouse** the analytics team loads weekly
- the **application log**, if it recorded a whole request body
- a **search index** staff use to look people up
- a **support ticket** with a screenshot
- the **payment company's** own records

Each copy has its own owner and retention period, and some sit at another company. The first problem is simply **knowing they exist**: nobody writes a deletion job for a warehouse table nobody knows about.

A **data inventory** is a file stored alongside the code. For each piece of personal data it records where every copy lives, the reason for keeping it and the retention length. The book's example is a YAML file:

- \`members.bank_account\`: purpose "collect monthly dues", copies in backup, warehouse, search index and payment company, delete 13 months after \`left_on\`, deleted by \`jobs/clear_bank_details.py\`
- \`checkins.scanned_at\`: purpose "building occupancy counts", delete 6 months after \`scanned_at\`

Why keep it in the repo instead of a legal document? The GDPR already asks for a record of processing, but a legal record tends to list broad **categories** ("payment details") when a deletion job needs exact **columns**. An inventory in the repo can be checked by a **test** that compares it with the database schema: add \`members.phone\` without an entry and the change cannot merge. Someone still has to add copies in logs, tickets and partner systems **manually**.`,
  },
  {
    id: 'ch09-ex-05',
    chapter: 'ch09',
    section: 'data-inventory',
    bookRef: 'Ch 9, pp. 200, 206–207, 217 (Figure 9.12)',
    title: 'Logs: where data you never meant to keep piles up',
    body: `Logs collect data the team **never planned to store**. A log line that records a whole request, like:

\`POST /members/2291/payment {"bank_account":"000123456789"}\`

writes a bank account into a log store that may be kept for months, read by many engineers and sent to an outside logging vendor. **OWASP's** logging guide lists bank account details, passwords and session values as things that usually shouldn't be logged directly.

**Logging without sensitive data**:

- Log only what you need to trace what happened: \`payment_updated member=2291 status=ok\`.
- The logger writes only fields on an **allowed list**, so a new field such as \`iban\` is left out until someone deliberately adds it.
- A **test** sends a fake account number (\`000999000999\`) and fails if it shows up anywhere in the captured logs. It only catches code paths the test actually runs.
- The member id still identifies someone, so logs still need an inventory entry and a retention period.

**Real example: Meta.** In January 2019 Facebook found user passwords stored as **plain text** in internal systems, even though its login system was designed never to store readable passwords. It expected to notify hundreds of millions of Facebook Lite users, and later found more Instagram passwords in logs. In September 2024 Ireland's regulator fined Meta **€91 million**. Because nobody planned to store those passwords, they had no inventory entry, no retention period and no deletion job. An inventory built only from the list of tables and columns would not have prompted a search for them.`,
  },
  {
    id: 'ch09-ex-06',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'Ch 9, pp. 203–205 (Figures 9.9, 9.10, Table 9.2)',
    title: 'Retention as code: scheduled deletion, partitions and TTLs',
    body: `**Retention as code** means a scheduled program does the deleting, enforcing each retention period.

**Nightly job.** The center's job runs an \`UPDATE\` that sets \`bank_account = NULL\` for members who left more than 13 months ago (skipping fields already empty). It is the counting query turned into an action. The 13 months should come from a config file the inventory also reads. Two safeguards:

- the job **reports how many rows it changed**
- an **alert fires if it hasn't run for two nights**, because a stopped job shows zero deletions, exactly like a job that ran and found nothing

**Partitions for fast-growing tables.** \`checkins\` grows with every scan. If check-ins are kept six months, split the table into **one partition per month** and drop the oldest month in one statement (e.g. \`DROP TABLE checkins_2026_03\`). PostgreSQL's docs note this avoids the cleanup work of a bulk \`DELETE\` of millions of rows.

**Time to live (TTL).** Many stores delete items on their own after a time limit, but "expired" doesn't always mean "gone right now":

- **PostgreSQL table**: When it is really gone: hidden at once; off disk after cleanup and when change-log archives expire; Plan for: drop partitions; list change-log archives in the inventory
- **Redis key with TTL**: When it is really gone: automatically when TTL runs out (e.g. 3,600 s = 1 hour); Plan for: set the TTL on **every write**, since overwriting a key clears it
- **DynamoDB item with TTL**: When it is really gone: typically **within a few days**; Plan for: filter expired items out of reads
- **S3 file with expiry rule**: When it is really gone: at the set age, not always that moment; Plan for: a **second rule** for old versions
- **Elasticsearch document**: When it is really gone: hidden at once; off disk only when files merge (no set time); Plan for: force a merge before the erasure deadline
- **Nightly backup**: When it is really gone: never changed; gone only when the backup expires; Plan for: short backup schedule; replay erasures after a restore

Write down every TTL you rely on in the inventory, and remember that data may linger after its expiry.`,
  },
  {
    id: 'ch09-ex-07',
    chapter: 'ch09',
    section: 'retention-as-code',
    bookRef: 'Ch 9, pp. 205–206 (Figure 9.11)',
    title: 'Keep the totals, drop the rows (and watch small counts)',
    body: `Deleting old rows doesn't mean losing what the business learns from them. Managers want to know how busy the building is each hour. \`checkins\` answers that with about **100,000 rows a month**, each naming a member.

Before dropping March 2026, a monthly job writes totals into a new table:

- \`hourly_visits(hour, visits)\` is filled from the March partition using \`date_trunc('hour', scanned_at)\` (round each scan down to the hour), \`GROUP BY 1\` and \`count(*)\`
- the insert and the \`DROP\` of the partition run in **one transaction**, so if either fails, neither happens

\`hourly_visits\` has a time and a count but **no member id**, so it can be kept as long as it is useful, **as long as no count is small enough to single someone out**:

- A 5 a.m. hour with **1** visit may identify the single member who is always first through the door.
- Pick a minimum count (the book suggests **10**) and merge smaller hours into a larger period or leave them out.
- Apply the rule across **all** published totals. If the center publishes **41** visits from 5–7 a.m. and **40** from 6–7 a.m., anyone can subtract and see that exactly one person came in before 6.`,
  },
  {
    id: 'ch09-ex-08',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'Ch 9, pp. 200–202 (Figures 9.6, 9.7)',
    title: 'Why erasing one person is hard',
    body: `An **erasure** removes one person's data from **every place it lives**, so it is only as fast as its slowest copy.

**Inside one database, transactions help.** A **transaction** is a group of statements that succeed or fail as one. When member **2291** asks to be forgotten, one transaction can empty their email and bank account and delete all **96** check-ins, and undo everything if it fails halfway. It leaves \`payments\` alone, since those are kept for taxes.

**Across systems, nothing does.** No transaction spans the database, cache, search index, warehouse and payment company. If the job clears the database and cache, then crashes before the search index, the member is **half erased**: staff can still find them, and the database has no record that steps were skipped.

**Some systems delay deletion on purpose:**

- Elasticsearch marks a document deleted and removes it from disk only when files merge, which may take a long time in a quiet index.
- A backup keeps everything until the backup itself expires.
- Google Cloud says deleting a customer's data from active systems and then backups can take **about six months**.

**And some data must be kept.** The GDPR's erasure rules make exceptions for data needed to meet a legal obligation or defend a legal claim. In the example, tax rules require keeping each \`payments\` row for **six years**, even after the bank account is deleted. So for each kind of data a design should record a **latest** date to delete it, and where law or a court requires keeping it, an **earliest** date it may be deleted.`,
  },
  {
    id: 'ch09-ex-09',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'Ch 9, pp. 207–208 (Figure 9.13)',
    title: 'The erasure fan-out pattern',
    body: `**Erasure fan-out** splits an erasure into **one task per system** holding a copy and keeps retrying each task until it works. It gives you a record that survives a crash.

How it works (the book's **erasure request 77** for member 2291):

- **database**: status: done; attempts: 1
- **cache**: status: done; attempts: 1
- **search_index**: status: **pending**; attempts: 2
- **warehouse**: status: done; attempts: 1
- **payment_co**: status: done; attempts: 1

- Write the request to an erasure-requests table first, one row per system.
- A **worker per system** deletes its copy and marks its row done. On failure the row stays pending and the next run retries; a worker that **keeps failing raises an alert**.
- A retry that finds **nothing to delete counts as success** (the worker may have deleted before it crashed).
- Delete the **database copy first**, otherwise the next warehouse load could bring the member back.
- The request is finished only when **every row is done**. A final check then searches each system and expects nothing for 2291 except tax-required payment records.
- The final check can't see inside the payment company, so its row is marked done only when that company **confirms in writing**.

**GDPR deadlines** the table should track: erase without undue delay; tell the member what was done within **one month** (extendable by **two more months** if necessary, if the member is told why within the first month); and tell every company the data was shared with unless that is impossible or disproportionate. A processor that just follows the center's instructions (like the search host) deletes when told; the payment company may keep records it needs for its own legal duties.

The finished request keeps the member id, date and systems cleared as **proof**, so the erasure table itself needs an inventory entry and retention period.`,
  },
  {
    id: 'ch09-ex-10',
    chapter: 'ch09',
    section: 'crypto-shredding',
    bookRef: 'Ch 9, pp. 208–210 (Figures 9.14, 9.15, 9.16)',
    title: 'Crypto-shredding, backups and tokens',
    body: `Fan-out works on systems that accept delete requests. A **backup** is a frozen copy nobody edits, so it needs something else.

**Crypto-shredding**: encrypt each person's sensitive fields with **a key of their own**, and erase them by **destroying the key**. If member 2291's key is destroyed on **November 3, 2026**, the encrypted bank account in the **October 20** backup and last week's warehouse export become unreadable, without opening either one. NIST describes a similar idea for whole storage devices, called **cryptographic erase**.

Limits and care points:

- It only covers copies that kept the **encrypted** value. A warehouse load that decrypted the account made a plain copy the key can't reach.
- Restoring a year-old backup of the **key store** would bring the key back. But a key store with **no** backup puts everyone's data one failure from being lost for good. So back it up and keep those backups briefly (the book suggests **seven days**).

**The simpler option: short-lived backups.** Accept that deleted data lives in backups until they expire. The UK regulator accepts this if the data is put **beyond use** (not read or used) and people are told plainly what happens to their data in backups.

**Restores undo erasures.** If last **Tuesday's** backup is restored on **Friday**, everyone erased since Tuesday (like 2291 on Wednesday) comes back, and so do bank accounts the nightly job cleared. The restore procedure must **replay the erasure-requests table and run the nightly job** before the database goes back into use. That table must be kept **outside** the database being restored, and backed up separately.

**Better still, don't store it: tokens.** The payment company can store the account and give the center a **token** (e.g. \`pm_8Hq2Lx\`) that means something only to that company. The center keeps the token plus the **last four digits** for receipts. A leaked table then holds tokens that only work through the center's own payment account, provided the center's secret key for that account is stored away from the database and its backups. This is **data minimization**: collect and keep only the data a purpose needs.`,
  },
  {
    id: 'ch09-ex-11',
    chapter: 'ch09',
    section: 'legal-hold',
    bookRef: 'Ch 9, pp. 211, 218 (Figure 9.17)',
    title: 'Legal hold: stopping deletion on purpose',
    body: `Sometimes a court order, a law or a dispute headed for court means you must hold on to data you would normally delete. So the deletion system needs a deliberate way to **pause**.

A **legal hold** is a written record that pauses deletion of specific data, for a stated reason, until someone lifts it. The record names:

- the data to keep
- the reason
- who may lift it
- a review date

The book's example: member **2950** left 13 months ago but is disputing a withdrawal (dispute **D-114**), so a hold on their bank account (liftable by the billing lead, review date 2027-03-01) makes the nightly job **skip** them while it still clears members 2961 and 2977. In SQL the job's \`WHERE\` clause gains \`AND id NOT IN (SELECT member_id FROM legal_holds)\`, and the counting query skips held members the same way. When the dispute closes and the hold is lifted, the next nightly run clears the field.

**Real example: OpenAI (2025).** In a copyright lawsuit brought by The New York Times, a judge ordered OpenAI on **May 13, 2025** to preserve conversation logs that would otherwise be deleted, including ones users had deleted. OpenAI said it covered ChatGPT Free, Plus, Pro and Team and most API developers, but not Enterprise, Edu or developers with **zero data retention** (whose data it never keeps). An order dated **October 9, 2025** ended the duty for data created after **September 26, 2025**, though data already kept stays preserved, along with accounts the Times flagged. That is about **4.5 months** of conversations kept that would otherwise have been deleted.

In chapter terms it was a legal hold over a whole product. A deletion system must be able to **stop and restart**, and to tell apart which users, data types and dates a hold covers.`,
  },
  {
    id: 'ch09-ex-12',
    chapter: 'ch09',
    section: 'ai-angle',
    bookRef: 'Ch 9, pp. 211–215 (Figures 9.18–9.22)',
    title: 'The AI angle: transcripts, embeddings and trained models are copies too',
    body: `**Agent transcripts.** Claude Code saves each session's transcript (every message and command output) as **plain text** under \`~/.claude/projects/\`. Outside the desktop app they are deleted after **30 days** by default (\`cleanupPeriodDays\`); desktop app sessions have **no limit** by default. If the agent runs \`SELECT * FROM members WHERE id = 2291\` against a copy of production, that bank account now sits on a laptop for a month or more, and a copy also went to the model provider under its own terms. Neither is in the inventory. Working against a database of **fake members** avoids both.

**Keep real data out of reach.** A **deny rule** like \`Read(./.env)\` blocks Claude Code's own file tools and recognized shell commands like \`cat\`. It does **not** stop a Python or Node script that opens the file itself, or \`grep -r\` over a folder. For a limit every process obeys, the docs recommend the **sandbox**, where the operating system blocks access. Or keep production credentials off developer machines entirely.

**Embeddings.** An **embedding** is a list of numbers a model produces from a text, so that texts with close meanings get close lists. These are stored in a **vector store**. Many stores also keep the original text (a plain copy). Even the numbers alone can leak: a **2023** paper recovered **92%** of short passages word for word, and full names from clinical-note embeddings. So treat an embedding as a **copy** of the ticket: list it in the inventory and add a fan-out worker (with pgvector it's an ordinary \`DELETE\`).

**Fine-tuned models have no row to delete.** Researchers extracted names, phone numbers and emails from **GPT-2**, some appearing in only one training document. The only sure way to remove a person is to **retrain without them**; shortcuts can't yet guarantee it. Retraining is cheaper if the model is built from smaller models trained on separate slices. So: strip personal data **before** training, version training sets, and record which models used which data.

**Don't rely on instructions alone.** An agent debugging payments might add \`print(request.get_json())\`, logging a bank account. A \`CLAUDE.md\` line asking it not to is only **context**, not enforced. The fake-account log test must run in **automated checks on every change**, so it fails whether a person or the agent wrote the line.`,
  },
]
