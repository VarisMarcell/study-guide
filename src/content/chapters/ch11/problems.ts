import type { PracticeProblem } from '../../types'

// The Unreviewed Grant: problems (epic #5, story #119). Format: docs/adr/002-content-format.md
// bookRef is the printed page number in "Chapter 11 - The Unreviewed Grant" (docs/book/ch11.pdf).
export const problems: PracticeProblem[] = [
  // The incident and supply-chain attacks
  {
    id: 'ch11-pp-01',
    chapter: 'ch11',
    section: 'the-incident',
    bookRef: 'pp. 262–263',
    kind: 'multiple-choice',
    prompt:
      'Readers browsing the XZ Utils repository on GitHub could see the two binary test files, yet nobody spotted the backdoor there. Why not?',
    choices: [
      {
        text: 'The lines that unpacked the test files were in a build script that existed only in the release tarball',
        correct: true,
        feedback:
          'Right. `m4/build-to-host.m4` is not kept in the repository at all. Jia Tan added the altered lines while building the 5.6.0 tarball, so distributions compiled code that nobody could review on GitHub.',
      },
      {
        text: 'The backdoor code was encrypted inside the repository and could only be read with the maintainer key',
        correct: false,
        feedback:
          'No. The test files looked like ordinary compression samples. What switched the backdoor on was a few altered build lines that were never in the repository.',
      },
      {
        text: 'Jia Tan deleted the malicious commit from the repository right after the release was built',
        correct: false,
        feedback:
          'No. The test files stayed in the repository. The missing piece was the build script, which the repository never held in the first place.',
      },
      {
        text: 'OSS-Fuzz hid the files from readers after Jia Tan turned off ifunc',
        correct: false,
        feedback:
          'No. OSS-Fuzz is a testing service; it hides nothing from readers. Turning off ifunc only stopped it from testing a feature the backdoor used.',
      },
    ],
  },
  {
    id: 'ch11-pp-02',
    chapter: 'ch11',
    section: 'supply-chain-attacks',
    bookRef: 'pp. 261, 267',
    kind: 'multiple-choice',
    prompt:
      "OpenSSH's `sshd` never uses .xz files, yet on Debian and Fedora every running sshd loaded liblzma. What kind of dependency was liblzma for sshd there?",
    choices: [
      {
        text: 'A direct dependency that OpenSSH lists by name',
        correct: false,
        feedback: 'No. OpenSSH never chose liblzma. It arrived through a chain of other libraries.',
      },
      {
        text: "A transitive dependency: the distribution's patch linked sshd to libsystemd, and libsystemd depends on liblzma",
        correct: true,
        feedback:
          'Right. A transitive dependency is one another dependency pulls in, so the project gets it without ever choosing it by name.',
      },
      {
        text: 'A build tool that only ran while the package was compiled, not while sshd was running',
        correct: false,
        feedback:
          'No. liblzma was loaded into the memory of every running sshd. That is why the backdoor could act inside the login server.',
      },
    ],
  },
  {
    id: 'ch11-pp-03',
    chapter: 'ch11',
    section: 'supply-chain-attacks',
    bookRef: 'pp. 268–269',
    kind: 'multiple-choice',
    prompt:
      "A dependency's code can run when it is installed, when the project is built, and when the application loads it. Which of these moments can **no** package manager setting close?",
    choices: [
      {
        text: 'Install, because postinstall scripts always run',
        correct: false,
        feedback:
          'No. npm 12, pnpm 10 and Yarn 4.14 all skip dependency install scripts by default unless the project approves them.',
      },
      {
        text: 'Build, because bundler plugins run with the builder’s privileges',
        correct: false,
        feedback:
          'Build is not guarded by npm 12, but a project can avoid it: Permit’s server has no build step at all. Every project still loads its packages.',
      },
      {
        text: 'Load, because `require()` runs the package’s top-level code inside the program',
        correct: true,
        feedback:
          'Right. Every project has a load moment. The loaded package runs inside the server process and can reach everything that process can, such as the database password.',
      },
    ],
  },
  {
    id: 'ch11-pp-04',
    chapter: 'ch11',
    section: 'supply-chain-attacks',
    bookRef: 'pp. 274–275',
    kind: 'multiple-choice',
    prompt:
      "Permit's first workflow gave both `NPM_TOKEN` and `DEPLOY_KEY` to every job, including the test job that runs `npm test`. What could go wrong?",
    choices: [
      {
        text: 'Nothing, because GitHub hides secret values in the logs',
        correct: false,
        feedback:
          'Hiding a value in the log does not stop code from reading it. The tj-actions attack even encoded secrets twice so GitHub did not recognize them.',
      },
      {
        text: 'Only the team members could misuse the tokens, since they wrote the tests',
        correct: false,
        feedback:
          'No. `npm test` loads every test library and every package the code imports, and any of them can read the environment.',
      },
      {
        text: 'Any package loaded during the tests could read `process.env.NPM_TOKEN` and publish a new `permit-zones` version',
        correct: true,
        feedback:
          'Right. The test job needed no publish token, but because it held one, it lent that authority to every package it ran. The two other campuses would then install the bad version.',
      },
      {
        text: 'The tests would fail, because a test job is not allowed to hold secrets',
        correct: false,
        feedback:
          'No. GitHub happily hands the secrets to the job. That is exactly the problem: the authority is given out more widely than it is needed.',
      },
    ],
  },

  // Lockfiles
  {
    id: 'ch11-pp-05',
    chapter: 'ch11',
    section: 'lockfiles',
    bookRef: 'p. 270',
    kind: 'multiple-choice',
    prompt:
      'Permit\'s `package.json` says `"pg": "^8.11.0"` and its lockfile holds pg 8.11.3. Someone deletes the lockfile and installs again. What does npm install?',
    choices: [
      {
        text: 'pg 8.11.3, because package.json remembers the last version installed',
        correct: false,
        feedback:
          'No. package.json holds only the range. The exact version lived in the lockfile that was just deleted.',
      },
      {
        text: 'The newest 8.x version, even one published that morning by whoever controls pg now',
        correct: true,
        feedback:
          'Right. `^8.11.0` accepts 8.11.0 and every later version starting with 8, so a range trusts versions that did not exist when the team wrote it.',
      },
      {
        text: 'pg 8.11.0 exactly, the version written in the range',
        correct: false,
        feedback: 'No. The caret makes it a range. 8.11.0 is only the lowest version it accepts.',
      },
      {
        text: 'pg 9.0.0, the newest version of all',
        correct: false,
        feedback:
          'No. `^8.11.0` accepts only versions whose number starts with 8, so 9.0.0 is outside the range.',
      },
    ],
  },
  {
    id: 'ch11-pp-06',
    chapter: 'ch11',
    section: 'lockfiles',
    bookRef: 'p. 276',
    kind: 'multiple-choice',
    prompt:
      "Each entry in `package-lock.json` has an `integrity` field holding a SHA-512 hash of the package file. What does that hash protect against, and what doesn't it?",
    choices: [
      {
        text: 'It proves the package contains no malicious code',
        correct: false,
        feedback:
          'No. A hash only fingerprints bytes. It says nothing about whether those bytes are safe.',
      },
      {
        text: 'It blocks any later download of the same version whose bytes differ, but cannot tell whether the first download was safe',
        correct: true,
        feedback:
          'Right. The hash records whatever npm downloaded the first time. It protects every install after that one, so someone still needs to read changes to the lockfile.',
      },
      {
        text: "It stops a pull request from changing the package's download address",
        correct: false,
        feedback:
          'No. A pull request can change an entry’s hash and its address together. That is why the book says to read every lockfile change carefully, whoever sends it.',
      },
    ],
  },
  {
    id: 'ch11-pp-07',
    chapter: 'ch11',
    section: 'lockfiles',
    bookRef: 'p. 277',
    kind: 'multiple-choice',
    prompt: 'Why should a CI workflow run `npm ci` instead of `npm install`?',
    choices: [
      {
        text: '`npm ci` updates every package to its newest version before testing',
        correct: false,
        feedback:
          'Backwards. `npm ci` installs exactly what the lockfile lists. Moving to newer versions is what `npm update` does.',
      },
      {
        text: '`npm ci` skips the lockfile so installs are faster',
        correct: false,
        feedback:
          'No. `npm ci` depends on the lockfile; it is the lockfile that gives it the exact versions and hashes to install.',
      },
      {
        text: '`npm ci` installs exactly what `package-lock.json` lists, errors if it disagrees with `package.json`, and never rewrites either file',
        correct: true,
        feedback:
          'Right. Plain `npm install` can rewrite the lockfile when package.json asks for something it does not hold. `npm ci` pins the build to what the team recorded.',
      },
    ],
  },

  // Hash pinning
  {
    id: 'ch11-pp-08',
    chapter: 'ch11',
    section: 'hash-pinning',
    bookRef: 'pp. 271–272',
    kind: 'multiple-choice',
    prompt:
      'In March 2025 an attacker used a stolen bot token to move the version tags of `tj-actions/changed-files` to a malicious commit. Which workflows kept running the code they had always run?',
    choices: [
      {
        text: 'Workflows that named the action by a tag such as `@v44.5.1`',
        correct: false,
        feedback:
          'No. A tag is a label its owner can move. Those workflows ran the malicious commit on their next run.',
      },
      {
        text: 'Workflows that named the action by a full commit hash',
        correct: true,
        feedback:
          'Right. A commit hash is an immutable identifier: it can only ever name one commit, so moving every tag in the project changed nothing for them.',
      },
      {
        text: 'Workflows in private repositories',
        correct: false,
        feedback:
          'No. A private repository still runs whatever commit the tag points at. Public repositories were worse off only because their logs, where the secrets were printed, were readable by anyone.',
      },
      {
        text: 'Workflows that used the newest tag instead of an older one',
        correct: false,
        feedback:
          'No. The attacker moved the project’s version tags, so naming a newer tag did not help.',
      },
    ],
  },
  {
    id: 'ch11-pp-09',
    chapter: 'ch11',
    section: 'hash-pinning',
    bookRef: 'p. 277',
    kind: 'multiple-choice',
    prompt:
      'A teammate pins an action as `uses: some-org/action@<40-character hash>`. Before approving, what else should you check?',
    choices: [
      {
        text: "That the commit belongs to the action's own repository history, not just to a fork",
        correct: true,
        feedback:
          'Right. GitHub also accepts a hash that exists only in a fork, where an attacker can put any code. Open the commit on the action’s own page to confirm it.',
      },
      {
        text: 'Nothing; any 40-character hash is safe by definition',
        correct: false,
        feedback:
          'No. The hash guarantees the code cannot change, not that it is the right code. It could point at a commit in someone else’s copy of the repository.',
      },
      {
        text: 'That the hash is shorter, since a 7-character hash is easier to review',
        correct: false,
        feedback: 'No. GitHub’s guidance is to pin to a full commit hash.',
      },
    ],
  },

  // Provenance
  {
    id: 'ch11-pp-10',
    chapter: 'ch11',
    section: 'provenance',
    bookRef: 'pp. 272–273',
    kind: 'multiple-choice',
    prompt:
      'A campus installs `permit-zones` 1.4.0 and `npm audit signatures` reports a valid provenance record. What has it actually learned?',
    choices: [
      {
        text: 'That the package contains no malicious code',
        correct: false,
        feedback:
          'No. npm’s own documentation says provenance does not guarantee that a package contains no malicious code.',
      },
      {
        text: "That the record points at the team's own repository and workflow",
        correct: false,
        feedback:
          'No. The command does not check which repository the record names. The campus still has to look at the package’s npm page.',
      },
      {
        text: 'That the version carries a valid signed record of the build that made it, naming a commit, a workflow file and a run',
        correct: true,
        feedback:
          'Right. Provenance answers which repository, commit, workflow and run built the package. It cannot say whether that commit should have been merged or whether the code is safe.',
      },
      {
        text: 'That every later version will also carry provenance',
        correct: false,
        feedback:
          'No. A later version with no provenance raises no error, so each new version’s page should be checked, and a missing record treated as a warning sign.',
      },
    ],
  },
  {
    id: 'ch11-pp-11',
    chapter: 'ch11',
    section: 'provenance',
    bookRef: 'pp. 292–293',
    kind: 'multiple-choice',
    prompt:
      'In August 2026 the worm-carrying keyv 6.0.0 was published by the project’s own release workflow through trusted publishing, with valid provenance. Why did provenance not stop it?',
    choices: [
      {
        text: 'The provenance was forged with a stolen signing key',
        correct: false,
        feedback:
          'No. Provenance worked as designed. It truthfully recorded the commit and workflow that built the package.',
      },
      {
        text: "The malicious commit was on the project's main branch, and provenance vouches for the build, not for whether that commit should exist",
        correct: true,
        feedback:
          'Right. The attacker pushed from the maintainer’s own account, so the release workflow built the attacker’s commit. Reviewed pull requests or a second-person release gate would have been needed to block it.',
      },
      {
        text: 'npm does not check provenance for packages with a preinstall script',
        correct: false,
        feedback:
          'No. The record was valid. The problem is what provenance can and cannot answer, not how npm checked it.',
      },
    ],
  },

  // Short-lived credentials
  {
    id: 'ch11-pp-12',
    chapter: 'ch11',
    section: 'short-lived-credentials',
    bookRef: 'pp. 280–281',
    kind: 'multiple-choice',
    prompt:
      'Permit switches `permit-zones` to npm trusted publishing. What should the team do with the old `NPM_TOKEN`?',
    choices: [
      {
        text: 'Delete the `NPM_TOKEN` secret from GitHub; that makes the token useless',
        correct: false,
        feedback:
          'No. Deleting the secret alone leaves the token working for anyone who already copied it.',
      },
      {
        text: 'Keep it as a backup in case trusted publishing fails',
        correct: false,
        feedback:
          'No. A stored token that every job can read is exactly what trusted publishing is meant to replace.',
      },
      {
        text: 'Revoke the token on npm, then delete the secret',
        correct: true,
        feedback:
          'Right. Revoking it on npm stops the token from working anywhere. The release job now trades its identity token for a credential that lasts only for that publish.',
      },
    ],
  },
  {
    id: 'ch11-pp-13',
    chapter: 'ch11',
    section: 'short-lived-credentials',
    bookRef: 'p. 281',
    kind: 'multiple-choice',
    prompt:
      'With trusted publishing, a job can ask GitHub for an identity token only if the workflow grants it `id-token: write`. Which job should hold that permission?',
    choices: [
      {
        text: 'Every job, so that any of them can publish if needed',
        correct: false,
        feedback:
          'No. Any code in a job that holds `id-token: write` can ask for a token, including dependency code.',
      },
      {
        text: 'The test job, since it already runs every dependency',
        correct: false,
        feedback:
          'Backwards. Running every dependency is the reason the test job should hold no credentials at all.',
      },
      {
        text: 'Only the publishing job, which runs no dependency code and only publishes a package file an earlier job built',
        correct: true,
        feedback:
          'Right. That keeps the credential away from dependencies, though a dependency in the earlier build job could still have altered the file.',
      },
    ],
  },

  // Release gates
  {
    id: 'ch11-pp-14',
    chapter: 'ch11',
    section: 'release-gates',
    bookRef: 'pp. 275–276',
    kind: 'multiple-choice',
    prompt:
      "Permit's main branch requires a second person's review on every pull request, and the publish token is a repository secret. Theo pushes a branch `theo/try-release` whose copy of the workflow adds `on: push` and a publish step. What happens?",
    choices: [
      {
        text: 'Nothing, because the branch has not been merged into main',
        correct: false,
        feedback:
          'No. GitHub runs the workflow files in the pushed branch’s own copy and gives the run the repository’s secrets. No merge is needed.',
      },
      {
        text: 'The branch’s workflow runs and can publish, because branch protection on main does not stop a run from another branch',
        correct: true,
        feedback:
          'Right. Anyone who can edit a workflow holds every right its secrets grant. The fix is a release that needs a second person and secrets that exist only inside the one job that uses them.',
      },
      {
        text: 'GitHub refuses the push because only Maya is meant to publish',
        correct: false,
        feedback:
          'No. "Meant to" is only the team’s plan. Theo has write access, and GitHub does not know who is supposed to publish.',
      },
    ],
  },
  {
    id: 'ch11-pp-15',
    chapter: 'ch11',
    section: 'release-gates',
    bookRef: 'pp. 282–283',
    kind: 'multiple-choice',
    prompt:
      "Permit's `npm-publish` environment requires a reviewer, prevents self-review and admits only version tags like `v1.5.0`. Theo pushes his own tag `v1.5.1` and Jordan approves the run, so they publish without Maya. What closes this route?",
    choices: [
      {
        text: 'Adding more required reviewers to the environment',
        correct: false,
        feedback:
          'No. Any one approval from someone other than the starter is enough, and Jordan already gave it.',
      },
      {
        text: 'Turning off prevent self-review',
        correct: false,
        feedback:
          'Backwards. That would let Theo approve his own run with no second person at all.',
      },
      {
        text: 'A tag ruleset that stops anyone but an administrator from creating, moving or deleting version tags',
        correct: true,
        feedback:
          'Right. With the ruleset, GitHub refuses Theo’s `v1.5.1`, so his run never reaches the environment. The team also turns off the environment’s administrator bypass.',
      },
      {
        text: 'Deleting the environment and using a repository secret instead',
        correct: false,
        feedback:
          'No. A repository secret can be reached from any branch’s workflow, which is the problem the environment was set up to fix.',
      },
    ],
  },
]
