// Titles and text alternatives for the Chapter 10 animations (story #92).
// Kept apart from the components so content/chapters/ch10/animations.ts can list them
// without loading the animation code.

export const missingObjectCheck = {
  title: 'One changed number reaches another clinic’s row',
  description:
    'Based on Figures 10.5 and 10.15, the booking service that 400 clinics share. Priya, user 77, works the front desk at clinic 12, Maple Street Dental. She opens appointment 5001 and changes the number in the URL to 5002. The route check asks only whether she is a signed-in clinic user, and she is, so it passes. No check asks whether row 5002 belongs to clinic 12. The query SELECT * FROM appointments WHERE id = 5002 runs, and Maple Street Dental gets back clinic 31’s 9:30 knee rehab appointment for patient 914. The fix is an object-level check: put the clinic from Priya’s verified token into the same query, WHERE id = 5002 AND clinic_id = 12. No row matches, so the handler answers 404 Not Found, which does not even reveal that appointment 5002 exists.',
}

export const rowLevelSecurity = {
  title: 'Row-level security fails closed',
  description:
    'Based on Figure 10.17 and the text after it. Clinics 12 and 31 share the appointments table, and a row-level security policy on it lets a query see only the rows whose clinic_id equals the setting app.clinic_id. In the top half, Priya’s request sets app.clinic_id to 12, from her verified token, inside its transaction, then runs SELECT id, reason FROM appointments with no WHERE clause. The policy returns only 5001, cleaning, and 5003, crown fitting; clinic 31’s rows 5002 and 5004 are left out without an error. In the bottom half, a request sets no clinic. The policy cannot read or convert app.clinic_id, so the query stops with an error and returns no rows instead of every clinic’s rows. Row-level security only does this once someone turns it on for the table, and FORCE keeps the table’s owner under the policy too.',
}
