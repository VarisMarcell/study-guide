// Titles and text alternatives for the Chapter 7 animations (story #89).
// Kept apart from the components so content/chapters/ch07/animations.ts can list them
// without loading the animation code.

export const badFeatureFile = {
  title: 'One bad file, two failures, one safe answer',
  description:
    'Based on Figures 7.3, 7.7 and 7.16, Cloudflare\'s outage of November 18, 2025. A generated feature file with more than 200 features, past the proxy\'s limit of 200, reaches two versions of the proxy. In the newer proxy, written in Rust, the limit check returns an error, unwrap panics, and visitors get 500-range errors from 11:28 UTC. The older proxy raises no error and gives every request a bot score of 0, which means "not evaluated", but a site rule that blocks scores below 30 reads it as a bot, so sites block their own visitors. The third column shows the safe answer: the limit check returns an error, the proxy refuses the file and raises an alert, and it keeps serving with the last good file. Data a system generates for itself is still untrusted input where another program reads it.',
}

export const stranglerFig = {
  title: 'The strangler fig: one feature at a time',
  description:
    "Based on Figure 7.14. Customers send every request to a facade, which routes each feature to whichever system now owns it. At first all four features, search, enroll, billing, and grades, go to the old system. Then search, enroll, and billing move to the new system one at a time, and the facade's route for each switches from the old system to the new one. Grades has not moved yet and still goes to the old system. Throughout the migration customers use the same interface, because the contract they see holds still.",
}
