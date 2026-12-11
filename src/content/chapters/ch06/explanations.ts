import type { Explanation } from '../../types'

// Three of Five: explanations (epic #3). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 6 - Three of Five" (docs/book/ch06.pdf).
export const explanations: Explanation[] = [
  {
    id: 'ch06-ex-01',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'pp. 116–117',
    title: 'The CAP theorem',
    body: `CAP names three properties a cluster would like to have when some of its computers stop answering:

- **Consistency (C):** every read returns the most recent completed change, as if there were only one up-to-date copy.
- **Availability (A):** every request that reaches a working computer gets an answer that is not an error. A server that is running but replies "try again later" to everything is up, but it is not available.
- **Partition tolerance (P):** the system is built for a network that can split, so that some computers are still running but can't reach the others. That split is a **partition**.

During a partition, a computer that can't check with the others has two options. It can answer from its own copy, which may be missing changes made on the other side, and give up consistency. Or it can refuse until it can check again, and give up availability. CAP says no design avoids this choice. No network can promise never to split, so leaving out P isn't an option. The real decision is what the system does while the network is split.`,
  },
  {
    id: 'ch06-ex-02',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'p. 117',
    title: 'Why "pick two of three" is misleading',
    body: `CAP is often summed up as "pick any two of three." Eric Brewer, who proposed the theorem in 2000, later called that summary misleading. Networks split only rarely, and while the network is whole a system doesn't have to give up consistency or availability at all.

Even during a split, the choice isn't all-or-nothing for the whole cluster. A Raft cluster keeps serving on the side that still holds a majority, and only the smaller side refuses requests.

**Coinbase, May 2026:** after three of its five matching-engine computers were deleted, the two that remained couldn't tell "three computers failed" from "three computers cut off but still running." If they had kept accepting orders while the other three were still alive, one open order could have been filled twice, once on each side. Because Raft needs a majority for every change, the two stayed up but refused every order. They kept **consistency** and gave up **availability**.`,
  },
  {
    id: 'ch06-ex-03',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'pp. 120–122',
    title: 'PACELC: consistency costs time even when nothing is broken',
    body: `Daniel Abadi extended CAP into **PACELC** in a 2012 paper. It asks two questions:

1. If there is a **P**artition, does the system favor **A**vailability or **C**onsistency?
2. **E**lse, when the network is whole, does it favor **L**atency (how long a request takes to get an answer) or **C**onsistency?

The second question is the one CAP leaves out: keeping copies consistent costs time on every request, not just during failures. Coinbase's matching engine waits for three of five computers to save each change, so it chose consistency both times, paying with a little latency on every trade.

Where you put the copies is a further tradeoff that neither CAP nor PACELC names:

- **One building** (Coinbase's choice): consistent and fast, but one building failure stops all five.
- **Spread across zones:** consistent and survives losing a zone, but every change waits a few milliseconds for another zone.
- **A far-away copy the home site doesn't wait for:** fast and survives losing a building, but switching to it can leave the newest writes behind. GitHub hit this in October 2018: after a 43-second network break, its Raft-based failover tool moved the main databases to the West Coast, while the East Coast still held writes that had never been copied there (954 in one busy cluster). Reconciling them left the service degraded for 24 hours and 11 minutes.`,
  },
  {
    id: 'ch06-ex-04',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 110–111',
    title: 'Quorums and why clusters have an odd number of members',
    body: `A **cluster** is a group of computers working together as one system, each keeping its own copy of the data. Under **Raft**, the members elect one **leader**. The leader sends every change to the others, the **followers**, and a change takes effect only once a majority of the members, the leader included, have saved it to disk.

The number of members that must agree before a change takes effect, or before a new leader is chosen, is the **quorum**. Under Raft it is a majority:

- With 5 members the quorum is 3, so the cluster keeps working as long as no more than 2 fail.
- The leader counts toward the majority, so it needs only 2 of its 4 followers to confirm.

Clusters usually have an odd number of members. Going from 3 to 4 members raises the quorum from 2 to 3, so the fourth computer adds cost without letting the cluster survive any more failures.`,
  },
  {
    id: 'ch06-ex-05',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 114–115',
    title: 'Correlated failures: when copies share what fails',
    body: `Extra copies protect against failures that hit one computer at a time, like a worn-out disk or power supply. They don't protect against one cause that takes down several computers at once because they share something: a building, its power, a network or the same program. That is a **correlated failure**.

**Coinbase, May 2026:** Coinbase ran its matching engine on five computers, but deliberately kept all five in one AWS building so messages between them would be fast. When the chillers cooling one data hall failed, racks shut down. About two hours later AWS deleted three of the five virtual machines. The two left were not a majority, so the engine could not accept any order, and the cluster could not repair itself, because Raft adds or removes members only with a majority's agreement.

Shared software is a correlated failure too. Every computer ran the same startup code, which assumed all five original computers could be looked up by address. With three of them gone, no replacement could start until engineers deployed an emergency fix. The quorum came back at 12:06 AM, and trading, deposits and withdrawals were unavailable or degraded for roughly eight hours in all.`,
  },
  {
    id: 'ch06-ex-06',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'p. 115',
    title: 'Spreading a quorum across availability zones',
    body: `AWS divides each region into **availability zones**: one or more data centers with their own power and networking, far enough apart that a fire, flood or power cut at one is unlikely to reach another, yet close enough (at most 60 miles) that a message between zones arrives within a few milliseconds.

How five members are split across zones decides whether a cluster survives losing one:

- **2, 2 and 1 across three zones:** losing any one zone leaves at least 3, so the quorum holds.
- **3 and 2 across two zones:** losing the zone with 3 leaves only 2, so the quorum is lost.

The cost of the 2-2-1 layout is that no zone holds a majority, so every change waits for at least one answer from another zone. Coinbase chose against it, saying its matching engine couldn't tolerate a network hop between zones on every change.`,
  },
  {
    id: 'ch06-ex-07',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 123–124',
    title: 'Check real placement and rehearse losing the quorum',
    body: `**Check where members actually run, not where the plan put them.** A member replaced after a failure can land in a zone that already holds others. A short script can ask the cloud provider where each member runs and fail if losing any single zone would leave fewer than three. Run it at every deployment and on a schedule, and check buildings as well as zones where the provider reports them. (Kubernetes recommends five voting members for its own database in production, spread across at least three zones.)

Google Cloud's Paris region shows why buildings matter. In April 2023, two of the three copies of a regional Spanner database sat in the one building that lost power. They were in different groups of machines, so a check that looked only at those groups would have passed them.

**Rehearse rebuilding a quorum before you need to.** In a test environment, delete three members of a five-member cluster, disks included, and time how long it takes to restore the quorum using only the written steps. The members must be **deleted, not just stopped**: a stopped computer keeps its name and disk, so a lookup like Coinbase's still succeeds and the drill hides the flaw. Then confirm the service actually works again, because a cluster can hold a quorum and still fail to serve requests.`,
  },
  {
    id: 'ch06-ex-08',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 126–127',
    title: 'Keeping an agent from breaking the placement rules',
    body: `An agent can write a five-member cluster's configuration in a minute without ever seeing where the computers really run, and the evidence on how well models handle distributed systems is thin. In one 2026 study, six models that scored within 7 points of each other on ordinary bugs ranged from 9.7% to 67.7% on the 31 hardest distributed-system bugs.

So write the team's placement rules where the agent will read them, and enforce them with checks it can't skip:

- A Claude Code **skill** can load the replication rules automatically whenever the agent edits database configuration. But instructions are only advice.
- A **hook** is deterministic. One that runs before the agent edits the cluster configuration can count members per zone in the declared layout and block an edit that couldn't survive losing a zone (for example, one that puts 3 of 5 members in one zone).

The hook sees only the agent's edits and only the declared layout, so the scheduled placement check in the deployment pipeline is still the real gate.`,
  },
  {
    id: 'ch06-ex-09',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 117–118',
    title: 'How Raft elects a leader',
    body: `Every change goes through the leader, so a cluster that still has a majority must replace a failed leader quickly.

1. The leader sends each follower a short **heartbeat** at regular intervals to show it is still working.
2. Each follower restarts a countdown, the **election timeout**, whenever a heartbeat arrives.
3. If the countdown runs out, the follower votes for itself and asks the others for their votes.
4. Each member votes at most once per election, for the first follower that asks.
5. A follower with votes from a majority of all members, its own included, becomes leader. In a five-member cluster that takes three votes.

If every follower waited the same time, two could ask at once and split the vote. Raft makes ties rare by giving each follower a **random** wait. In etcd (heartbeat every 100 ms by default, election timeout setting 1,000 ms) the wait falls between 1,000 and 2,000 ms. After a tie, each countdown restarts with a new random length, and whoever runs out first starts the next election.`,
  },
  {
    id: 'ch06-ex-10',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 118–119',
    title: 'Election timeouts can replace the wrong leader',
    body: `Followers learn about the leader only from its heartbeats, which leads to two opposite mistakes:

- **A working leader gets replaced.** If its network connection drops for 2,500 ms, longer than any etcd follower's 2,000 ms maximum wait, while the followers can still reach each other, they hear nothing and elect a new leader.
- **A broken leader is kept.** If the leader's disk slows so badly that saving each change takes a minute, it still sends heartbeats on time, because a heartbeat doesn't wait for the disk. No follower ever starts an election, and the cluster keeps a leader that can accept almost nothing.

A longer timeout only helps with the first mistake. Raising etcd's setting from 1,000 to 5,000 ms would protect a leader through a 2,500 ms silence, but after a real failure the cluster would go 5,000 ms or more without a leader and accept no changes. It does nothing for a stuck leader, which never stops beating.

**Roblox, October 2021:** its Raft-based Consul cluster kept its quorum and could still elect a leader, but its servers were too slow to keep up. A slow leader keeps sending heartbeats, so engineers had to build a way to stop slow servers from staying leader. The outage lasted 73 hours.`,
  },
  {
    id: 'ch06-ex-11',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 119–120',
    title: 'Terms: how a replaced leader finds out',
    body: `A leader that has been replaced may not know it yet. Raft numbers each leader's time in charge with a **term**, and every new election raises the term by one. Every message carries its sender's term, so a leader that sees a higher term than its own knows a newer leader exists and steps down. Because terms only increase, messages from an older term can be recognized and refused.

Raft's designers also warn that a leader answering reads without first confirming it is still the leader may return stale data. Two rules follow for a team running a Raft-based system:

- Keep the election timeout well above the time a normal message takes, so an ordinary delay doesn't start an election.
- Send any read that must be current through a leader that has confirmed its role, which Raft does by having the leader hear back from a majority before it answers.`,
  },
  {
    id: 'ch06-ex-12',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 122–123',
    title: 'Read replicas, lag and eventual consistency',
    body: `Many databases use no quorum at all. One copy, the **primary**, accepts every write. **Read replicas** receive the primary's changes after they happen and answer reads, so reads don't all land on the primary.

Because a replica gets each change a moment after the primary, it can **lag**. The same query run at nearly the same moment on the primary and on a replica can return different answers. PostgreSQL's documentation calls the replica **eventually consistent** with the primary: if changes stop, every copy catches up to the latest value, but nothing promises how soon.

Lag is usually short but grows under load. Amazon Aurora says its replicas usually lag by much less than 100 ms, and by more when many writes arrive at once. During GitHub's 2018 outage, replicas that had fallen hours behind showed users out-of-date data.`,
  },
  {
    id: 'ch06-ex-13',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 122–123',
    title: 'Read-your-writes and monotonic reads',
    body: `Even short lag can show a person something wrong. A student drops a class, reloads the schedule a moment later, and a lagging replica answers with the class still listed.

- **Read-your-writes:** a user who changed something always sees that change afterward. This is the guarantee the student lacked.
- **Monotonic reads:** once a user has seen a value, later reads never show an older one.

Both protect only one user's own view. An advisor opening the same schedule may still see the dropped class. In 1994, researchers at Xerox PARC described the same confusion in a mail system: users changed their password and were told the new one was invalid, because the login reached a server the change hadn't reached yet.

Stale reads do more harm when a program reads them. A permission check that reads a copy which hasn't yet learned a user's access was removed may let that user in.`,
  },
  {
    id: 'ch06-ex-14',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 124–125',
    title: 'Giving users read-your-writes despite lag',
    body: `Sending every read to the primary gives read-your-writes, but then the primary carries the load the replicas were added to share. Better options:

- **A short window.** When a user changes something, note the time (for example, in their session) and send that user's reads to the primary for the next few seconds, say five. The weak point: it works only if the window is longer than the worst lag. If a busy moment leaves a replica eight seconds behind, a reload in the sixth second still shows the old data, and lag grows on busy days like the first day of registration.
- **Read by log position.** The primary's log numbers every change in order, and replicas apply it in that order. If the student's drop was change 5,120, read their schedule only from a replica that has applied change 5,120 or later. Otherwise wait, or read elsewhere.
- **Stick each user to one replica** to get monotonic reads, so they never jump back to an older copy.
- **Measure and alert on lag**, and stop sending reads to a replica that falls too far behind. Amazon RDS reports this as the \`ReplicaLag\` metric.

**Harness, January 2026:** a long-running query left one replica far behind, so customers saved feature-flag changes and then saw the old values. Lag alerts weren't turned on. A few seconds of primary reads wouldn't have been enough here; reading by log position, plus a lag alert, would have.`,
  },
  {
    id: 'ch06-ex-15',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 125–126',
    title: 'Letting the storage service hide its copies',
    body: `For data that must never look stale, a team can use a storage service that coordinates its own copies, so the application can be written as if there were only one copy.

- **Amazon S3**, since December 2020, returns the new data to every read that follows a successful write. Amazon says this came without changes to performance or availability.
- **Google Spanner** makes transactions behave as if they ran one after another, and every read sees the latest completed transaction. Google describes it as indistinguishable, for its users, from a database on a single machine.

The coordination still happens. It just moves inside the service, so the application no longer has to route reads or watch replica lag itself.`,
  },
]
