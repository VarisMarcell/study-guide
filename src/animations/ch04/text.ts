// Titles and text alternatives for the Chapter 4 animations (story #86).
// Kept apart from the components so content/chapters/ch04/animations.ts can list them
// without loading the animation code.

export const permissionRules = {
  title: 'Permission rules: allow, ask, deny',
  description:
    'Based on Figure 4.2. Three lanes hold the rules for the shipping rate quote example. In the allow lane, editing the rate quote and running the test suite go straight through without asking. In the ask lane, adding a dependency and pushing the branch stop at a person and wait for approval. In the deny lane, reading production credentials and deploying to production hit a barrier and never run. Claude Code checks the rules in a fixed order, deny first, then ask, then allow, so a narrow allow rule cannot override a broad deny. The rules are enforced by the harness, not the model, so nothing in a prompt can change them.',
}

export const mutationTesting = {
  title: 'Mutation testing: would the tests notice a bug?',
  description:
    'Based on Figures 4.6 and 4.7. The original line of the rate quote reads "if dim > weight". Four mutants are made, each a copy with one small edit to the comparison: less than, greater than or equal, equal, and less than or equal. Every test is run against each mutant. Three mutants make at least one test fail, so they are killed. The greater-than-or-equal mutant survives, because every test still passes: no test checks a box whose dimensional weight equals its actual weight. The mutation score is 3 of 4 mutants killed, and the survivor points at the exact check the suite is missing, which line coverage would never show.',
}
