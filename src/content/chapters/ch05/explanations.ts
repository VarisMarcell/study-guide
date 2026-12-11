import type { Explanation } from '../../types'

// Exactly Once: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch05-ex-01',
    chapter: 'ch05',
    section: 'the-incident',
    bookRef: 'Ch 5, pp. 90–91 (Figure 5.1)',
    title: 'CircleCI: one failure, many reruns',
    body: `**CircleCI** (founded in San Francisco in 2011) sells a **continuous integration** service: each change a developer pushes to the shared repository kicks off an automatic build and test run. Customers define **jobs**, group them into **workflows**, and can turn on **automatic reruns** so a workflow that failed for a temporary reason is retried without anyone stepping in.

When a workflow finishes, CircleCI publishes a **completion event**. With automatic reruns on, each completion event for a failed workflow starts **one** rerun.

**What went wrong**

- On **December 2, 2025 at 16:20 UTC**, CircleCI deployed a change to the code that computes workflow status. It introduced a **race condition** in how workflows shut down.
- If a workflow failed while several of its jobs were shutting down at the same time, its completion event was published **more than once**.
- Each copy started its own rerun. A rerun is a workflow too, so a rerun that failed the same way could spawn duplicates of its own.
- Engineers first blamed one customer's automation, so the change wasn't rolled back until **14:15 the next day**.

**The damage**

- **38 projects** ended up with **33,135 duplicate workflows**.
- Some pipelines passed **10,000 workflows**, which slowed CircleCI's own APIs until they failed.
- Memory pressure from the extra traffic meant **1,100 jobs** failed to start and **8,000** got stuck partway through cancelling.
- Full recovery came at **22:50 on December 3**. On **December 5**, CircleCI refunded all 38 projects for the credits the duplicates used.

The lesson: starting a rerun is not safe to repeat, and nothing on the receiving side stopped a second copy of the event from doing it again.`,
  },
  {
    id: 'ch05-ex-02',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: 'Ch 5, pp. 91–92 (Figure 5.2)',
    title: 'At-least-once delivery and idempotent operations',
    body: `CircleCI's duplicates came from a bug, but duplicates also happen **with no bug at all**.

A sender usually waits for a reply confirming its message arrived. If no reply comes, it can't tell whether the **message** was lost or only the **reply** was. A sender that must not lose messages sends again, so the receiver may get two copies. That guarantee is **at-least-once delivery**: every message gets through, and some get through more than once.

This is normal, documented behavior:

- **Amazon** warns that standard queues in its queue service may deliver a message more than once.
- **Stripe** warns the same about events it sends to customers' servers.

So the receiver has to be built so a second copy is harmless. An operation is **idempotent** if repeating it leaves things the same as running it a single time.

- **Idempotent**: HTTP \`PUT\` and \`DELETE\`; setting a stored value to 10; pressing a light switch to "on"
- **Not idempotent**: adding 10 to a stored value; starting a rerun; pressing a counter button

In Figure 5.2 the light stays on however many times you press the switch, but the counter goes up on every press. Starting a CircleCI rerun behaves like the **counter**, which is why every copy of the event made another workflow. Amazon's own advice is to design applications to be idempotent.`,
  },
  {
    id: 'ch05-ex-03',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'Ch 5, pp. 93–94',
    title: 'Idempotency keys: remember what you already did',
    body: `For counter-like work you can't make the action itself idempotent, so you make the **receiver** remember.

1. The sender attaches a **unique identifier** to each request.
2. The receiver records that identifier together with what it did.
3. If a later request arrives with the same identifier, the receiver returns the **first result** instead of doing the work again.

Stripe calls this identifier an **idempotency key**. Its API stores the status and body of the first request made with a key, so repeats get the same response. A rerun trigger built this way would start **one** rerun per failure, no matter how many copies of the event arrived.

**Choosing the identifier matters**

- The record only catches a duplicate if **both copies carry the same identifier**. A key works as long as the sender reuses it every time it resends the same request.
- A key also separates a true repeat from a **new request that happens to look identical**, like a customer genuinely buying the same item twice.
- But a sender that publishes an event twice **by mistake** might give each copy a new key. In that case the receiver should identify the event by something **both copies share and no other event has**, such as the ID of the failed workflow run.`,
  },
  {
    id: 'ch05-ex-04',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'Ch 5, pp. 92–94 (Figure 5.3)',
    title: 'Check-then-act races and the unique constraint',
    body: `Looking for an earlier copy is **needed but not enough on its own**. The chapter's focus is two copies arriving **at the same moment**.

**The race (Figure 5.3, top)**

- Copy 1 checks the record: nothing there.
- Copy 2 checks the record: still nothing, because copy 1 hasn't written yet.
- Both start a rerun, and the record ends up with the **same ID twice**.

Stripe's approach to this case is to save **no result** for a request that conflicts with one already executing, so the caller can simply send it again.

**The fix: make check and write one step**

The problem is that checking and writing are separate steps. Put the record in a database table with a **unique constraint** on the ID column, a rule that no two rows may share that value. Now the receiver skips the separate check and just **inserts** a row. The database does the check as part of the write and refuses a duplicate ID (Figure 5.3, bottom: one row per ID).

**What happens mid-flight**

- A new row is **provisional** until the receiver **commits** it. If the receiver dies first, the database rolls the insert back once the connection is gone, and the row disappears.
- In **PostgreSQL**, if a second copy's insert arrives while the first row is still provisional, the second insert **waits**. It is refused if the first commits, and allowed if the first rolls back.`,
  },
  {
    id: 'ch05-ex-05',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'Ch 5, pp. 94–95 (Figures 5.4, 5.5)',
    title: 'Commit the claim first, then do the work',
    body: `After its insert is accepted, the receiver still has **two steps**: commit the insert and start the rerun. It can die between them (Figure 5.4).

- **commit, then start rerun**: If the receiver dies in between: row is committed, rerun never starts; Result: **no rerun**, later copies refused
- **start rerun, then commit**: If the receiver dies in between: insert rolls back, but the rerun keeps going; Result: **two reruns**, next copy accepted

A rollback can't undo the rerun because starting it wasn't a change **inside the database**. "No rerun" is the milder failure (the workflow just stays failed, like having auto-rerun off), while a second rerun is a duplicate that burns customer credits. So: **commit first**.

**What the row means**

- Right after the commit, the row holds only the ID. It says **someone has claimed this work**, nothing more.
- A receiver whose insert is refused assumes the claimer will handle it.
- When the work is done, the claimer **marks** the row as processed, e.g. in a status column.

**Events vs. requests**

- An event's sender doesn't wait for a reply, so processing ends once the rerun has started.
- A request's sender (say, an online store asking a payment service to charge a card) is waiting for the outcome. The receiver should store the **result** and mark the row **in one step**, so a retried request gets the saved answer instead of a second charge, as Stripe does.

Either way, while a row is **unmarked**, nobody can tell whether its receiver is still working, died before the work, or died after it.`,
  },
  {
    id: 'ch05-ex-06',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'Ch 5, pp. 95–98 (Figures 5.5, 5.6)',
    title: 'Leases and the conditional-update takeover',
    body: `An unmarked claim from a receiver that died would block every later copy **forever**, so the claim needs a time limit. A claim that expires is a **lease**.

**Adding the lease**

- Store a **claim time** in the same insert as the ID, using the **database's clock** (receivers' clocks can disagree).
- If a claim is older than the limit and still unmarked, another receiver may treat it as abandoned and **take it over** (Figure 5.5). A processed row is left alone at any age.

**A new race, same fix**

Two refused receivers could both read the old claim time and both take over. So again the database must check **as part of the write**. A unique constraint can't do this, so the takeover is a **conditional update**: an update the database applies only if the row still meets a stated condition at that moment.

\`\`\`sql
UPDATE idempotency_record SET claimed_at = now()
WHERE id = '7e0d'
  AND status IS NULL
  AND claimed_at < now() - interval '5 minutes'
\`\`\`

**How PostgreSQL makes this safe**

- A refused insert raises an error, and PostgreSQL blocks every later step in that **transaction** until you roll back. Alternatively, \`ON CONFLICT DO NOTHING\` skips the duplicate quietly (it reports zero rows added), so the update can run in the same transaction.
- If two updates collide, the second **waits** for the first. If the first commits, PostgreSQL rechecks the waiting update's \`WHERE\` against the new row, finds the claim too recent, and changes **0 rows**. This recheck comes from the default **isolation level**, **Read Committed**.
- Changing zero rows is **not an error**, so each receiver must **check the row count**. Only the one that changed a row commits and starts the rerun.

**Don't throw away your copy.** A receiver that lost should leave its message on the queue until the row is marked. Only a copy that comes back after the limit can trigger a takeover if the claimer dies. Amazon SQS supports this with a **visibility timeout**: a taken message is hidden from others and reappears if it isn't deleted in time. A request has no queue, so its receiver should ask the caller to retry, which is what Stripe does.`,
  },
  {
    id: 'ch05-ex-07',
    chapter: 'ch05',
    section: 'optimistic-concurrency',
    bookRef: 'Ch 5, pp. 98–99 (Figures 5.7, 5.8)',
    title: 'Renewal, pauses, fencing tokens and passing the key along',
    body: `**Picking the limit is a trade-off**

- **Too short:** a receiver that is merely **slow** loses its claim, and both start a rerun.
- **Too long:** after a receiver dies, the failed workflow waits that whole time for its rerun.

The usual answer is **renewal**: while a receiver is still busy, it keeps refreshing its claim time ahead of the deadline, so the limit only has to span one renewal interval (Figure 5.7). SQS offers the same idea by letting a receiver extend a message's visibility timeout.

**When renewal isn't enough**

A receiver can be frozen without knowing it, for example by a **garbage-collection pause**, sometimes lasting minutes. If its claim expires and someone else takes over, the paused receiver wakes up still thinking it owns the claim.

Martin Kleppmann's answer for distributed locks is a **fencing token**: a counter that goes up whenever a lock or claim moves to a new holder, which lets the system reject any write stamped with an older value. Here the **claim time** can serve that role, since every takeover writes a new one:

- Renewals and the final mark succeed only if the claim time is still the one this receiver wrote.
- The database can return the time it wrote in the same statement, and an update that changes 0 rows tells the receiver it has been replaced.

**The limit of the record**

The claim time protects only the **row**. If a receiver starts the rerun and then dies before marking, a takeover will start a second rerun regardless of the limit. Only the **service that starts reruns** can stop that, and only if both requests carry the **same identifier** (e.g. the failed run's ID) as an idempotency key that the service honors (Figure 5.8). If the service accepts no key, a second rerun can be made **rare but not impossible**.`,
  },
  {
    id: 'ch05-ex-08',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'Ch 5, p. 100',
    title: 'Rules across many rows: coupons and Serializable',
    body: `Unique constraints and conditional updates each protect **one row**. Some rules span **many rows**.

**Example:** a coupon allowed **100** redemptions, with each redemption stored as its own row. Two redemptions arriving together can each count **99** rows, and both add the 100th, going over the limit.

Two ways out:

1. **Keep a running count on the coupon's own row**, then enforce the limit with a conditional update on that single row.
2. **Use a stricter isolation level.** PostgreSQL's **Serializable** level makes concurrent transactions behave as if they ran one at a time. When their combined result couldn't have come from any one-at-a-time order, it rolls one back with a **serialization failure**.

The catch with Serializable: the application must be ready to **retry** a failed transaction. If the lease takeover ran at that level, the losing update would get an **error** instead of quietly changing zero rows. Retrying would just find the new claim time, so the receiver can treat that error as "I lost the takeover."`,
  },
  {
    id: 'ch05-ex-09',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: 'Ch 5, pp. 100–101 (Figure 5.9)',
    title: 'The transactional outbox: fixing the sender side',
    body: `Everything so far protects the **receiver**. The **sender** has its own two-step problem: when a workflow fails it must (1) record the failure in its database and (2) publish the completion event, and it can die in between.

- **publish, then commit**: the event announces a failure the database never recorded
- **commit, then publish**: the failure is recorded but no event is ever sent

**The fix: transactional outbox**

- The sender writes the event into an **outbox table** in the **same transaction** as the change it describes, so both are committed or neither is (Figure 5.9: the failed run and its completion event sit together inside one transaction).
- A separate process, the **relay**, reads the outbox and publishes each event.

**It doesn't remove duplicates.** The relay can die after publishing an event but before recording that it did, so it may publish the same event **twice**. The outbox guarantees the event exists if and only if the change does, but **receivers still have to be idempotent**.`,
  },
  {
    id: 'ch05-ex-10',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: 'Ch 5, p. 102',
    title: 'Brief: Kraken credits a deposit that never completed',
    body: `**What happened (June 2024)**

- On **June 9, 2024**, the cryptocurrency exchange **Kraken** got a bug bounty report: certain users could raise their account balance **without completing a deposit**. Kraken traced it to a recent, under-tested change.
- The reporting researcher first credited their own account with **$4**, then shared the flaw with **two colleagues**, who credited much larger amounts and withdrew nearly **$3 million** of Kraken's funds.
- Kraken contained it within **47 minutes** and fixed it within hours. The money was returned on **June 20**, minus a small amount lost to fees.

**In this chapter's terms**

A credit adds to a balance, so like the counter it is **not idempotent**. Each deposit must be credited **exactly once**, which rules out two mistakes:

1. **Crediting a deposit twice.** Prevented by using the deposit's transaction ID as an idempotency key with a unique constraint, so a duplicate notice is credited only once.
2. **Crediting a deposit that never completes.** This was Kraken's flaw, and **no race was involved**. The change credited accounts early on purpose so clients could trade in real time, but the money could also be **withdrawn**.

Once money left the exchange, reversing the credit couldn't get it back, just as rolling back an insert can't stop a rerun that already started. The "commit first" fix would have been to let money leave only after the deposit behind it had completed.`,
  },
  {
    id: 'ch05-ex-11',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'Ch 5, pp. 103–104',
    title: 'Briefs: the single-packet attack and runc',
    body: `Two briefs show the same **check-then-act** race outside a queue receiver.

**The single-packet attack (August 2023)**

- **James Kettle** of **PortSwigger** published a way to make **20 or 30** HTTP/2 requests hit a server at almost the same instant: send most of each request early, hold back a small final piece, then finish them all in **one TCP packet**.
- It worked on every HTTP/2 server he tested and packed requests **4 to 10 times** closer than the older last-byte method. In one test, **30 requests** sent from Melbourne began executing in Dublin within about **1 ms**.
- It's ideal for **limit-overrun** exploits, e.g. two requests both redeeming a single-use gift card before either marks it used. Kettle calls the gap between check and mark the **race window**, often about a millisecond.
- Fix: a unique constraint or conditional update leaves **no window**. An idempotency key **won't help**, because an attacker sends a fresh key each time, so the constraint must be on the **gift card's ID** in a redemptions table (or a conditional update that checks its row count). For limits above one use, apply the coupon approaches.

**runc (November 2025)**

- **runc** is a command-line tool that starts containers (used by Docker, for example). On **November 5, 2025**, its maintainers disclosed **three** flaws (CVE-2025-31133, CVE-2025-52565, CVE-2025-52881), each allowing a **full container breakout**. Fixes shipped in runc **1.2.8**, **1.3.3** and **1.4.0-rc.3**.
- Each was a **time-of-check to time-of-use** race: runc checked what a path pointed to, then used the path later. An attacker could swap in something else in between, e.g. a symbolic link, sometimes redirecting writes to kernel settings under \`/proc\` on the host.
- A filesystem often can't merge check and use like a database can, so the fix is to **open the file once** and do both steps through its **file descriptor**, which keeps pointing at the same file. For example, runc now opens \`/dev/null\`, verifies it really is the null device, and mounts it through that same descriptor.`,
  },
  {
    id: 'ch05-ex-12',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'Ch 5, p. 101',
    title: 'The AI angle: agents and concurrency',
    body: `Evidence on how well language models handle concurrency is **thin**. In a **2026** study, researchers asked **23 models** to write concurrent **Java** programs and checked them with a **model checker**, a tool that tries every possible ordering of the program's threads. Among the concurrency errors found, **race conditions and deadlocks** were the most common, even though those prompts asked for concurrency directly.

A prompt like "write a receiver for this queue" may never mention that two copies can arrive at once, so nothing makes the agent think about it.

What to do:

- Put the rules where the agent reads them **every session**. Claude Code, for instance, reads the project's \`CLAUDE.md\` at the start of each session, and the team shares it through version control. A line there can require every receiver to:
  - claim its event with a **unique constraint**
  - take over or mark a claim only with a **conditional update**
  - pass the event's identifier to any downstream service that does the work
- \`CLAUDE.md\` **guides but doesn't enforce**, so also add a **test** that fires two copies of the same event at the receiver simultaneously, many times, sometimes killing one receiver partway, and **fails if the work ever happens twice**.`,
  },
]
