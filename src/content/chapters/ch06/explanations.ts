import type { Explanation } from '../../types'

// Three of Five: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch06-ex-01',
    chapter: 'ch06',
    section: 'the-incident',
    bookRef: 'Ch 6, pp. 110–114 (Figures 6.2, 6.3)',
    title: 'The incident: Coinbase, May 7, 2026',
    body: `Coinbase's **matching engine** is the program that holds the open buy and sell orders and pairs them into trades. Because nothing can trade while it is down, Coinbase ran it as a **cluster** of five computers, each holding a copy of the orders, kept in sync with the **Raft** algorithm. To keep messages between them fast, all five were deliberately placed in **one building** (an AWS cluster placement group in us-east-1, northern Virginia).

What happened (Eastern time):

- **7:20 PM**: Several chillers cooling one data hall fail at once; the hot racks shut down
- **after that**: AWS's managed Kafka messaging service fails to recover because of an AWS defect; the fee service stops, then price quotes
- **7:48 PM**: Nearly all trading has stopped
- **9:29 PM**: AWS terminates (permanently deletes) three of the five matching-engine computers; two left, **no quorum**
- **12:06 AM**: Quorum restored after an emergency code fix and new computers
- **2:25 AM**: Reopens for cancellations only
- **3:49 AM**: Full trading back (after an auction-mode stage)
- **2:00 PM next day**: Last delayed messages finally clear

Trading, deposits and withdrawals were down or degraded for about **eight hours**.

Recovery was slow because Raft can only change its membership with a majority's agreement, so two survivors can't fix the cluster themselves, and Coinbase had no automated way to move the engine. Worse, the startup code **looked up all five original computers by address and assumed every lookup would work**. Three no longer existed, so no replacement could start until engineers wrote a fix during the outage.`,
  },
  {
    id: 'ch06-ex-02',
    chapter: 'ch06',
    section: 'the-incident',
    bookRef: 'Ch 6, pp. 114–115 (Figure 6.4)',
    title: 'What went wrong: five copies, one shared building',
    body: `Two separate failures stacked up. The messaging bug was in AWS's software, but the quorum loss happened only because Coinbase put all five computers in one building. Even if messaging had worked, losing the quorum alone would have halted trading from 9:29 PM until at least 12:06 AM. Coinbase says each failure was recoverable on its own and that together they made each other worse.

The key idea is the **correlated failure**: one cause takes out several computers at once because they **share something**, such as a building, its power, a network, or a program.

- Five copies protect well against failures **inside one computer** (a worn-out disk, a bad power supply), because those tend to hit one machine at a time.
- They do **not** protect against something all the copies share. The building was shared, so three went down together and the remaining two couldn't form a quorum of three.
- The startup assumption was also a shared flaw: every computer ran the same code, so every replacement hit the same bug.

**Takeaway:** extra copies help only when they don't depend on a common point of failure.`,
  },
  {
    id: 'ch06-ex-03',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'Ch 6, pp. 110–111 (Figure 6.1)',
    title: 'Leaders, followers and the quorum',
    body: `In Raft, the computers in a cluster pick one **leader**. Every change goes to the leader, which forwards it to the others, the **followers**. A change takes effect only after a **majority** of members (the leader included) have saved it to disk.

The **quorum** is the number of members that must agree before a change takes effect or a new leader is chosen. Under Raft it's a majority:

- 5 members → quorum of **3**, so the cluster survives **any 2** failures.
- In Figure 6.1 the leader plus 2 of its 4 followers have saved a new order, so 3 of 5 is reached and the change takes effect even though 2 followers are still saving.

**Why odd sizes?** A fourth member in a cluster of three doesn't help: four members still need three to agree, so they survive no more failures than three do. That's why clusters usually have an odd number of members.

The cost: every change has to wait for messages between the members, so **where the members sit** affects how fast every change is.`,
  },
  {
    id: 'ch06-ex-04',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'Ch 6, pp. 115, 123 (Figure 6.5)',
    title: 'Spreading a quorum across availability zones',
    body: `AWS splits each region into **availability zones**: one or more data centers with their own power and networking, kept far enough apart (but **at most 60 miles**) that a fire, flood or power cut at one is unlikely to hit another, yet close enough that messages between them take only **a few milliseconds**. us-east-1 has **six** zones.

How you split five members across zones decides what you survive:

- **2 + 2 + 1 across three zones**: Lose the biggest zone: 3 remain; Result: quorum holds
- **3 + 2 across two zones**: Lose the biggest zone: 2 remain; Result: quorum lost
- **all 5 in one building**: Lose the biggest zone: all could go; Result: Coinbase's layout; in May 2026 it lost three of five

With 2 + 2 + 1, **no zone holds a majority**, so every change must wait for an answer from another zone. Coinbase rejected that layout because its matching engine couldn't afford a cross-zone network hop on every change.

Kubernetes recommends **five voting members** for its internal database in production, spread over **at least three zones**.`,
  },
  {
    id: 'ch06-ex-05',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'Ch 6, pp. 123–124, 127–128 (Figures 6.12, 6.16; Google Cloud brief)',
    title: 'Checking placement and practicing recovery',
    body: `**Check where members really run, not where the plan says.** A replacement member can land somewhere new, even in a zone that already holds others. A short script can ask the cloud provider for each member's location and **fail if losing any single zone would leave fewer than three**. Run it at every deployment and on a schedule, and check buildings too when the provider reports them.

The Google Cloud brief shows why buildings matter. On April 25, 2023, a fire in one of the three buildings of the europe-west9 (Paris) region forced that building to power down. A regional **Spanner** database meant to keep one copy per building had **2 of its 3 copies** in that building, due to a misconfiguration, so it lost its quorum. The two copies were in different machine groups, so a check that only looked at groups would have passed them.

**Practice rebuilding a quorum.** In a test environment, **delete** three of five members (disks included) and time how long recovery takes, working only from the written steps. **Deleting** matters: a merely stopped computer keeps its name and disk, so a startup lookup like Coinbase's still succeeds and the drill passes while the flaw stays hidden. Also confirm the service actually works once the quorum is back.

**With AI agents:** an agent can edit cluster config without seeing where machines run. Project skills can carry the team's placement rules, but instructions are only advice. A **hook** can block an edit whose declared layout (say, 3 of 5 in one zone) couldn't survive a zone loss. The hook only sees declared layout, so the scheduled placement check remains the real gate.`,
  },
  {
    id: 'ch06-ex-06',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'Ch 6, pp. 116–117 (Figure 6.6)',
    title: 'The CAP theorem: consistency or availability during a split',
    body: `CAP names three properties:

- **Consistency (C):** a read always shows the latest finished change, as though only one copy of the data existed.
- **Availability (A):** a **working** computer always replies to a request with something other than an error. This is stricter than being "up": a server answering everything with "try again later" is up but not available.
- **Partition tolerance (P):** the system is designed to cope with a network that can **split** (a **partition**), leaving running computers unable to reach each other.

During a partition, a computer that can't reach the others must either answer from its own possibly-stale copy (**give up C**) or refuse until it can check again (**give up A**). No network can promise never to split, so P isn't optional; the real choice is **C or A while split**.

"Pick two of three" is a misleading summary, as Eric Brewer (who proposed CAP in **2000**) later said: splits are rare, and when the network is whole you don't have to give up either. A Raft cluster keeps serving on the **majority** side of a split; only the smaller side refuses.

**Coinbase example:** to the two survivors, three dead computers looked exactly like three cut off by a partition. If they had kept trading and the other three were alive, one order could be filled twice. So they refused all orders: **kept consistency, gave up availability**.`,
  },
  {
    id: 'ch06-ex-07',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'Ch 6, pp. 120–122 (Figures 6.9, 6.10)',
    title: 'PACELC: consistency costs latency even when nothing is broken',
    body: `Daniel Abadi extended CAP in a **2012** paper into **PACELC**:

- **If Partition:** trade **A**vailability vs. **C**onsistency.
- **Else** (network whole): trade **L**atency (time for a request to get an answer) vs. **C**onsistency.

Coinbase chose consistency both times: it refused orders without a quorum, and in normal operation it waits for **3 of 5** to save each change, paying a little latency on every trade. Placing all five in a single building recovered most of the lost speed, but it meant one building problem could hit several members at once. That is a further tradeoff that these two models do not cover.

Figure 6.10's three placements, each with a cost:

- **Consistent and fast: all in one building**: one building failure stops all five (Coinbase, 2026)
- **Consistent and survives a zone: 2 + 2 + 1**: every change waits a few ms on another zone
- **Fast and survives a building: far-away standby copied later**: failover can leave recent writes behind

**GitHub, October 2018** shows the third cost. A **43-second** network break led a quorum of its Raft-based **failover** tool to move the main databases to the West Coast. For about **40 minutes** new writes went west, while the East Coast still held **954** un-copied writes in one busy cluster. GitHub chose to keep and reconcile every write, sacrificing availability: service was degraded for **24 hours and 11 minutes**.`,
  },
  {
    id: 'ch06-ex-08',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'Ch 6, pp. 117–118 (Figure 6.7)',
    title: 'How Raft elects a leader: heartbeats and random timeouts',
    body: `Every change flows through the leader, so a cluster that still has a majority must replace a failed leader quickly.

- The leader sends a regular short **heartbeat** message to show it's alive.
- Each follower runs a countdown, the **election timeout**, and restarts it whenever a heartbeat arrives.
- If the countdown runs out, the follower votes for itself and asks the others for votes.
- Each member votes **at most once** per election, for the first follower that asks.
- Winning takes votes from a **majority of all members**, its own included: 3 votes in a five-member cluster.

**Why random timeouts?** The etcd database (which stores Kubernetes's records) defaults to a heartbeat every **100 ms** and an election timeout of **1,000 ms**. If every follower waited exactly 1,000 ms, two could start elections together; in a three-member cluster missing its leader, each would hold just its own vote: a **tie**. So each follower waits a random time, in etcd between **1,000 and 2,000 ms**. Usually one rings first and wins (2 of 3 votes). After a tie, everyone picks a fresh random wait and tries again.`,
  },
  {
    id: 'ch06-ex-09',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'Ch 6, pp. 118–120, 130 (Figure 6.8; Roblox brief)',
    title: 'When elections go wrong, terms, and safe reads',
    body: `Followers judge the leader **only by its heartbeats**, which allows two opposite mistakes:

- **Replacing a working leader.** If a healthy leader's network drops for **2,500 ms** (longer than the 2,000 ms maximum wait) while followers can still reach each other, they elect a new one.
- **Keeping a broken leader.** If the leader's disk is so slow each save takes **a minute**, it still sends heartbeats on time (heartbeats don't wait on the disk), so no election ever starts.

Raising etcd's timeout from 1,000 to **5,000 ms** would protect a leader from a 2,500 ms blip, but after a real failure the cluster would sit **5,000 ms or more with no leader**, accepting no changes. And it does nothing for a stuck leader that keeps beating.

**Terms:** each leader's time in charge gets a number, the **term**, that goes up by one with every election. Messages carry the sender's term, so a deposed leader that sees a higher term knows it has been replaced and steps down.

Two rules for teams running Raft:

1. Set the election timeout **well above** normal message time so ordinary delays don't trigger elections.
2. Send reads that must be current through a leader that has **confirmed it's still leader** by hearing back from a majority; otherwise it may return stale data.

**Roblox, October 2021:** its Consul cluster (five voting Raft servers plus five read servers) still had a quorum and could elect leaders, but the servers were too slow to keep up. The platform was down for **73 hours**. Slow-but-alive leaders kept beating, so engineers had to build a way to stop slow servers from staying leader. Having a quorum is not the same as having a working service.`,
  },
  {
    id: 'ch06-ex-10',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'Ch 6, pp. 122–123 (Figure 6.11)',
    title: 'Read replicas, eventual consistency and stale reads',
    body: `Many databases use **no quorum**. One copy, the **primary**, takes every write. **Read replicas** receive the primary's changes afterward and answer reads, so reads don't all pile onto the primary. Because changes arrive a moment late, replicas **lag**.

- **Eventual consistency:** once writes pause, all copies eventually reach the latest value, but there's **no promise how soon**. PostgreSQL's docs describe replicas this way and warn that the same query on primary and replica at nearly the same time can give different answers.
- Amazon Aurora says its replica lag is usually **well under 100 ms**, but more during bursts of writes. During GitHub's 2018 outage, replicas fell **hours** behind and showed users old data.

**Example (Figure 6.11):** a student drops CPTR-495. The drop is saved on the primary, but a reload answered by a lagging replica still lists the class.

Two per-user guarantees address this:

- **Read-your-writes:** after you change something, you always see your change. (Xerox PARC researchers recalled in **1994** that users who changed passwords were sometimes told the new one was invalid because login hit a server the change hadn't reached.)
- **Monotonic reads:** once you've seen a value, you never see an older one later.

Both cover only **one user's own view**: an advisor opening the same schedule could still see the dropped class. Staleness is worse when a program reads it, e.g. a permission check reading a copy that doesn't yet know access was revoked.`,
  },
  {
    id: 'ch06-ex-11',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'Ch 6, pp. 124–126, 129 (Figures 6.13, 6.14; Harness brief)',
    title: 'Fixing lag: time windows, log positions and monitoring',
    body: `Sending every read to the primary gives read-your-writes but defeats the purpose of replicas. Better options:

**1. A short window.** After a user writes, note the time (e.g. in their session) and send **their** reads to the primary for a few seconds, say **five**. The weak point: it only works if the window is **longer than the worst lag**. If a busy moment leaves a replica **8 seconds** behind, a reload in second six still shows the old data, and a window fine on a quiet day may be too short on the first day of registration.

**2. Read by log position (sturdier).** The primary's **log** numbers every change in order, and replicas apply them in that order. If the drop was change **5,120**, only a replica that has applied 5,120 or later may answer that student. In Figure 6.13, replica A (at **5,122**) can answer; replica B (at **5,117**) must wait or the read goes elsewhere.

**3. Monotonic reads:** keep each user on the **same replica**.

**4. Monitor lag.** Measure each replica's lag, alert when it passes a limit, and stop sending reads to a lagging replica until it catches up. Amazon RDS reports this as the \`ReplicaLag\` metric.

**5. Let the service hide its copies.** Since **December 2020**, Amazon S3 returns new data to every read after a successful write. Google **Spanner** makes transactions behave as if run one at a time, with every read seeing the latest completed one. The coordination still happens, just inside the service.

**Harness, January 22, 2026:** a long-running query left a feature-flag service's replica far behind, so customers' saves succeeded but they saw old values. Lag alerts weren't on (the brief cites **39 minutes** from first status update to resolution). A five-second window wouldn't have helped with lag that large; reading by log position and a lag alert would have.`,
  },
]
