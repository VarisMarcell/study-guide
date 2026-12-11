import type { PracticeProblem } from '../../types'

// Code to Production: problems (epic #5, story #111). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 04 - Code to Production".
export const problems: PracticeProblem[] = [
  // Mutation testing
  {
    id: 'ch04-pp-01',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'p. 55',
    kind: 'multiple-choice',
    prompt:
      'A mutation tool changes the rate quote’s comparison "dim > weight" to "dim >= weight", and every test still passes. What does that tell you?',
    choices: [
      {
        text: 'The mutant was killed, so the comparison is well tested',
        correct: false,
        feedback:
          'Not quite. A mutant is killed only when at least one test fails while it is active. Here nothing failed.',
      },
      {
        text: 'The mutant survived: no test can tell that comparison apart from the original',
        correct: true,
        feedback:
          'Right. A surviving mutant shows a line that can change without any test failing, so no test is really checking that comparison.',
      },
      {
        text: 'The tests never ran that line, so coverage will report it as uncovered',
        correct: false,
        feedback:
          'No. A test can run the line, so coverage counts it as covered, without checking the result. Coverage records what ran, not whether a bug would be caught.',
      },
      {
        text: 'The original code has a bug that the mutant fixed',
        correct: false,
        feedback:
          'Not necessarily. A surviving mutant says the tests are weak at that spot. It does not say which version of the line is correct.',
      },
    ],
  },
  {
    id: 'ch04-pp-02',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'p. 56',
    kind: 'multiple-choice',
    prompt:
      'Mutating every line of a large codebase is too expensive. How did Google make mutation testing practical?',
    choices: [
      {
        text: 'It ran full mutation testing on the whole codebase once a month instead of on every change',
        correct: false,
        feedback:
          'No. Google kept mutation testing on each change but shrank how many mutants it made, so the results could be read in code review.',
      },
      {
        text: 'It made mutants only for the lines a change touched, at most one per line, and suppressed uninteresting ones',
        correct: true,
        feedback:
          'Right. That cut the median for one change from 820 mutants to 7, and reviewers see only the surviving ones, at most seven per file.',
      },
      {
        text: 'It required a 100 percent mutation score before any change could merge',
        correct: false,
        feedback:
          'Not quite. The chapter cites Microsoft advising against chasing 100 percent and focusing on code where an undetected bug would cost the most.',
      },
    ],
  },

  // Property testing
  {
    id: 'ch04-pp-03',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'p. 58',
    kind: 'multiple-choice',
    prompt:
      'In property-based testing, what does the developer write, and what does the library do?',
    choices: [
      {
        text: 'The developer writes input and expected-output pairs, and the library runs them faster',
        correct: false,
        feedback:
          'No. That describes ordinary example-based tests. A property states a rule instead of listing examples.',
      },
      {
        text: 'The library reads the code and writes the rules, and the developer checks them',
        correct: false,
        feedback:
          'Not quite. The developer states the rule. The library only chooses inputs and checks the rule against them.',
      },
      {
        text: 'The developer writes a rule that should hold for every input, and the library generates inputs, checks them and shrinks any failure',
        correct: true,
        feedback:
          'Right. For example, "billable weight is the greater of actual and dimensional weight." The library searches for a package that breaks it and reports a small failing case.',
      },
    ],
  },
  {
    id: 'ch04-pp-04',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'p. 59',
    kind: 'multiple-choice',
    prompt:
      'Why can a property find a bug that a pile of hand-picked (or model-picked) examples misses?',
    choices: [
      {
        text: 'Examples come from the same assumptions that produced the code, so they share its blind spots',
        correct: true,
        feedback:
          "Right. QuickCheck's authors traced the bugs it found to implicit, unjustified assumptions about the input, which the person writing examples also holds.",
      },
      {
        text: 'A property checks every possible input, so nothing can slip through',
        correct: false,
        feedback:
          'No. The library chooses a sample of inputs, including edge cases you might not think of. It does not try every input.',
      },
      {
        text: 'Properties run without the code under test, so they cannot be biased by it',
        correct: false,
        feedback:
          'Not quite. A property still runs the real code. What changes is who picks the inputs: the library, not the developer.',
      },
    ],
  },

  // Static analysis
  {
    id: 'ch04-pp-05',
    chapter: 'ch04',
    section: 'static-analysis',
    bookRef: 'p. 62',
    kind: 'multiple-choice',
    prompt:
      'Studies in JavaScript (Flow, TypeScript) and Python (mypy) checked old bugs against a type checker. About what share would it have flagged, and what is the catch?',
    choices: [
      {
        text: 'About 90 percent, so a clean type check means the code is almost certainly correct',
        correct: false,
        feedback:
          'No. The measured value is real but modest. Ninety percent is a different number in the chapter: the share of findings Google wants developers to see as real issues.',
      },
      {
        text: 'About 15 percent, and an ignore comment or a cast can still get a line past even a strict checker',
        correct: true,
        feedback:
          'Right. Both studies landed near one bug in seven. And since an agent can reach for an ignore comment, a clean type check is not proof the types are sound.',
      },
      {
        text: 'About 15 percent, but only if the checker runs at its default settings',
        correct: false,
        feedback:
          'Not quite. Defaults are mild: Pyright defaults to standard, one level below strict. A team has to choose strict checking on purpose.',
      },
      {
        text: 'Almost none, because type checkers only find style problems',
        correct: false,
        feedback:
          'No. Both studies found type checkers would have flagged real, already-committed bugs, roughly one in seven.',
      },
    ],
  },
  {
    id: 'ch04-pp-06',
    chapter: 'ch04',
    section: 'static-analysis',
    bookRef: 'p. 63',
    kind: 'multiple-choice',
    prompt:
      'A pull request changes only quote_api.py, which passes user input to a function in the unchanged rates.py, where it ends up inside a SQL string. The team runs only a diff-aware scan on pull requests. What happens?',
    choices: [
      {
        text: 'The scan flags the injection, because it follows the data from source to sink',
        correct: false,
        feedback:
          'Not on a diff-aware scan. Following a path across files is what the full scan does.',
      },
      {
        text: 'The scan blocks the merge automatically, since every finding stops a pull request',
        correct: false,
        feedback:
          'No. A finding blocks only if a rule like code scanning merge protection says so. Without one, findings can be scrolled past.',
      },
      {
        text: 'The scan finds nothing and the gate passes, because it looks only at the changed files and does no cross-file analysis',
        correct: true,
        feedback:
          'Right. The diff-aware scan trades coverage for speed. A team that relies on it should still schedule the full scan somewhere.',
      },
    ],
  },

  // Secrets
  {
    id: 'ch04-pp-07',
    chapter: 'ch04',
    section: 'secrets',
    bookRef: 'p. 65',
    kind: 'multiple-choice',
    prompt:
      'Which setup actually stops a committer from pushing a secret, instead of only slowing them down?',
    choices: [
      {
        text: 'A local pre-commit hook that scans for secrets',
        correct: false,
        feedback:
          'Not quite. Keep it because it is fast, but Git lets anyone skip it with --no-verify, and an agent finds that flag as easily as a person.',
      },
      {
        text: 'GitHub push protection with its default settings',
        correct: false,
        feedback:
          'Close, but by default anyone with write access can bypass it by giving a reason. It records who went past, without stopping them.',
      },
      {
        text: 'Push protection where a bypass is a request that someone else has to grant',
        correct: true,
        feedback:
          'Right. The check sits on the server, where the committer cannot skip it, and getting past it takes another person. That needs a separate configuration change.',
      },
      {
        text: 'A scan of the public repository after the push',
        correct: false,
        feedback: 'No. By then the secret is out, and the only fix is to rotate the key.',
      },
    ],
  },
  {
    id: 'ch04-pp-08',
    chapter: 'ch04',
    section: 'secrets',
    bookRef: 'p. 65',
    kind: 'multiple-choice',
    prompt:
      'An API key has already been pushed to the remote repository. What should you do first?',
    choices: [
      {
        text: 'Rewrite history and force-push so the key is gone from the log',
        correct: false,
        feedback:
          'Not enough. A force push cleans only the repository you control. Forks, clones and caches made before the rewrite still hold a working key.',
      },
      {
        text: 'Revoke or rotate the key at the provider',
        correct: true,
        feedback:
          "Right. GitHub's guidance puts this first. Revoking the key disables every copy at once, wherever it was copied to.",
      },
      {
        text: 'Add the file to .gitignore so it is not committed again',
        correct: false,
        feedback:
          'No. That might help later, but the key that was already pushed still works. Treat any credential that has left the machine as compromised.',
      },
    ],
  },

  // Hallucinated dependencies
  {
    id: 'ch04-pp-09',
    chapter: 'ch04',
    section: 'hallucinated-dependencies',
    bookRef: 'pp. 66–67',
    kind: 'multiple-choice',
    prompt:
      'An agent confidently names a package that does not exist. Why is this a security risk and not just a failed install?',
    choices: [
      {
        text: 'It is not a risk: an install of a missing package always fails loudly',
        correct: false,
        feedback:
          'Only until someone registers the name. After that, the same install succeeds and brings in whatever they published.',
      },
      {
        text: 'Models often repeat the same invented names, so an attacker can register one and wait for installs',
        correct: true,
        feedback:
          'Right. When prompts were re-run, 43 percent of invented names came back every time. Registering them is called slopsquatting, and an empty test package drew over 30k real downloads.',
      },
      {
        text: 'Only open-source models invent packages, so the risk is limited to them',
        correct: false,
        feedback:
          'No. Open-source models invented more (21.7 percent), but commercial models still recommended packages that did not exist at least 5.2 percent of the time.',
      },
    ],
  },
  {
    id: 'ch04-pp-10',
    chapter: 'ch04',
    section: 'hallucinated-dependencies',
    bookRef: 'pp. 67–68',
    kind: 'multiple-choice',
    prompt: 'Which defense against invented dependencies does the chapter recommend?',
    choices: [
      {
        text: 'Check that every name the model suggests exists on the registry',
        correct: false,
        feedback:
          'Not on its own. An attacker can publish under the invented name at any time, and then the name passes the check.',
      },
      {
        text: 'Run npm install in CI so builds always get the newest versions',
        correct: false,
        feedback:
          'No. That lets a build pick up changes nobody reviewed. The chapter wants installs frozen to the lockfile.',
      },
      {
        text: 'Trust a package when it is published under a well-known organization name on the registry',
        correct: false,
        feedback:
          'Not quite. The registry does not verify organizations and gives names to whoever claims them first.',
      },
      {
        text: 'Install with npm ci and take each new package name from the project’s own documentation',
        correct: true,
        feedback:
          'Right. npm ci refuses to run when the lockfile and package.json disagree, and a person picks each new name with care. Each dependency becomes its own reviewable decision.',
      },
    ],
  },

  // Agent review
  {
    id: 'ch04-pp-11',
    chapter: 'ch04',
    section: 'agent-review',
    bookRef: 'p. 70',
    kind: 'multiple-choice',
    prompt: 'What is the self-correction blind spot that Self-Correction Bench reported?',
    choices: [
      {
        text: 'Models cannot find errors at all without extended reasoning',
        correct: false,
        feedback:
          'No. The models did correct errors, as long as the errors were presented as someone else’s. The ability is there but not used on their own work.',
      },
      {
        text: 'Models fix an error when it is attributed to the user but often leave the identical error when it is attributed to themselves',
        correct: true,
        feedback:
          'Right. That is why a model checking its own work is in a worse position than the same model checking somebody else’s.',
      },
      {
        text: 'Models are better at reviewing their own code because they know what it was meant to do',
        correct: false,
        feedback: 'The opposite. Knowing how the code came to be is what gets in the way.',
      },
    ],
  },
  {
    id: 'ch04-pp-12',
    chapter: 'ch04',
    section: 'agent-review',
    bookRef: 'pp. 70–72',
    kind: 'multiple-choice',
    prompt: 'How should you set up an agent that reviews a pull request?',
    choices: [
      {
        text: 'Ask the session that wrote the code to review it a second time',
        correct: false,
        feedback:
          'No. In the controlled study, a second review in the same session scored worst of the four setups.',
      },
      {
        text: 'Give a subagent the whole conversation so it understands the reasoning behind the code',
        correct: false,
        feedback:
          'Not quite. A subagent is only as fresh as what it is handed. The conversation brings along the false starts and the reasoning the author liked.',
      },
      {
        text: 'Start it with only the plan and the diff, let it read but not change files, and keep its output advisory unless a check reads it',
        correct: true,
        feedback:
          'Right. That matches the fresh session that scored highest. Then judge it by how many of its comments a person acts on.',
      },
      {
        text: 'Let it approve the pull request so a person does not have to',
        correct: false,
        feedback:
          'No. The chapter treats agent review as advisory. Measured at scale, the gains are modest, such as Google authors applying suggestions for 7.5 percent of reviewer comments.',
      },
    ],
  },
  {
    id: 'ch04-pp-13',
    chapter: 'ch04',
    section: 'agent-review',
    bookRef: 'pp. 71–72',
    kind: 'multiple-choice',
    prompt:
      'Anthropic’s Code Review reports a high-severity finding on a pull request. As shipped, can that finding block the merge?',
    choices: [
      {
        text: 'Yes, because high-severity findings fail the status check',
        correct: false,
        feedback:
          'No. Its check always completes neutral, so branch protection has nothing to fail on.',
      },
      {
        text: 'Yes, because it posts a "request changes" review',
        correct: false,
        feedback:
          'Not quite. No finding approves or blocks the pull request. Each one just carries a severity tag.',
      },
      {
        text: 'No. It is advisory, so a team that wants findings to hold a merge must read the severity breakdown in its own CI',
        correct: true,
        feedback:
          'Right. Code Review is advisory by design. Making it a gate is a check the team has to build.',
      },
    ],
  },

  // Risk tiers
  {
    id: 'ch04-pp-14',
    chapter: 'ch04',
    section: 'risk-tiers',
    bookRef: 'p. 74',
    kind: 'multiple-choice',
    prompt:
      'What did the case study of 2,500 code reviews at Cisco find about how fast reviewers read?',
    choices: [
      {
        text: 'Speed made no difference to how many defects reviewers found',
        correct: false,
        feedback: 'No. The study found a clear link between reading speed and finding defects.',
      },
      {
        text: 'Faster reviewers found more defects, because they stayed focused',
        correct: false,
        feedback:
          'The opposite. Fast reviews usually found fewer defects, which matters because agent-authored pull requests tend to be reviewed quickly.',
      },
      {
        text: 'Changes over 100 lines should always be rejected',
        correct: false,
        feedback:
          'Not quite. The 100-line figure is from Google’s guidance, which calls it usually reasonable and leaves the size to the reviewer’s judgment.',
      },
      {
        text: 'Reviewers slower than 400 lines an hour did better than average, and above 450 lines an hour defect density was usually below average',
        correct: true,
        feedback:
          'Right. Above 450 lines an hour, 87 percent of reviews were below average. A required approval only works when the approver has time to read.',
      },
    ],
  },
  {
    id: 'ch04-pp-15',
    chapter: 'ch04',
    section: 'risk-tiers',
    bookRef: 'pp. 76–77',
    kind: 'multiple-choice',
    prompt: 'When and how should a change’s risk tier be decided?',
    choices: [
      {
        text: 'When the plan is approved, based on what a mistake in that part would cost, and written into the plan where the pipeline can read it',
        correct: true,
        feedback:
          'Right. Settling it before there is a diff avoids arguing about it later. The billable-weight rule gets the full stack and an outside reviewer; a button label gets static checks only.',
      },
      {
        text: 'After reading the diff, based on how many lines it changes',
        correct: false,
        feedback:
          'No. The tier comes from what a mistake would cost, and the chapter says to settle it before anyone has a diff to have an opinion about.',
      },
      {
        text: 'Never: every change should get the same careful human review',
        correct: false,
        feedback:
          'Not quite. Spending attention evenly cannot keep up with agent-authored work. Tiers ration the reviewer’s time to where a mistake is expensive.',
      },
    ],
  },
]
