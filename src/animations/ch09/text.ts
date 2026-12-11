// Titles and text alternatives for the Chapter 9 animations (story #91).
// Kept apart from the components so content/chapters/ch09/animations.ts can list them
// without loading the animation code.

export const retentionPileUp = {
  title: 'Ten years of never deleting',
  description:
    "Based on Figure 9.3. A campus recreation center collects dues from members' bank accounts. 3,000 people join each year and each stays two years, so there are always about 6,000 current members. If the center never deletes a row, the bars grow year by year: current members level off at about 6,000 from Year 2, while former members whose bank details were kept keep piling up, 3,000 more each year. By Year 10 the table holds 30,000 bank accounts, and 24,000 of them belong to people who have left, four of every five. An attacker who copies the table in Year 10 takes five times as many accounts as the center needs for next month's dues.",
}

export const erasureFanOut = {
  title: 'Erasure fan-out: a row for every copy',
  description:
    'Based on Figures 9.6 and 9.13. In the top row, one deletion job tries to erase member 2291 from four systems with no shared commit. The database fields are cleared and the cache entry is deleted, then the job crashes at the search index, and the warehouse is never reached. Staff search still finds the member, and nothing records the steps left undone. In the bottom half, erasure request 77 is written first, with one row per system: database, cache, search_index, warehouse and payment_co. A worker for each system deletes its copy and marks its row done. The search index fails on its first and second attempts and stays pending, so it is retried, and on the third attempt it is done. The request closes only when every row is done. A retry that finds nothing left to delete counts as success.',
}
