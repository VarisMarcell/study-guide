import type { PracticeProblem } from '../../types'

// Three of Five: problems (epic #5, story #114). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 6 - Three of Five" (docs/book/ch06.pdf).
export const problems: PracticeProblem[] = [
  // CAP and PACELC
  {
    id: 'ch06-pp-01',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'p. 116',
    kind: 'multiple-choice',
    prompt:
      'A network partition cuts one computer off from the rest of its cluster. It keeps answering reads from its own copy of the data, even though that copy may be missing changes made on the other side. Which CAP property has it given up?',
    choices: [
      {
        text: 'Availability',
        correct: false,
        feedback:
          'No. It is still answering every request without an error, which is exactly what availability asks for. Refusing requests until it could check with the others would have given up availability.',
      },
      {
        text: 'Consistency',
        correct: true,
        feedback:
          'Right. Consistency means every read returns the most recent completed change. A copy that may be missing changes from the other side of the split can return old data.',
      },
      {
        text: 'Partition tolerance',
        correct: false,
        feedback:
          "No. Partition tolerance means being designed for a network that can split. Since no network can promise never to split, it isn't something a system gets to drop.",
      },
    ],
  },
  {
    id: 'ch06-pp-02',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'p. 117',
    kind: 'multiple-choice',
    prompt:
      "After AWS deleted three of the five computers running Coinbase's matching engine, the two that remained refused every order. Why didn't they keep trading?",
    choices: [
      {
        text: 'Their own copies of the open orders had been deleted along with the other three computers',
        correct: false,
        feedback:
          'No. The two remaining computers still had their copies. The problem was that they could not get a majority to agree on any change.',
      },
      {
        text: 'Raft automatically shuts down any cluster that has lost a member',
        correct: false,
        feedback:
          'No. A five-member Raft cluster keeps working with one or two members gone. It stops accepting changes only when fewer than three remain.',
      },
      {
        text: 'They could not tell failed computers from cut-off ones, and trading on both sides of a split could fill one order twice',
        correct: true,
        feedback:
          'Right. The other three simply stopped answering. Since a change takes effect only with a majority behind it, the two kept consistency and gave up availability.',
      },
      {
        text: 'They chose availability over consistency, so they paused to resynchronize first',
        correct: false,
        feedback:
          'Backwards. Refusing every order is giving up availability. What they kept was consistency.',
      },
    ],
  },
  {
    id: 'ch06-pp-03',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'p. 120',
    kind: 'multiple-choice',
    prompt:
      "PACELC adds a second question to CAP: what does a system trade when there is **no** partition? For Coinbase's matching engine, which waits for three of five computers to save every change, what is the answer?",
    choices: [
      {
        text: 'It trades availability for latency',
        correct: false,
        feedback:
          'No. Availability against consistency is the tradeoff PACELC describes during a partition. The "else" case, with the network whole, is about latency.',
      },
      {
        text: 'Nothing, because without a partition a system pays no cost for consistency',
        correct: false,
        feedback:
          'No. This is the point PACELC adds to CAP: keeping copies consistent costs time on every request, even when nothing is broken.',
      },
      {
        text: 'It gives up consistency to answer faster',
        correct: false,
        feedback:
          'No. Waiting for a majority to save each change is a choice for consistency, not against it.',
      },
      {
        text: 'It keeps consistency and pays with a little latency on every trade',
        correct: true,
        feedback:
          'Right. Each trade waits for three computers to save the change. Coinbase chose consistency both during a partition and when the network was whole.',
      },
    ],
  },
  {
    id: 'ch06-pp-04',
    chapter: 'ch06',
    section: 'cap-pacelc',
    bookRef: 'p. 117',
    kind: 'multiple-choice',
    prompt:
      'Eric Brewer, who proposed the CAP theorem, later called the summary "pick two of three" misleading. Which statement fits the chapter\'s explanation?',
    choices: [
      {
        text: 'Networks split only rarely, and even during a split a Raft cluster keeps serving on the side with a majority',
        correct: true,
        feedback:
          'Right. While the network is whole there is nothing to give up, and during a split only the smaller side refuses requests.',
      },
      {
        text: 'A well-designed system can keep all three properties at once during a partition',
        correct: false,
        feedback:
          'No. The theorem still holds: during a partition a system has to give up either consistency or availability.',
      },
      {
        text: 'Most systems should give up partition tolerance, since partitions are rare',
        correct: false,
        feedback:
          'No. No network can promise never to split, so leaving out partition tolerance is not a real option.',
      },
    ],
  },

  // Quorums across failure domains
  {
    id: 'ch06-pp-05',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 110–111',
    kind: 'multiple-choice',
    prompt:
      'A team runs a three-member Raft cluster and proposes adding a fourth member for safety. How many failures can the four-member cluster survive?',
    choices: [
      {
        text: 'Two, because it now has two spare members',
        correct: false,
        feedback:
          'No. A majority of four is three, so losing two leaves only two members, which is not a quorum.',
      },
      {
        text: 'One, the same as three members, because the quorum rises from two to three',
        correct: true,
        feedback:
          'Right. The fourth member adds cost without surviving any more failures, which is why clusters usually have an odd number of members.',
      },
      {
        text: 'None, because an even-sized cluster always ties',
        correct: false,
        feedback:
          'No. A four-member cluster still works with one member gone, since three members are a majority. It just survives no more failures than three.',
      },
    ],
  },
  {
    id: 'ch06-pp-06',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'p. 115',
    kind: 'multiple-choice',
    prompt:
      'You must place a five-member Raft cluster across availability zones so it keeps its quorum if any one zone fails. Which layout works?',
    choices: [
      {
        text: 'All five in one zone, in a cluster placement group',
        correct: false,
        feedback:
          "No. That is Coinbase's layout. It is fast, but one zone or building failure takes down all five.",
      },
      {
        text: 'Three in zone a and two in zone b',
        correct: false,
        feedback: 'No. If zone a fails, only two remain, and two of five is not a majority.',
      },
      {
        text: 'Two in zone a, two in zone b and one in zone c',
        correct: true,
        feedback:
          'Right. Losing any one zone leaves at least three. The cost is that no zone holds a majority, so every change waits for an answer from another zone.',
      },
      {
        text: 'Four in zone a and one in zone b',
        correct: false,
        feedback:
          'No. Losing zone a leaves one member. The quorum only survives if no single zone holds three or more of the five.',
      },
    ],
  },
  {
    id: 'ch06-pp-07',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 114–115',
    kind: 'multiple-choice',
    prompt:
      "Coinbase's matching engine ran on five computers, which survive any two failures. Why did the five copies not protect it in May 2026?",
    choices: [
      {
        text: 'All five shared one building, so a single cooling failure reached three of them at once',
        correct: true,
        feedback:
          'Right. That is a correlated failure: one cause takes down several computers because they share something. Extra copies only help when they do not share what fails.',
      },
      {
        text: 'Raft needs all five members to agree on every change',
        correct: false,
        feedback:
          'No. Raft needs a majority, three of five. The cluster kept working until three were gone at once.',
      },
      {
        text: 'Two disks wore out on the same day by coincidence',
        correct: false,
        feedback:
          'No. Independent hardware faults like worn-out disks usually strike one computer at a time, which is what five copies do protect against. The cause here was shared.',
      },
    ],
  },
  {
    id: 'ch06-pp-08',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 123–124',
    kind: 'multiple-choice',
    prompt:
      'A team rehearses losing the quorum of a five-member cluster in a test environment. Why should the drill **delete** three members instead of just stopping them?',
    choices: [
      {
        text: 'Stopping members is not allowed by Raft',
        correct: false,
        feedback:
          'No. Raft has no rule about stopping members. The issue is what a stopped computer still has that a deleted one does not.',
      },
      {
        text: 'Deleting is faster, so the drill finishes sooner',
        correct: false,
        feedback:
          'No. Speed is not the point. The drill is meant to find problems that would block a real recovery.',
      },
      {
        text: 'A stopped computer loses its disk, so there would be nothing left to restore',
        correct: false,
        feedback:
          'Backwards. A stopped computer keeps its disk and its name. That is exactly why stopping is too gentle a test.',
      },
      {
        text: "A stopped computer keeps its name and disk, so a startup lookup like Coinbase's still succeeds and the flaw stays hidden",
        correct: true,
        feedback:
          "Right. Only a deleted computer's name stops answering, which is what blocked Coinbase's recovery.",
      },
    ],
  },

  // Leader election
  {
    id: 'ch06-pp-09',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 117–118',
    kind: 'multiple-choice',
    prompt:
      'Why does Raft give each follower a **random** election timeout (in etcd, between 1,000 and 2,000 ms) instead of the same one?',
    choices: [
      {
        text: 'So the follower with the most up-to-date disk always wins',
        correct: false,
        feedback: 'No. The random wait decides who asks first, not who has the best disk.',
      },
      {
        text: 'So two followers rarely ask for votes at the same moment and split the vote',
        correct: true,
        feedback:
          'Right. With the same timeout, two followers can each vote for themselves and tie. With random waits, one usually asks first and wins.',
      },
      {
        text: 'So heartbeats can be sent less often',
        correct: false,
        feedback:
          'No. The heartbeat interval (100 ms by default in etcd) is a separate setting. The randomness is about elections.',
      },
      {
        text: 'So the old leader has time to step down first',
        correct: false,
        feedback:
          'No. A replaced leader finds out through terms, when it sees a message with a higher term than its own.',
      },
    ],
  },
  {
    id: 'ch06-pp-10',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 118–119',
    kind: 'multiple-choice',
    prompt:
      "An etcd leader's disk slows down so badly that saving each change takes a minute. What do the followers do?",
    choices: [
      {
        text: 'They elect a new leader after their election timeout runs out',
        correct: false,
        feedback:
          'No. The countdown restarts whenever a heartbeat arrives, and the heartbeats keep arriving on time.',
      },
      {
        text: 'They refuse its changes until the disk recovers',
        correct: false,
        feedback:
          "No. Followers judge the leader only by its heartbeats. They don't measure how fast it saves changes.",
      },
      {
        text: 'Nothing: the leader still sends heartbeats on time, because a heartbeat does not wait for the disk',
        correct: true,
        feedback:
          'Right. The cluster keeps a leader that can accept almost nothing new. Roblox hit a version of this in 2021 and had to build a way to keep slow servers from staying leader.',
      },
    ],
  },
  {
    id: 'ch06-pp-11',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'p. 119',
    kind: 'multiple-choice',
    prompt:
      "A team raises etcd's election timeout from 1,000 ms to 5,000 ms so short network drops stop replacing working leaders. What is the cost?",
    choices: [
      {
        text: 'Elections are more likely to end in a tie',
        correct: false,
        feedback:
          'No. Each follower still waits a random time, so ties stay rare. The cost is how long the cluster waits.',
      },
      {
        text: 'After a real leader failure, the cluster goes about 5,000 ms or more without a leader and accepts no changes',
        correct: true,
        feedback:
          'Right. The followers wait just as long before starting an election when the leader is really gone. A longer wait does nothing for a stuck leader either.',
      },
      {
        text: 'The cluster needs a larger quorum',
        correct: false,
        feedback:
          'No. The quorum depends on the number of members, not on the timeout. Five members still need three.',
      },
      {
        text: 'A stuck leader is now replaced more slowly',
        correct: false,
        feedback:
          'Not quite. A stuck leader that keeps sending heartbeats is never replaced, whatever the timeout. The real cost shows up when a leader actually fails.',
      },
    ],
  },
  {
    id: 'ch06-pp-12',
    chapter: 'ch06',
    section: 'leader-election',
    bookRef: 'pp. 119–120',
    kind: 'multiple-choice',
    prompt:
      'A Raft leader was cut off and the other members elected a new leader. When the old leader reconnects, how does it learn it has been replaced?',
    choices: [
      {
        text: 'It sees a message with a higher term than its own, and steps down',
        correct: true,
        feedback:
          "Right. Each election raises the term by one, and every message carries its sender's term, so messages from an older term can be recognized and refused.",
      },
      {
        text: 'Its election timeout runs out',
        correct: false,
        feedback:
          'No. The election timeout is what followers use to decide when to start an election. It does not tell a leader that it was replaced.',
      },
      {
        text: 'The followers stop sending it heartbeats',
        correct: false,
        feedback: 'No. Heartbeats go from the leader to the followers, not the other way.',
      },
    ],
  },

  // Replication lag
  {
    id: 'ch06-pp-13',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 122–123',
    kind: 'multiple-choice',
    prompt:
      'A student drops CPTR-495, reloads the schedule page a moment later, and still sees the class listed because a lagging read replica answered. Which guarantee did the student lack?',
    choices: [
      {
        text: 'Monotonic reads',
        correct: false,
        feedback:
          'Close, but no. Monotonic reads means never seeing an older value after a newer one. The student never saw the drop at all, so the missing guarantee is about seeing their own change.',
      },
      {
        text: 'Eventual consistency',
        correct: false,
        feedback:
          "No. The replica is eventually consistent: if changes stop, it will catch up. That guarantee says nothing about how soon, which is the student's problem.",
      },
      {
        text: 'Read-your-writes',
        correct: true,
        feedback:
          'Right. Read-your-writes means a user who changed something always sees that change afterward. It protects only that user, so an advisor could still see the old schedule.',
      },
      {
        text: 'Partition tolerance',
        correct: false,
        feedback:
          'No. Nothing split the network here. The replica simply received the change a moment after the primary.',
      },
    ],
  },
  {
    id: 'ch06-pp-14',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 124–125',
    kind: 'multiple-choice',
    prompt:
      "After each change, an app sends that user's reads to the primary for five seconds, then back to the replicas. On the first day of registration, a replica falls eight seconds behind. What happens?",
    choices: [
      {
        text: 'Nothing goes wrong, since the primary answers during the window',
        correct: false,
        feedback:
          'Only for the first five seconds. After that, reads go back to the replicas, and this one still lacks the change.',
      },
      {
        text: 'A reload in the sixth second goes to the lagging replica and still shows the old data',
        correct: true,
        feedback:
          'Right. A window works only if it is longer than the worst lag, and lag grows when many writes arrive at once.',
      },
      {
        text: 'The replica refuses reads until it catches up',
        correct: false,
        feedback:
          'No. A replica answers with whatever it has unless the system measures lag and stops sending reads to it. This design does neither.',
      },
    ],
  },
  {
    id: 'ch06-pp-15',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 124–125',
    kind: 'multiple-choice',
    prompt:
      "A student's drop was change 5,120 in the primary's log. Replica A has applied change 5,122 and replica B has applied 5,117. Reading by log position, where can the app read the student's schedule?",
    choices: [
      {
        text: 'From replica B, because it is closer to change 5,120',
        correct: false,
        feedback:
          'No. Replica B has not applied 5,120 yet, so it would still show the dropped class.',
      },
      {
        text: 'From neither replica, only from the primary',
        correct: false,
        feedback:
          'No. The point of reading by log position is to keep reads off the primary when a replica is caught up enough.',
      },
      {
        text: 'From either replica, since both are within a few changes',
        correct: false,
        feedback:
          'No. "Close" is not enough: a replica must have applied the student\'s change itself.',
      },
      {
        text: 'From replica A, because it has applied change 5,120 or later',
        correct: true,
        feedback:
          'Right. Replicas apply the log in order, so A already has the drop. For B the app must wait or read elsewhere.',
      },
    ],
  },
]
