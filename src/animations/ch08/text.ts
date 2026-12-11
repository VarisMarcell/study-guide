// Titles and text alternatives for the Chapter 8 animations (story #90).
// Kept apart from the components so content/chapters/ch08/animations.ts can list them
// without loading the animation code.

export const expandContract = {
  title: 'Renaming a column in six steps: expand and contract',
  description:
    "Based on Figure 8.10, renaming grade to final_grade in the enrollments table. Six panels show student 4417's row, which holds the grade A-, at each step. Step 1 adds an empty final_grade column, so the row reads A- and NULL; the code still reads and writes grade. Step 2 ships code that writes to both columns but still reads grade. Step 3 is the backfill: a background job copies the existing A- into final_grade. Step 4 ships code that reads final_grade and keeps writing both. Step 5 stops using grade, so the code reads and writes final_grade only. Step 6 drops the old column, leaving only final_grade. Steps 1 and 2 expand the schema, steps 3 to 5 move the data and the code to the new column, and step 6 contracts. Every step before the last can be undone by going back one step; dropping the column cannot be undone.",
}

export const nPlusOne = {
  title: 'N+1 queries: 31 trips to the database or 2',
  description:
    'Based on Figure 8.16, a page that lists 30 sections with their instructors. Each bar is one trip to the database, drawn one after another in the order they run. On the left, the page runs one query for the sections and then one more for each of the 30 instructors, 31 trips in all, because reading section.instructor through an ORM looks like reading a field. On the right, the page runs one query for the sections and one query that fetches all 30 instructors with WHERE id IN (the 30 ids), 2 trips in all. It is the same page and the same data, and queries that run in sequence add up, so the 31 trips cost more even when none of them is slow.',
}
