# Study guide email capture (website only)

An optional "free PAL study guide" signup on paltest.ca. The iOS and Android apps never show it and never ask for an
email: `StudyGuideSignup` renders nothing when `APP_LAYOUT` is true, and the study guide pages are not linked from the apps.

## Where it appears
- `/study-guide`: landing page with the form (indexed, linked from the web footer).
- End of every guide (`/guides/<slug>`), above the app cards.
- After signing up, the form becomes a link to `/study-guide/read` (noindex, left out of the sitemap). The browser
  remembers the signup, so returning visitors see the link straight away.

Practice tests, flashcards and everything else stay open with no email.

## The study guide
`/study-guide/read` is built from the reviewed question bank at build time: every non-draft question's correct answer
and explanation, grouped by course and topic, with the same handbook citation the quiz shows. It adds no wording of its
own, so it stays in step with the bank and the "every fact cites a page" rule. Print or save as PDF from the page.

## Storage: Netlify Forms
- Form `study-guide`, registered by `app/public/forms.html` (Netlify scans it at deploy). The component posts to
  `/forms.html` as `application/x-www-form-urlencoded`. Field names must match in both files.
- **Form detection must be on** for the site (Netlify: Project configuration → Forms → Enable form detection), then
  redeploy. Submissions show under Forms → study-guide; add an email notification there if wanted.
- Fields: `email`, `consent` (always `yes`; the button refuses without it), `consent_text` and `consent_version`
  (the exact wording agreed to), `source` (`study_guide_page` or `guide_<slug>`), `company` (honeypot).
- Export as CSV from the Forms page. Form submissions count toward the Netlify team plan's usage.

## Sending emails (CASL)
Nothing sends email yet. Before the first send, move the list to an email service (Buttondown, MailerLite, Brevo…)
by CSV import or a Netlify outgoing webhook, and make sure every email has:
- the sender's name (10ten Studio) and a **mailing address** plus an email or web contact,
- a working unsubscribe link, honoured within 10 business days,
- content that matches the consent wording (study tips and news about PAL Test Canada, Huntable, Shootable, Fishable,
  Campable).

Keep the submission records: under CASL the sender must be able to prove consent. If the consent wording changes,
update `CONSENT_TEXT` and bump `CONSENT_VERSION` in `app/src/lib/signup.ts`, and update the privacy policy.
