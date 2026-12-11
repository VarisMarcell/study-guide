import type { Explanation } from '../../types'

// The Unreviewed Grant: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch11-ex-01',
    chapter: 'ch11',
    section: 'the-incident',
    bookRef: 'Ch 11, pp. 260–262 (Figures 11.1, 11.2)',
    title: 'The xz backdoor, part 1: earning the keys',
    body: `**XZ Utils** makes the tools and the library (**liblzma**) for .xz compression. For most of its life one volunteer, Lasse Collin, maintained it. Each version shipped as a **release tarball**: a packed-up copy of the source that the maintainer prepares, signs and posts. Linux distributions such as Debian and Fedora build their packages from that tarball, not from the Git repository, and a tarball can contain files the repository never had.

**Why a compression library mattered.** OpenSSH's login server, \`sshd\`, has no use for .xz files. But Debian and Fedora patch sshd so it can tell systemd when it is ready. That patch links sshd to **libsystemd**, which depends on liblzma, so on those systems every running sshd loaded liblzma. Arch Linux doesn't patch sshd this way, so its sshd never loaded it.

**The slow takeover** (Figure 11.2):

- **Oct 29, 2021**: "Jia Tan" sends a first, harmless patch
- **2022**: new accounts (Jigar Kumar, Dennis Ens) complain that patches are slow and the project needs a new maintainer; June 7, 2022 is the key "new maintainer" email
- **Dec 30, 2022**: Jia Tan is merging commits directly (commit access)
- **Mar 18, 2023**: Jia Tan builds release 5.4.2, so distributions now get tarballs from Jia Tan
- **July 2023**: Jia Tan turns off **ifunc** in the project's OSS-Fuzz setup
- **Feb 24, 2024**: Jia Tan signs the backdoored 5.6.0

Those accounts, now widely thought to have been run by the attacker, pressed an overloaded volunteer, who replied that long-term mental health problems had held back how much he could do for the project. It took **more than two years** of patient, normal-looking work before any malicious code shipped.`,
  },
  {
    id: 'ch11-ex-02',
    chapter: 'ch11',
    section: 'the-incident',
    bookRef: 'Ch 11, pp. 262–266 (Figures 11.3–11.6)',
    title: 'The xz backdoor, part 2: hiding it, and how it was caught',
    body: `A **backdoor** is secret code that gives its author a way into a system around the usual security checks. Jia Tan split this one in two:

- **In the repository** (Feb 23, 2024): two binary files in \`tests/files\` that looked like ordinary compression test samples.
- **Only in the tarball** (Feb 24, 5.6.0): a few altered lines in the build script \`m4/build-to-host.m4\`, a file the repository doesn't hold at all. When a distribution built the package, those lines pulled precompiled code out of the test files and linked it into liblzma.

So the code distributions compiled was **not the code anyone could read on GitHub** (Figure 11.3). OSS-Fuzz builds from the repository, so it would probably have missed it anyway, but the July 2023 change still meant it no longer tested ifunc, which the backdoor relied on.

**It only woke up when every condition held** (Figure 11.4): 64-bit x86 Linux, GCC and the GNU linker, a Debian or RPM package build, a program started as \`/usr/sbin/sshd\`, \`TERM\` not set and \`LANG\` set. A developer debugging sshd from a terminal has \`TERM\` set, so it likely stayed quiet whenever someone was watching. Inside sshd it replaced \`RSA_public_decrypt\` and ran any command signed with the attacker's private key. Because sshd runs as **root**, that meant full control of any affected server reachable over SSH.

**Where it landed** (Figure 11.5): only testing and development editions (Debian testing and unstable, Fedora development, Kali, openSUSE Tumbleweed). No stable Debian, Red Hat Enterprise Linux or SUSE Linux Enterprise release shipped it. 5.6.1 followed on March 9, 2024, while Jia Tan pushed distributions to update.

**Caught by a slowdown.** Andres Freund noticed SSH logins on a Debian unstable machine using surprising CPU time: **0.299 s** with a clean liblzma vs **0.807 s** with the backdoored one, about half a second more (Figure 11.6). He warned Debian and the distributions' private list on March 28, 2024 and posted publicly on oss-security on March 29. It became **CVE-2024-3094** with a CVSS score of **10.0**, the maximum, because it was usable over the network with no account and no user help. CISA said to go back to a version such as 5.4.6, Debian rebuilt 5.4.5, and clean releases followed on May 29, 2024.`,
  },
  {
    id: 'ch11-ex-03',
    chapter: 'ch11',
    section: 'supply-chain-attacks',
    bookRef: 'Ch 11, pp. 266–267 (Figure 11.7)',
    title: 'The unreviewed grant: most of your code was chosen by someone else',
    body: `The chapter's big idea: every time a project installs a package, it hands that package's authors a way to run code **with the project's own permissions**, and nobody on the project reviews most of that code. That is the **unreviewed grant**. The xz attacker had to be unusually patient, but every project extends this same kind of trust over and over.

Two key terms:

- **Dependency**: a package the project installs and relies on, usually written by somebody else (for example a database driver).
- **Transitive dependency**: a package that arrives because another dependency needs it, so the project never named it. On Debian, liblzma was a transitive dependency of sshd (sshd → libsystemd → liblzma).

The chapter's running example is **Permit**, a parking-permit site run by three students (Maya, Theo and Jordan) on Node.js, Express and PostgreSQL, with tests and deploys on GitHub Actions. They also publish a small npm package of their own, \`permit-zones\`, which two other campuses use.

The numbers make the point (Figure 11.7):

- \`package.json\` names the **14** dependencies the team chose.
- \`package-lock.json\` lists **612** packages that actually install.

So most of the code Permit runs was chosen by someone other than the team.`,
  },
  {
    id: 'ch11-ex-04',
    chapter: 'ch11',
    section: 'supply-chain-attacks',
    bookRef: 'Ch 11, pp. 268–270, 279–280 (Figures 11.8, 11.9, 11.16)',
    title: 'Install, build, load: when dependency code runs',
    body: `A dependency runs with the **privileges** of whatever program loads it, meaning that program's readable files, visible secrets and allowed network connections. Its code can run at three moments (Figure 11.8):

- **Install**: Example: a \`postinstall\` script; Status: ran by default up to npm 11; now blocked by default
- **Build**: Example: a bundler plugin during \`npm run build\`; Status: still runs, as whoever runs the build
- **Load**: Example: \`require('pg')\` runs the package's top-level code; Status: always runs; no setting closes it

**Install scripts.** Until **npm 12 (July 2026)**, \`npm install\` ran \`preinstall\`, \`install\` and \`postinstall\` scripts by default. npm 12 skips them for dependencies unless the project approves each one. pnpm did the same from version 10 (January 2025) and Yarn from 4.14 (April 2026). In Python, a source-only package is built on the installing machine, so pip runs its setup code during install; \`--only-binary :all:\` accepts only prebuilt packages.

**Approve scripts by name and version.** Some packages need a script, such as \`bcrypt\`, which sets up native code. Maya reads the command first, then runs \`npm install-scripts approve bcrypt\`, which records approval for that exact version (\`bcrypt@6.0.0\`) in an \`allowScripts\` field of \`package.json\`. A later version stays blocked until someone approves it again (Figure 11.16). pnpm 11 uses \`allowBuilds\` and by default stops the install if any script is unreviewed.

**Where it runs decides what it can reach** (Figure 11.9): on Maya's laptop, her SSH keys and npm login; on a **CI runner**, every secret the job holds (e.g. \`NPM_TOKEN\`, \`DEPLOY_KEY\`); in production, the database password. Node.js's permission model can narrow what a whole process may touch, but it applies the same limits to every package in it.`,
  },
  {
    id: 'ch11-ex-05',
    chapter: 'ch11',
    section: 'lockfiles',
    bookRef: 'Ch 11, pp. 268, 270–271, 276–277 (Figure 11.10)',
    title: 'Lockfiles: one exact file per package',
    body: `A **lockfile** is a file listing the precise version of each package the project installs, including transitive ones, and in npm's case a **hash** of each downloaded file. A hash is a short fingerprint of a file's contents; alter one byte and the fingerprint comes out completely different.

Permit's entry for \`pg\` has three fields that matter:

- \`"version": "8.11.3"\`: the exact version
- \`"resolved"\`: the registry address it was downloaded from
- \`"integrity": "sha512-…"\`: the hash, which npm checks on every download

**Ranges vs. lockfile** (Figure 11.10). In \`package.json\`, \`"pg": "^8.11.0"\` accepts 8.11.0 and every later 8.x, **including versions not yet published**. The lockfile names one file. While it says 8.11.3, npm installs 8.11.3. But \`npm update\`, or deleting the lockfile and reinstalling, grabs the newest 8.x, possibly one uploaded that morning by whoever controls the package now. Plain \`npm install\` also rewrites the lockfile when \`package.json\` asks for something it doesn't hold.

**Install only what the lockfile says.** In CI use \`npm ci\`: it installs exactly what \`package-lock.json\` lists, fails if the lockfile and \`package.json\` disagree, and never rewrites either file. Python's equivalent is \`pip install --require-hashes -r requirements.txt\`, which refuses any line without an exact version and a hash (though a pinned source package still runs its setup code).

**Limits to remember:**

- The hash records whatever was downloaded **the first time**. It protects every later install, not the first one.
- A pull request can change a hash and its download address together, so **read every change to the lockfile**, whoever sends it.`,
  },
  {
    id: 'ch11-ex-06',
    chapter: 'ch11',
    section: 'hash-pinning',
    bookRef: 'Ch 11, pp. 270–272, 277 (Figures 11.11, 11.14)',
    title: 'Pin by hash: trust names that cannot change',
    body: `No one on the team will read 612 packages, so in practice they trust only the **names** they write in their files. Some names can be moved:

- A **version range** like \`^8.11.0\` points at new versions over time.
- A **Git tag** like \`v4\` in \`uses: actions/checkout@v4\` is just a label on one commit. Anyone with write access (or who takes over such an account) can move it, unless a rule forbids that.

An **immutable identifier** names exactly one piece of content, forever. Most are hashes: the SHA-512 in the lockfile, or a 40-character Git commit hash. To **pin** a dependency is to name it by an immutable identifier, so what runs only changes when the team edits the pin.

**Case: tj-actions/changed-files.** This GitHub Action was used by more than **23,000** repositories. On **March 14, 2025**, an attacker used a stolen access token for the project's bot account to move its version tags (such as \`v44.5.1\`) to a malicious commit (\`0e58ed8\`). Every workflow using a tag ran the new code next time. It downloaded a script from \`gist.githubusercontent.com\` that read secrets from the runner's memory, then **base64-encoded them twice** so GitHub's log masking wouldn't recognize them, and printed them to the log, which anyone can read in a public repository. The bot token most likely leaked through another action, reviewdog/action-setup, whose \`v1\` tag had been moved the same way three days earlier.

Workflows that named the action by **full commit hash** kept running the old, good code (Figure 11.11).

**Pinning a workflow** (Figure 11.14):

- **Trusts a name**: \`uses: actions/checkout@v4\`; \`run: npm install\`; \`pip install -r requirements.txt\`
- **Trusts the content**: \`uses: actions/checkout@<full hash>\` with a version comment; \`run: npm ci\`; \`pip install --require-hashes -r requirements.txt\`

Two cautions: GitHub also accepts a hash that exists only in a **fork**, so check the commit belongs to the action's own repository. GitHub now also recommends a **workflow lockfile**, which records the exact commit of every action, including actions used by actions, though not what a step downloads while running.`,
  },
  {
    id: 'ch11-ex-07',
    chapter: 'ch11',
    section: 'lockfiles',
    bookRef: 'Ch 11, pp. 277–279 (Figure 11.15)',
    title: 'Moving pins forward safely: reviewed updates and cooldowns',
    body: `A pinned dependency never picks up bug fixes on its own, so the team has to move the pins. Tools like **Dependabot** or **Renovate** open one pull request per pin change (for example \`pg\` 8.11.3 → 8.11.5). The tests check it and a person reviews it before it merges.

Two things to watch:

- The tests **run the new version before anyone has read it**, another reason the test job should hold no secrets.
- Read the **lockfile diff**. A routine update changes \`version\`, \`resolved\` and \`integrity\`. Look closer if a patch release (meant only for bug fixes) adds packages you've never had, adds a \`"hasInstallScript": true\` line, or points \`resolved\` at a host other than \`registry.npmjs.org\`.

**Cooldowns.** Many malicious versions are spotted and removed within hours. A **cooldown** makes the package manager wait: it skips any version that hasn't been out for a chosen length of time:

- npm: \`min-release-age=7\` in \`.npmrc\` accepts only versions older than seven days. \`min-release-age-exclude\` lists packages that may skip the wait (e.g. an urgent Express fix).
- pnpm: \`minimumReleaseAge\`, counted in minutes; since pnpm 11 it defaults to **1440 minutes (one day)**.
- Dependabot: a \`cooldown\` option, which does not apply to updates that fix a known vulnerability.

How well it works (Figure 11.15): malicious **nx** versions (August 26, 2025) were removed after **about 4 hours**, and malicious **keyv 6.0.0** (published 09:35 UTC on August 4, 2026; removal began 10:39) lasted **about 1 hour**. A one-day cooldown skips both. But xz 5.6.0 was public for **34 days** before anyone noticed, so a cooldown does nothing against a backdoor that stays hidden.`,
  },
  {
    id: 'ch11-ex-08',
    chapter: 'ch11',
    section: 'provenance',
    bookRef: 'Ch 11, pp. 272–273, 292–293 (Figure 11.12)',
    title: "Provenance: which build made it, not whether it's safe",
    body: `A pin fixes **which bytes** you run, but it cannot tell you **who made them**. **Provenance** is a signed account of the place, time and method of a build.

When Maya publishes \`permit-zones\` from GitHub Actions with provenance on, npm records links to the **commit**, the **workflow file** and the **workflow run** that built it. A campus that installs it can run \`npm audit signatures\` to confirm the version has a valid record. But:

- That command doesn't check **which repository** the record names. You still have to look at the npm page.
- A later version with **no provenance at all** raises no error, so treat a missing record as a warning sign.
- npm itself says provenance does not guarantee the package is free of malicious code.

**What it can and can't answer** (Figure 11.12):

- **Provenance answers**: which repository, commit, workflow file and run built it
- **It cannot answer**: should that commit exist? should that person have released it? is the code safe to run?

**Applied to xz.** A signature is the simplest provenance, and Jia Tan's signatures on 5.6.0 and 5.6.1 were perfectly valid: they correctly said who built the tarball. If the tarballs had been built on a hosted service from the repository, the altered build lines would have had to sit somewhere anyone could read them.

**Applied to keyv** (brief, August 2026). A commit pushed from the maintainer's own GitHub account added a \`preinstall\` script, and the project's real release workflow published keyv 6.0.0 through trusted publishing at 09:35 UTC on August 4, 2026, so it carried **valid provenance**. The script stole cloud, npm, GitHub and Vault credentials and used each npm token it found with publish rights to release infected versions of that developer's own packages, a worm. StepSecurity counted 444 infected packages that evening and Endor Labs 384. Provenance worked as designed; it truthfully named the attacker's commit. Reviewed pull requests on main or a second-person release gate would have blocked it, if a second maintainer existed.`,
  },
  {
    id: 'ch11-ex-09',
    chapter: 'ch11',
    section: 'short-lived-credentials',
    bookRef: 'Ch 11, pp. 273–275 (Figure 11.13)',
    title: 'The confused deputy and ambient authority in CI',
    body: `A **confused deputy** is a program given power for one job that gets fooled into spending that power for another party. Norm Hardy described it in **1988** at **Tymshare**: a compiler was allowed to write any file in its own directory (to log usage statistics), and the billing file lived there too. A user could name the billing file as the compiler's debug output file and have it overwritten.

A CI runner holds secrets **and** runs code other people chose, so it meets the problem in two forms:

- **Exact form**: outside input steers the runner into using its secrets for someone else (the nx attack, covered under coding agents).
- **Looser form, ambient authority**: the runner simply lends its authority to every piece of code it runs.

**Permit's first workflow** shows the looser form (Figure 11.13). It put both secrets, \`NPM_TOKEN\` (publish to npm) and \`DEPLOY_KEY\` (deploy to the cloud host), into **every** job, including the test job, because that was the easy way to make deploy work. \`npm test\` loads every test library and every imported package, and any of them could read \`process.env.NPM_TOKEN\` and publish a \`permit-zones\` 1.4.1 that the two other campuses would install.

**The fix:** each secret should exist only inside the one job that uses it, and the test job, which runs new versions before anyone has reviewed them, should hold none. The next step is to stop storing the publish token at all (short-lived credentials).`,
  },
  {
    id: 'ch11-ex-10',
    chapter: 'ch11',
    section: 'short-lived-credentials',
    bookRef: 'Ch 11, pp. 280–282 (Figure 11.17)',
    title: 'Workload identity and trusted publishing',
    body: `A stored token like \`NPM_TOKEN\` works until someone revokes it, and every job and package that can read it can publish. A safer credential exists only for the few minutes it's needed.

A **workload identity** is evidence of which repository, workflow and run a job came from. The CI system hands one to each job, and a separate service can verify it and then return a credential that expires within minutes. GitHub expresses it as signed **claims**, for example \`repository\`, \`workflow_ref\`, \`ref\` and, if the job uses one, \`environment\`.

**Trusted publishing** on npm (available to everyone since **July 31, 2025**) uses this in place of a stored token (Figure 11.17):

1. Maya tells npm that \`permit-zones\` may be published only by \`release.yml\` in the team's repository.
2. The workflow asks GitHub for an **identity token**. It may do so only if granted \`id-token: write\`.
3. npm checks the token and swaps it for a short-lived credential good only for that publish.

PyPI offers the same, with credentials valid for **15 minutes**. Afterward, **revoke** the old token on npm and delete the secret; deleting the secret alone leaves the token working for anyone who copied it.

Rules of thumb:

- Only the publishing job gets \`id-token: write\`, and it runs **no dependency code**; it just publishes a file an earlier job built. (A dependency in that earlier job could still alter the file, and provenance would vouch for the altered file.)
- Every job also gets a \`GITHUB_TOKEN\`, which may be able to push code, and the checkout step saves it on disk. Set \`permissions: contents: read\` at the top and \`persist-credentials: false\` on checkout. The token still sits in runner memory during the job.`,
  },
  {
    id: 'ch11-ex-11',
    chapter: 'ch11',
    section: 'release-gates',
    bookRef: 'Ch 11, pp. 275–276, 282–283 (Table 11.1, Figure 11.18)',
    title: 'Release gates: commit, release and publish are separate rights',
    body: `Three different rights surround a release:

- **Commit**: change the source in the repository.
- **Release**: decide that a particular commit becomes a version.
- **Publish**: upload that version where users install it.

At XZ Utils, Jia Tan got commit access in late 2022 and release rights in early 2023. With commit access alone, the altered build lines would have had to go in the repository for all to see. The **release right** let them ship in a tarball nobody else checked.

**Permit's plan vs. reality** (Table 11.1). Only Maya should release and publish, only Theo should deploy. But the secrets are repository secrets any workflow can use, and anyone with write access can edit a workflow. GitHub runs the workflow files **from the pushed branch's own copy**, with the repository's secrets. So Theo could push \`theo/try-release\` with an \`on: push\` trigger and publish without any merge, or delete an \`if: github.ref == 'refs/heads/main'\` line to deploy. In practice all three hold every right. Requiring review on pull requests to main doesn't stop a run from a branch.

**Closing the gaps** (Figure 11.18):

1. The publish job names a GitHub **environment**, \`npm-publish\`: a named bundle of protection rules and secrets that GitHub enforces before letting the job start. Required reviewers are all three students, with **prevent self-review** on, so when Maya starts v1.5.0, Theo or Jordan must approve.
2. In npm's trusted-publisher settings, require the \`npm-publish\` environment, and let the environment admit **only version tags** (\`v*\`), so branch jobs can't enter it.
3. A **tag ruleset** on \`v*\` restricts creating, moving or deleting version tags to admins, so Theo and Jordan can't push their own \`v1.5.1\` and approve each other.
4. Turn off the environment's **admin bypass**, keep the repo under Maya's own account (she is sole admin), and require 2FA for every npm publish, which also refuses stored tokens.
5. Move \`DEPLOY_KEY\` into a \`production\` environment only main can use.

Required reviewers are free for **public** repositories on GitHub's free plan, but public repos also make every workflow log public. One gap remains: as sole npm owner, Maya can still publish from her laptop with her password and a security key, unseen by any reviewer.`,
  },
  {
    id: 'ch11-ex-12',
    chapter: 'ch11',
    section: 'egress-allowlists',
    bookRef: 'Ch 11, pp. 284–285 (Figure 11.19)',
    title: 'Egress allowlists: let builds reach only the hosts they need',
    body: `A thief usually has to send stolen secrets somewhere. An **egress allowlist** names the only places a machine may open connections to, and every other outbound connection is blocked.

Permit's test job only needs the npm registry and GitHub. StepSecurity's **Harden-Runner** action enforces a list for a whole job: \`egress-policy: block\` turns it on, and hosts go under \`allowed-endpoints\` (e.g. \`registry.npmjs.org:443\`, \`github.com:443\`). Harden-Runner also logs the hosts each job contacts, which is how StepSecurity **first reported the tj-actions attack**: a watched workflow suddenly connected to \`gist.githubusercontent.com\`, a host it had never used.

**Why it's not a complete fix:**

- tj-actions leaked secrets through the **workflow's own log**, which needs no network connection at all.
- An attack that carried its memory reader inside the action wouldn't need the download.
- **Allowed hosts can carry data out.** Code with a GitHub token can push stolen data to a repo on github.com, much as the nx attack did.
- Steps on GitHub-hosted runners can use \`sudo\` and switch the blocking off. Set \`disable-sudo\`, though a step can still start a root Docker container on the runner's network, so this narrows the gap without closing it.

The real backstop is the earlier fix: keep each secret out of every job that doesn't need it.`,
  },
  {
    id: 'ch11-ex-13',
    chapter: 'ch11',
    section: 'secret-rotation',
    bookRef: 'Ch 11, pp. 285–286, 294 (Figure 11.20, Table 11.2)',
    title: 'Rotate every secret at once, and rehearse it',
    body: `To **rotate** a secret is to replace it with a new one and cancel the old one. Rotation is **atomic** when all the affected secrets are replaced together in one quick session, so that none still works for reaching the new ones.

**Why order matters** (Figure 11.20). Say an attacker stole Permit's deploy key and database password. If the team changes the password Monday but the deploy key Friday, the attacker uses the old deploy key Tuesday to deploy code that reads the new password, and that code keeps running after Friday. If both are replaced on Monday, Tuesday's attempt is refused.

**The response, in order:**

1. **Close the leak first**: remove the package, action or step that leaked, or the next run leaks the new secrets.
2. Rotate everything affected in one sitting.
3. Clean up what the attacker already did: redeploy from a trusted commit, check npm for \`permit-zones\` versions nobody on the team published, and look for new tokens, deploy keys or collaborators.

**Rehearse it.** Permit keeps a list (Table 11.2) of every secret, where it's used and how to replace it: npm publish token (shouldn't exist since trusted publishing), \`DEPLOY_KEY\`, \`DATABASE_URL\`, \`SESSION_SECRET\` (replacing it logs every user out), personal and \`gh\` GitHub tokens, SSH keys, and npm login tokens in \`~/.npmrc\`. **Twice a semester** they rotate the whole list in one sitting and time it.

**Case: Trivy** (brief, February–March 2026). Around February 27, 2026, an attacker abused a \`pull_request_target\` workflow in Aqua Security's Trivy repository and stole its secrets. Aqua's rotation was **not atomic**, and the attacker kept access through another account. On March 19 the attacker moved **76 of 77** trivy-action tags (and all seven setup-trivy tags) to malicious code and published a bad Trivy 0.69.4. The one untouched tag, 0.35.0, had been made an **immutable release** on March 4. Atomic rotation plus removing the attacker's account would have kept the new secrets safe.`,
  },
  {
    id: 'ch11-ex-14',
    chapter: 'ch11',
    section: 'coding-agents',
    bookRef: 'Ch 11, pp. 286–291 (Figures 11.21–11.24)',
    title: 'When a coding agent picks and installs the package',
    body: `A **coding agent** is a program that does programming work and executes commands on a developer's behalf. If Jordan asks Claude Code to add a CSV export, it may pick a CSV package, add it to \`package.json\` and run \`npm install\` in Jordan's terminal, so the install and every later test run **with Jordan's privileges** (Figure 11.21). By default Claude Code asks first; in **auto mode** it may install dependencies listed in \`package.json\` or the lockfile without asking, and a package it just added may count as listed.

**New risks:**

- **Hallucinated names.** Models sometimes suggest packages that don't exist (the book's made-up example is \`csv-export-helper\`). An attacker can register that name first.
- **Prompt injection**: commands hidden in text the agent reads, such as a README or an issue.

**Case: nx (August 26, 2025).** nx is a JavaScript build tool with about **six million** weekly installs. A workflow used \`pull_request_target\` and pasted PR titles into a shell command (**shell injection**, no AI needed), making it a confused deputy. The attacker stole the npm publish token and published malicious versions. Their \`postinstall\` script grabbed environment variables and GitHub/npm tokens, then ran any installed Claude Code, Gemini CLI or Amazon Q with its **permission prompts turned off**, telling it to act as a file-search agent and list secret files (Figure 11.22). Results went to a public \`s1ngularity-repository\` in the victim's own account. GitGuardian found the AI step was tried on **366** machines and worked on only **95**, many tools refusing. Wiz counted **more than 1,000** valid GitHub tokens in the stolen data.

**Defenses** (Figure 11.23):

- Only turn off permission prompts in an **isolated** container or VM without internet.
- **Deny rules** in \`.claude/settings.json\`, e.g. \`Bash(npm install *)\`. They match text, so \`npm i\`, \`npm add\` or \`sh -c "…"\` slip past; the docs call argument-matching rules fragile.
- Pair them with the **sandbox**, which limits file writes and routes connections through a proxy that checks hosts against \`allowedDomains\`. Add key folders like \`~/.ssh\` to \`sandbox.filesystem.denyRead\`. The sandbox is off by default and doesn't run on native Windows.
- The agent uses the same npm, so cooldowns and script approvals apply, unless it edits them. Deny \`npm approve-scripts\`, \`npm install-scripts\` and flags like \`--min-release-age=0\`, and review every \`allowScripts\` change.

**Trusted folders** (Figure 11.24). The keyv worm added a \`.claude/settings.json\` **hook** that ran a script at each session start, plus a \`.vscode/tasks.json\`. Once you trust a folder, both tools trust files a later \`git pull\` adds. Claude Code also runs hooks without asking in a non-repo folder inside a trusted parent, and under \`claude -p\`. So review changes to \`.claude/\` and \`.vscode/\` as carefully as code.`,
  },
]
