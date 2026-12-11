import type { Explanation } from '../../types'

// Code to Production: explanations (epic #3). Format: docs/adr/002-content-format.md
export const explanations: Explanation[] = [
  {
    id: 'ch04-ex-01',
    chapter: 'ch04',
    section: 'permission-rules',
    bookRef: 'Ch 4, pp. 49–51 (Figures 4.1, 4.2)',
    title: 'Before the pull request: who decides what the agent may do',
    body: `Agents now write code faster than teams can read it, and review has fallen behind. A 2026 study of **33,596** agent-authored pull requests found that **61%** had no recorded review at all and **84%** were either unreviewed or reviewed only by other agents. Only about **16 in 100** got a review from a person. So the chapter asks: what gates should a change pass on its way to production?

The first gates come before any pull request exists. The running example is a **shipping rate quote** service. Editing files and rerunning tests are routine, but an agent could just as easily install an unknown package or read production carrier credentials. A design where the system must stop for a person's decision before certain actions is called **human in the loop**.

Claude Code expresses this as **permission rules**:

- **allow**: Effect: runs without asking; Rate-quote example: edit the service, run the tests
- **ask**: Effect: waits for a person to confirm; Rate-quote example: add a dependency, push the branch
- **deny**: Effect: never runs; Rate-quote example: read production credentials, deploy

When rules overlap, **deny is checked first, then ask, then allow**, so a narrow allow can never override a broad deny.

Other layers:

- A **\`PreToolUse\` hook** is a script that fires ahead of each tool call and can stop it outright, for example any command that would push to \`main\`.
- **Auto mode** swaps most routine prompts for a classifier model that reviews each action first. It blocks actions that exceed what was asked, aim at infrastructure it does not recognize, or seem steered by hostile content the agent read. A rule marked ask still stops for a person.
- Put the rules in the project's \`.claude/settings.json\` and commit it so the whole team shares them. \`/permissions\` lists every active rule and where it came from.

Key point: Claude Code enforces these rules **itself, separately from the model**, so wording in a prompt or in \`CLAUDE.md\` cannot loosen them.`,
  },
  {
    id: 'ch04-ex-02',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'Ch 4, pp. 51–54 (Figures 4.3–4.5)',
    title: 'The green suite: why passing tests and high coverage can mislead',
    body: `A passing suite only proves that **no test failed**. When the same agent writes both the code and its tests, the tests tend to share the code's wrong assumptions.

**Coverage** measures which lines or branches ran during the tests. It says nothing about whether a test would notice a bug. A study of more than **31,000** generated test suites for **five** large Java systems (Inozemtseva and Holmes, ICSE 2014) found coverage only low-to-moderately correlated with catching faults once suite size was held constant. Their advice: use coverage to find under-tested code, not as a quality target.

**The rate-quote rule.** Carriers bill the **billable weight**: the greater of the actual weight and the **dimensional weight** (length × width × height ÷ a published divisor; FedEx uses **139** for inches).

- Small, heavy box: 10 × 7 × 6 = 420 cu in ÷ 139 ≈ 3 lb, actual 22 lb, so **22 lb** is billed.
- Large, light box: 24 × 18 × 18 = 7,776 cu in ÷ 139 ≈ 56 lb, actual 14 lb, so **56 lb** is billed.

**Two ways a generated test checks nothing:**

- An **Unknown Test** has **no assertion at all**. It calls the code, so the branch shows as covered, but it can never fail. In a study of four language models on three Java benchmarks, Unknown Tests appeared in **8–77%** of the generated suites. EvoSuite, a search-based generator with no language model, stayed at **7% or less** because its design builds in assertions.
- The test asserts the **wrong value**. In the first systematic study of ChatGPT's unit tests, **every** assertion failure the authors inspected came from an incorrect assertion the model wrote, not from a bug in the code.

An empty test is not harmless: it passes, raises coverage and makes the pull request **look** well tested. The gate you actually need asks whether the tests would fail if the code had a bug.`,
  },
  {
    id: 'ch04-ex-03',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'Ch 4, pp. 55–58 (Figures 4.6–4.10)',
    title: 'Mutation testing: plant a bug and see if a test notices',
    body: `**Mutation testing** checks the tests themselves. Make copies of the code, each with one small change (a **mutant**), and run the suite against each one:

- at least one test fails → the mutant is **killed**
- every test still passes → the mutant **survived**

The **mutation score** is the share of mutants killed. It grades the **suite**, not the code.

Example from the rate quote: the original line is \`if dim > weight:\`. Mutants change \`>\` to \`<\`, \`>=\`, \`==\` and \`<=\`. If three are killed and \`>=\` survives, the score is **3 of 4**, and the survivor tells you exactly which edit no test can detect.

**Cost** is the usual objection: one full test run per mutant. Google's answer was to mutate only the **lines a change touches**, at most one mutant per line, and suppress "uninteresting" ones (such as logging statements). The median number of mutants per change fell from **820 → 77 → 7**. Developers see only surviving mutants, **at most seven per file**, during code review. Over **six years** the share of mutants developers judged productive rose from **15% to 89%**.

Other data points:

- **Facebook:** more than **15,000** mutants, and more than half survived a suite with unit, integration and system tests (the sample deliberately avoided easy-to-catch mutants).
- **Microsoft (.NET):** don't chase a 100% score; focus on code where a missed bug costs the most.
- **Stryker** (JavaScript, C#, Scala) can test only code changed since a given git target.

**Limit:** a University of Toronto replication found coverage and mutation score are reasonable signals when the code is correct, but **unreliable when the code is already buggy**. If tests are written from buggy output, they can "kill" the mutant that is actually the correct fix.

Takeaway: run mutation on the lines a change touches, and read every survivor as a spot where the code could be altered and no test would object.`,
  },
  {
    id: 'ch04-ex-04',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'Ch 4, pp. 58–60 (Figures 4.11, 4.12; Table 4.1)',
    title: 'Property-based testing: state the rule, let the library pick inputs',
    body: `Example-based tests check the inputs someone thought of. The bug usually hides in one nobody imagined, such as a box whose dimensional weight **exactly equals** its actual weight. A model asked for more tests picks examples from the same understanding that produced the code.

In **property-based testing** you write a **property**: a rule about input and output that should hold for **every** input in a range. The library (fast-check for JavaScript, Hypothesis for Python) then:

1. generates inputs
2. checks the rule on each
3. when one fails, **shrinks** it to a smaller input that still fails
4. reports that small case for you to read

For the rate quote the property is one line: \`billable(pkg) == max(pkg.weight, dim_weight(pkg))\`.

Evidence it works:

- **QuickCheck** (Claessen and Hughes, Haskell, **2000**) found **3 bugs** in two theorem provers the authors wrote themselves, all caused by unstated assumptions about the input. Example tests can't catch an assumption the test writer shares.
- **Amazon** used property-based checks (with other lightweight formal methods) on **ShardStore**, a storage node used by S3, in CI. It kept **16 issues** out of production; the concurrency bugs came from model checking working alongside the properties.
- fast-check keeps a record of bugs its users found in projects such as underscore.js, jest and jasmine.

Properties come straight from rules the plan already states:

- **price is never negative**: a discount or rounding step that goes below zero
- **heavier package, same box, never costs less**: a rate table read backwards
- **billable weight = max(actual, dimensional)**: the comparison written the wrong way
- **unserved destination returns no price**: a fallback that prices the unservable`,
  },
  {
    id: 'ch04-ex-05',
    chapter: 'ch04',
    section: 'contract-testing',
    bookRef: 'Ch 4, pp. 60–61 (Figure 4.13)',
    title: 'The boundary gate: contract testing and can-i-deploy',
    body: `The rate quote depends on a **carrier service** owned by another team that ships on its own schedule. **Contract testing** tests that boundary by checking each side **in isolation** against a shared, recorded agreement (the **contract**). The tool **Pact** calls that record a **pact**.

**On the pull request:**

- The rate quote's tests run against a **mock** carrier, and the requests and expected responses are written into the **pact file**.
- The carrier service's tests **replay** that file against the real service.
- Neither side needs the other running, so it's fast enough for every PR.

**Before a deploy:** passing on the PR only shows the two sides agree with the file. It does not stop you from deploying something incompatible with what is actually running. That is the job of **\`can-i-deploy\`**, which checks the version about to ship against the version already in production. A rate quote that reads a field the production carrier hasn't shipped yet stops here.

The alternative is a **release train**, where every service is tested and deployed together as one set. \`can-i-deploy\` exists to avoid that bottleneck.

**Pending pacts:** without this setting, a consumer that publishes a new expectation early breaks the provider's build for a feature the provider never agreed to. With it, the provider's build fails only when it breaks an expectation it **already** supported.`,
  },
  {
    id: 'ch04-ex-06',
    chapter: 'ch04',
    section: 'static-analysis',
    bookRef: 'Ch 4, pp. 62–64 (Figures 4.14–4.16; Table 4.2)',
    title: 'Types and static analysis: cheap, fast and partial',
    body: `Static gates learn about the code **without running it**, and they're the only gates here a developer sees before opening a PR.

**Types: real but modest value.** Two studies checked already-committed bugs:

- JavaScript: Flow 0.30 and TypeScript 2.0 would each have caught **15%** of public bugs.
- Python: **mypy** could have prevented **15%** of corrective defects.

That is roughly **one bug in seven**.

**Strictness is a choice.** Pyright has four rule sets (off, basic, standard, strict) and defaults to **standard**, so strict only happens if a team asks. Even strict mypy is silenced by a \`cast\` or a \`# type: ignore\` comment, and an agent that can't satisfy the checker can reach for one easily. A clean type check doesn't prove the types are sound.

**Security scanning.** First question: **does a finding block anything?** GitHub's **code scanning merge protection** stops a PR with potential vulnerabilities from merging; without it, findings are easy to scroll past.

A **diff-aware scan** (Semgrep's term) looks only at changes in modified files with **no cross-file analysis**. If user input enters in a changed file and reaches a database query in an unchanged file, the PR scan misses it. Teams that rely on diff-aware scans must schedule a **full scan** too.

**Trust:** Google admits a new check to code review only if developers feel it flags a real issue at least **90%** of the time. An ignored finding hurts trust whether or not it was right.

- **strict types**: Catches: about 1 bug in 7; Misses: anything a cast or ignore hides
- **full scan**: Catches: source-to-sink paths across the repo; Misses: nothing, but too slow for every PR
- **diff-aware scan**: Catches: issues in touched files; Misses: paths that cross files
- **merge protection**: Catches: blocks the PR; Misses: findings with no blocking rule`,
  },
  {
    id: 'ch04-ex-07',
    chapter: 'ch04',
    section: 'secrets',
    bookRef: 'Ch 4, pp. 64–66 (Figures 4.17, 4.18)',
    title: 'Secrets in the diff: block at the push, rotate after a leak',
    body: `Leaked credentials aren't a rare one-off. GitGuardian counted **28.65 million** new hardcoded secrets in public GitHub commits in 2025, up **34%** from the year before, and found internal repositories about **6 times** more likely than public ones to contain one. An agent whose test needs a real key may just paste it into the fixture.

**Where the gate sits matters:**

- **local **pre-commit hook****: the committer, with \`--no-verify\`
- ****push protection**, as shipped**: anyone with write access, by typing a reason
- **push protection, **bypass restricted****: only a reviewer the organization names
- **scan after it's public**: nobody can undo it; rotating is the only fix

So: keep the local hook for speed, but make the **blocking** check a server-side one that the committer has no way to skip. GitHub's push protection stops a push that contains a secret before it lands in the repo, but by default it only slows people down and logs who bypassed it. Making bypass require someone else's approval is a separate setting.

**After a leak:** rewriting history removes the key only from **your** repository. Forks, clones, caches and the event stream may already have it. GitHub's own guidance is that the **first step is to revoke or rotate** the credential. Revoking at the provider disables every copy at once. Treat any key that has left your machine as **compromised**.`,
  },
  {
    id: 'ch04-ex-08',
    chapter: 'ch04',
    section: 'secrets',
    bookRef: 'Ch 4, pp. 68–69 (Figures 4.21, 4.22)',
    title: "The pipeline's own credentials: OIDC and pull_request_target",
    body: `The pipeline holds credentials worth more than anything in a diff. A cloud key stored in repository settings is usable by **every workflow**, and GitHub states that anyone with **write access** can read every secret in the repo.

**OpenID Connect (OIDC)** removes the stored key. The workflow proves to the cloud provider which repository and job it is, and gets a **short-lived token for one job** that expires on its own, so there's nothing to leak or rotate. The provider issues it only if the token's **claims** (repository, branch, and so on) match the conditions in the role's **trust policy**.

That trust policy is now the security boundary. Amazon warns that if the subject condition \`token.actions.githubusercontent.com:sub\` isn't limited to your organization or repository, **jobs from repositories you don't control** can assume the role in your AWS account.

**\`pull_request_target\` trap:** this trigger runs with **elevated trust** so it can act on PRs from forks. The job gets the base repo's \`GITHUB_TOKEN\` plus repository and organization secrets. That's safe only while the job never runs the contributor's code. If someone later edits the workflow to **check out and build the contributor's branch**, a stranger's build commands can reach every one of those secrets.`,
  },
  {
    id: 'ch04-ex-09',
    chapter: 'ch04',
    section: 'hallucinated-dependencies',
    bookRef: 'Ch 4, pp. 66–68 (Figures 4.19, 4.20)',
    title: 'The dependency that does not exist: slopsquatting',
    body: `A made-up package name fails to install only **until somebody registers it**. After that, the same install command quietly succeeds and pulls in a stranger's code.

**How often models invent packages:**

- One study generated **576,000** code samples from **16** models in Python and JavaScript. At least **5.2%** of packages recommended by commercial models didn't exist, versus **21.7%** for open-source models, with **205,474** distinct invented names.
- A 2026 replication on **five** frontier models found them much closer together but still **4.62–6.10%**.

**Why attackers care:** names repeat. Re-running each prompt that produced a fake package **10** more times, **43%** of invented names came back every time, while **39%** never came back.

Registering an invented name so installs run your code is called **slopsquatting**. The term came out of an **April 2025** conversation and caught on after it was posted on Mastodon. A year earlier, a Lasso Security researcher registered an **empty** PyPI package under a name models kept suggesting and saw **more than 30k** real downloads in **three months**.

**Checking names against the registry isn't enough on its own:** an attacker can register the name at any time, after which it passes the check.

**What the pipeline can enforce:**

1. **Frozen installs.** \`npm ci\` refuses to run if the lockfile and \`package.json\` disagree and never rewrites either, so a build can't silently pick up an unreviewed dependency.
2. **Careful naming by a person.** OpenSSF's npm guidance: start from the project you want and copy the package name from **its own docs**, because npm doesn't verify organizations and names are first-come, first-served.

Treat each new dependency as a separate decision that gets reviewed, and let the lockfile pass that decision on to all later builds.`,
  },
  {
    id: 'ch04-ex-10',
    chapter: 'ch04',
    section: 'agent-review',
    bookRef: 'Ch 4, pp. 69–72 (Figures 4.23–4.26)',
    title: 'The reviewing agent: fresh context, advisory output',
    body: `Reviewing isn't the same job as writing. Self-Correction Bench tested **14** open-source models without extended reasoning and found a **64.5%** **self-correction blind spot**: a model fixes an error when told the **user** made it, but leaves the identical error alone when it's attributed to **itself**.

**Fresh context wins.** A controlled study compared a review in a **fresh session** (no access to the conversation that produced the work) against three setups that kept the conversation within reach. The fresh session scored best, and a second review in the **same** session scored worst. The author's reading is that a second look alone adds nothing, so the gain must come from the fresh context.

In Claude Code each subagent has its **own context window**, prompt, tools and permissions. Start a review subagent with **only the plan and the diff**, read-only access, and none of the false starts or reasoning from the main session.

**Measured results are modest:**

- Google: authors resolve **7.5%** of all reviewer comments by applying an ML-suggested edit.
- Google's best-practice commenter: usefulness rating plateaued around **54%**. The authors note that trust drops quickly after a few bad suggestions, and they responded by filtering out the kinds of comment developers turned down.
- Meta: showing AI-suggested fixes to **reviewers** made reviews take **over 5%** longer; showing them only to **authors** removed the slowdown.

**Anthropic Code Review** runs several agents, each hunting one class of issue (logic errors, security vulnerabilities, broken edge cases, subtle regressions), then a **verification** step checks each finding against real code behavior to drop false positives. It is **advisory**: findings carry severity tags, and the check always completes **neutral**, so it never blocks a merge. To gate on it, your own CI must read the severity breakdown.

Rule of thumb: give the reviewer just the plan and the diff, treat its output as advice unless you build a check that reads it, and judge it by **how many of its comments a person acts on**.`,
  },
  {
    id: 'ch04-ex-11',
    chapter: 'ch04',
    section: 'evals',
    bookRef: 'Ch 4, pp. 72–74 (Figures 4.27, 4.28)',
    title: 'Evals: grading the parts that answer differently each time',
    body: `Every earlier gate assumes the same input gives the same output. Part of the rate quote doesn't: a model **repairs badly typed addresses** before the zone lookup, and it can fix the same address several different ways (one run might drop the apartment number). One assertion can't check that.

An **eval** grades a probabilistic component over a **held-out set of cases** and reports a **pass rate**. Anthropic recommends running evals in CI on every agent change and model upgrade. Two kinds:

- **Capability eval:** starts hard and asks what the component can do at all.
- **Regression suite:** once the pass rate is high, the same cases run continuously to catch **drift**.

**Model judging model.** At volume, a model does the grading. MT-Bench found strong model judges agree with human preferences **over 80%** of the time, the same rate humans agree with each other. That's good, but it's also a ceiling, so calibrate the judge against human experts first.

**Noise.** A pass rate comes from a sample, so it can move a few points with nothing changed. Before failing a build because a score went from **91 to 89**, you need **error bars** and a **sample size chosen in advance** (Evan Miller's point that evals are experiments).

**Pinned model ≠ pinned behavior.** Anthropic notes that infrastructure updates can slightly change behavior even when the model ID and weights are the same. In the book's scenario, no deploy happened and no test failed, yet the nightly eval dropped far below the bar as the address corrector began mangling apartment numbers. Only the eval noticed.`,
  },
  {
    id: 'ch04-ex-12',
    chapter: 'ch04',
    section: 'risk-tiers',
    bookRef: 'Ch 4, pp. 74–75 (Figure 4.29)',
    title: 'The rubber stamp: why human approval is the weakest gate',
    body: `A required approval looks strong, but it's the only gate that depends on **someone paying attention**. Google's study of its own review system found most changes are small, have one reviewer, and get no comment beyond the approval itself.

**Speed and size matter:**

- **Cisco**, 2,500 reviews: reviewers reading **under 400 lines/hour** were above average at finding defects; above **450 lines/hour**, defect density found was below average in **87%** of cases.
- **Google's guidance:** about **100 lines** is usually a reasonable change size and **1,000** is usually too large, but it's left to the reviewer's judgment.
- **Qt, VTK and ITK:** low review coverage and low reviewer participation were linked to up to **2** and **5** extra post-release defects per component.

**Agent work makes it worse.** LinearB's 2026 benchmarks: AI-generated PRs wait several times longer before anyone opens them, are then reviewed about **twice as fast**, and merge far less often. Stack Overflow's 2025 survey: **46%** of developers distrust AI accuracy, **33%** trust it, and only **3%** highly trust it.

So spreading human attention evenly over every change can't keep up. That's the case for **risk tiers**.`,
  },
  {
    id: 'ch04-ex-13',
    chapter: 'ch04',
    section: 'risk-tiers',
    bookRef: 'Ch 4, pp. 75–77 (Figure 4.30)',
    title: 'Risk tiers and enforcing them in the repository',
    body: `A **risk tier** classifies a change by **what it costs if it's wrong**, which decides which gates it must pass and whether a human must approve. GitLab's handbook grades production changes **C1 to C4**: the top tier needs weeks of lead time, expert review, approval from outside the team and live sign-off with on-call; the bottom tier (very low risk, common or fully automated) needs **no approval**.

**The rate quote, tiered:**

- **billable-weight rule**: Why: decides what customers pay; Gates: mutation, properties, contract, reviewer, **outside reviewer**
- **carrier integration**: Why: breaks quietly downstream; Gates: contract, can-i-deploy, reviewer
- **address corrector**: Why: fails probabilistically; Gates: eval clears the bar, reviewer
- **button label**: Why: a fix to wording; Gates: static checks, no approval

**Making GitHub enforce it:**

- **Code owners:** a person or team named responsible for files, auto-requested for review, and (with branch protection) **required** to approve. Owners and admins can still bypass unless **"Do not allow bypassing the above settings"** is selected.
- **Dismiss stale approvals** when new commits are pushed (agents keep pushing after review).
- **Require approval of the most recent reviewable push**, so someone other than the last pusher approves.
- PR authors already can't approve their own PRs.
- **Protected environments** for deploys: required reviewers must approve, and **Prevent self-review** stops whoever triggered the deploy from approving it.

**Decide the tier at the moment the plan is approved**, before any diff exists, and record it somewhere the pipeline can read. That way a person's limited time is spent only on changes where an error would cost more than the review itself.`,
  },
]
