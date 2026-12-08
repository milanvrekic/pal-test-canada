import type { Metadata } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { GuideFact, TINTS } from '@/components/guide-fact';
import { StudyGuideSignup } from '@/components/study-guide-signup';
import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card, Col, Eyebrow, Screen, Split } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { page } from '@/lib/seo';
import { GUIDE_COURSES, guideSections, guideStats, sampleFacts } from '@/lib/study-guide';

export function generateMetadata(): Metadata {
  return page('/study-guide', {
    title: 'Free PAL study guide (CFSC and CRFSC) | PAL Test Canada',
    description: 'A free, printable PAL study guide: the key facts for the CFSC and CRFSC by topic, each cited to its page in the official handbook.',
  });
}

const TRUST = [
  { h: 'Reviewed by a certified instructor', p: 'Every fact is checked by a certified CFSC and CRFSC instructor before it is published.' },
  { h: 'Cited to the handbook', p: 'Each fact gives its page in the official student handbook (2014, 5th edition), so you can read more.' },
  { h: 'Never from the real exam', p: 'Written from the handbook topics. Nothing is taken from the real written or practical tests.' },
];

export default function StudyGuideLanding() {
  const theme = useTheme();
  return (
    <Screen width="wide">
      <Split gap={Spacing.five} style={{ alignItems: 'flex-start' }}>
        <Col basis={420} style={{ gap: Spacing.four }}>
          <View style={{ gap: Spacing.two }}>
            <Eyebrow tone="signal">Free study guide</Eyebrow>
            <ThemedText type="display" accessibilityRole="header">
              The PAL study guide
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={{ fontSize: 19, lineHeight: 29 }}>
              Everything our practice tests cover for the CFSC and CRFSC, one fact at a time, grouped by topic, each with the
              handbook page where you can read more. Read it on screen or print it.
            </ThemedText>
          </View>
          <View style={[styles.stats, { borderColor: theme.border }]}>
            {[
              [guideStats.facts, 'key facts'],
              [guideStats.topics, 'topics'],
              [guideStats.pages, 'handbook pages cited'],
            ].map(([n, label]) => (
              <View key={label} style={{ flex: 1, gap: 2 }}>
                <ThemedText type="stat" style={{ fontSize: 34, lineHeight: 38 }}>
                  {n}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {label}
                </ThemedText>
              </View>
            ))}
          </View>
          <View style={{ gap: Spacing.three }}>
            {TRUST.map((t) => (
              <View key={t.h} style={styles.trustRow}>
                <View style={[styles.check, { backgroundColor: theme.successBg }]}>
                  <ThemedText themeColor="success" style={{ fontSize: 14, lineHeight: 16, fontWeight: '700' }}>
                    ✓
                  </ThemedText>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText type="bold">{t.h}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {t.p}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        </Col>
        <Col basis={380} style={{ gap: Spacing.three }}>
          {APP_LAYOUT ? (
            <Card style={{ gap: Spacing.three }}>
              <ThemedText type="heading">Practise in the app</ThemedText>
              <Button variant="signal" label="Start practising" href="/" />
            </Card>
          ) : (
            <StudyGuideSignup source="study_guide_page" />
          )}
        </Col>
      </Split>

      <View style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ gap: Spacing.one }}>
          <Eyebrow>Inside the guide</Eyebrow>
          <ThemedText type="title" accessibilityRole="header">
            What a page looks like
          </ThemedText>
          <ThemedText themeColor="textSecondary">Two real entries from the first topic, as they appear in the guide.</ThemedText>
        </View>
        <Card style={{ gap: Spacing.two }}>
          <ThemedText type="subheading">The Vital Four ACTS and PROVE</ThemedText>
          {sampleFacts.map((q, i) => (
            <GuideFact key={q.id} q={q} n={i + 1} />
          ))}
        </Card>
      </View>

      <View style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ gap: Spacing.one }}>
          <Eyebrow>Contents</Eyebrow>
          <ThemedText type="title" accessibilityRole="header">
            Both courses, topic by topic
          </ThemedText>
        </View>
        <Split>
          {GUIDE_COURSES.map((c) => (
            <Col key={c.id}>
              <Card style={{ gap: Spacing.three, flexGrow: 1 }}>
                <View style={{ gap: 2 }}>
                  <ThemedText type="heading">{c.short}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {c.name}
                  </ThemedText>
                </View>
                <View style={styles.chips}>
                  {guideSections(c.id).map((s, i) => (
                    <View key={s.id} style={[styles.chip, { backgroundColor: theme[TINTS[i % TINTS.length]] }]}>
                      <ThemedText type="small">
                        {s.label} <ThemedText type="small" themeColor="textSecondary">{s.facts.length}</ThemedText>
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </Card>
            </Col>
          ))}
        </Split>
      </View>

      <Card style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <ThemedText type="heading">Rather practise right away?</ThemedText>
        <ThemedText themeColor="textSecondary">Every practice test is free, with no account and no email.</ThemedText>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button variant="secondary" label="Start practising" href="/" />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.three, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: Spacing.three },
  trustRow: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  check: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});
