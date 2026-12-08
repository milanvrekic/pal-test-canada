// The website's study guide signup. Web only: the iOS and Android apps never show the form or collect an email.
// Submissions go to Netlify Forms (form "study-guide", registered by public/forms.html). See docs/email-capture.md.

/** Shown next to the consent box and stored with every signup as the record of what the person agreed to (CASL). */
export const CONSENT_TEXT =
  'Yes, 10ten Studio may email me study tips and news about PAL Test Canada and its other outdoor apps (Huntable, Shootable, Fishable, Campable). I can unsubscribe at any time.';
/** Bump when CONSENT_TEXT changes, so each signup records which wording it agreed to. */
export const CONSENT_VERSION = '2026-12-08';

export const isEmail = (s: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Sends one signup. `company` is the honeypot: people never see it, bots fill it. Resolves to whether it arrived. */
export async function submitSignup(input: { email: string; source: string; company?: string }): Promise<boolean> {
  const body = new URLSearchParams({
    'form-name': 'study-guide',
    email: input.email.trim(),
    consent: 'yes',
    consent_text: CONSENT_TEXT,
    consent_version: CONSENT_VERSION,
    source: input.source,
    company: input.company ?? '',
  });
  if (__DEV__) {
    console.log('[study guide signup]', Object.fromEntries(body));
    return true;
  }
  try {
    const res = await fetch('/forms.html', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: body.toString() });
    return res.ok;
  } catch {
    return false;
  }
}
