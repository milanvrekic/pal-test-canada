import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { GuideMockup } from '@/components/guide-mockup';
import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card } from '@/components/ui';
import { RadiusControl, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CONSENT_TEXT, isEmail, submitSignup } from '@/lib/signup';
import { guideStats } from '@/lib/study-guide';

const SIGNED_UP = 'paltest.studyGuideSignup';
const GUIDE = '/study-guide/read';

const remembered = () => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SIGNED_UP) === '1';
  } catch {
    return false;
  }
};

/**
 * The optional "free study guide" email signup. Website only: renders nothing in the iOS and Android apps.
 * Never blocks practice: it sits beside the content, and nothing else on the site needs an email.
 * The consent box starts unticked and must be ticked to sign up (CASL express consent).
 */
export function StudyGuideSignup({ source, title = 'Get the free PAL study guide', mockup = true }: { source: string; title?: string; mockup?: boolean }) {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [touched, setTouched] = useState(false);

  // After the page loads, so the pre-rendered HTML and the first client render match.
  useEffect(() => {
    if (remembered()) setState('done');
  }, []);

  if (APP_LAYOUT) return null;

  const valid = isEmail(email);
  const send = async () => {
    setTouched(true);
    if (!valid || !consent || state === 'sending') return;
    setState('sending');
    const ok = await submitSignup({ email, source, company });
    if (ok) {
      try {
        localStorage.setItem(SIGNED_UP, '1');
      } catch {}
    }
    setState(ok ? 'done' : 'error');
  };

  if (state === 'done') {
    return (
      <Card style={{ gap: Spacing.three }}>
        <ThemedText type="heading">Your study guide is ready</ThemedText>
        <ThemedText themeColor="textSecondary">
          All {guideStats.facts} facts by topic, each with its handbook page. Bookmark this page to come back to it.
        </ThemedText>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button variant="signal" label="Open the study guide" href={GUIDE} />
        </View>
      </Card>
    );
  }

  return (
    <Card style={{ gap: Spacing.three }}>
      {mockup ? <GuideMockup /> : null}
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="heading">{title}</ThemedText>
        <ThemedText themeColor="textSecondary">
          Enter your email and it opens on this page. Practice tests never need one.
        </ThemedText>
      </View>
      <TextInput
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        onSubmitEditing={() => void send()}
        placeholder="Email address"
        placeholderTextColor={theme.textSecondary}
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        aria-label="Email address"
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: touched && email && !valid ? theme.danger : theme.borderStrong }]}
      />
      {/* Honeypot: hidden from people and screen readers; bots that fill it are dropped by Netlify. */}
      <TextInput value={company} onChangeText={setCompany} tabIndex={-1} aria-hidden style={styles.honeypot} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: consent }}
        aria-checked={consent}
        onPress={() => setConsent(!consent)}
        // A checkbox ticks with Space as well as Enter; react-native-web only handles Space for buttons.
        onKeyDown={(e) => {
          if ((e.nativeEvent as { key?: string }).key !== ' ') return;
          e.preventDefault();
          setConsent((c) => !c);
        }}
        style={styles.consentRow}>
        <View style={[styles.box, { borderColor: consent ? theme.accent : theme.borderStrong, backgroundColor: consent ? theme.accent : theme.backgroundElement }]}>
          {consent ? <ThemedText style={{ color: theme.onAccent, fontSize: 14, lineHeight: 16, fontWeight: '700' }}>✓</ThemedText> : null}
        </View>
        <ThemedText type="small" style={{ flex: 1 }}>
          {CONSENT_TEXT}
        </ThemedText>
      </Pressable>
      {touched && (!valid || !consent) ? (
        <ThemedText type="small" themeColor="danger">
          {!valid ? "Check your email address. It looks like something's missing." : "Tick the box above to get the guide. It's how we know you're OK with emails."}
        </ThemedText>
      ) : null}
      {state === 'error' ? (
        <ThemedText type="small" themeColor="danger">
          That didn&apos;t go through. Check your connection and try again.
        </ThemedText>
      ) : null}
      <View style={styles.submitRow}>
        <Button variant="signal" label={state === 'sending' ? 'Opening…' : 'Get the guide'} onPress={() => void send()} disabled={state === 'sending'} />
        <ThemedText type="small" themeColor="textSecondary" style={{ flexShrink: 1 }}>
          Opens right away. No waiting for an email.
        </ThemedText>
      </View>
      <View style={[styles.fine, { borderTopColor: theme.border }]}>
        <ThemedText type="small" themeColor="textSecondary">
          Free. We never share or sell your email, and you can unsubscribe from any email in one click. From 10ten Studio,
          the makers of PAL Test Canada (milan@10tenStudio.com).{' '}
          <Link href="/privacy">
            <ThemedText type="smallBold" themeColor="accent">
              Privacy policy
            </ThemedText>
          </Link>
        </ThemedText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: RadiusControl, paddingHorizontal: Spacing.three, paddingVertical: 12, fontSize: 16 },
  fine: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.three },
  honeypot: { position: 'absolute', left: -10000, width: 1, height: 1, opacity: 0 },
  submitRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.three },
  consentRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
