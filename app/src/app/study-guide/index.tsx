import type { Metadata } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { GuideFact, TINTS } from '@/components/guide-fact';
import { Mnemonic } from '@/components/mnemonic';
import { ScenePhoto } from '@/components/scene-photo';
import { StudyGuideSignup } from '@/components/study-guide-signup';
import { TopicIcon } from '@/components/topic-icon';
import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card, Col, Eyebrow, Screen, Split } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { page } from '@/lib/seo';
import { GUIDE_COURSES, SCENES, guideSections, guideStats, sampleFacts } from '@/lib/study-guide';

export function generateMetadata(): Metadata {
  return page('/study-guide', {
    title: 'Free PAL study guide (CFSC and CRFSC) | PAL Test Canada',
    description: 'A free, printable PAL study guide: the key facts for the CFSC and CRFSC by topic, each cited to its page in the official handbook.',
  });
}

const TRUST = [
  { h: 'Reviewed by a certified instructor', p: 'A certified CFSC and CRFSC instructor checks every fact before it goes in.' },
  { h: 'Cited to the handbook', p: 'Each fact gives its page in the official student handbook (2014, 5th edition).' },
  { h: 'Written from the handbook, not the exam', p: "Nothing is copied from the real written or practical tests. Learn the material and you'll know the answers." },
];

export default function StudyGuideLanding() {
  const theme = useTheme();
  return (
    <Screen width="wide">
      <Split gap={Spacing.five} style={{ alignItems: 'flex-start' }}>
        <Col basis={420} style={{ gap: Spacing.four }}>
          <View style={{ gap: Spacing.two }}>
            <Eyebrow tone="signal">Free · CFSC and CRFSC</Eyebrow>
            <ThemedText type="display" accessibilityRole="header">
              Every PAL test fact, on a few printable pages
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={{ fontSize: 19, lineHeight: 29 }}>
              {guideStats.facts} key facts for the CFSC and CRFSC, the one behind each practice question, grouped by topic, each with the handbook page to read more.
              Study on screen or print it for the night before.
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
            <StudyGuideSignup source="study_guide_page" title="Get the guide free" />
          )}
        </Col>
      </Split>

      <View style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ gap: Spacing.one }}>
          <Eyebrow>See it done right</Eyebrow>
          <ThemedText type="title" accessibilityRole="header">
            What safe handling looks like
          </ThemedText>
          <ThemedText themeColor="textSecondary">Key rules shown done right, each with its handbook page.</ThemedText>
        </View>
        <Split>
          {SCENES.map((s) => (
            <Col key={s.id} basis={260}>
              <ScenePhoto scene={s} />
            </Col>
          ))}
        </Split>
      </View>

      <View style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ gap: Spacing.one }}>
          <Eyebrow>Inside the guide</Eyebrow>
          <ThemedText type="title" accessibilityRole="header">
            What a page looks like
          </ThemedText>
          <ThemedText themeColor="textSecondary">The two checks every course starts with, plus two entries exactly as they appear in the guide.</ThemedText>
        </View>
        <Split>
          <Col>
            <Mnemonic id="vital-four-acts" tint={theme.tintBlue} layout="list" />
          </Col>
          <Col>
            <Mnemonic id="prove" tint={theme.tintGreen} layout="list" />
          </Col>
        </Split>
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
                <View style={styles.tiles}>
                  {guideSections(c.id).map((s, i) => (
                    <View key={s.id} style={styles.tileRow}>
                      <View style={[styles.tile, { backgroundColor: theme[TINTS[i % TINTS.length]] }]}>
                        <TopicIcon topic={s.topic} size={20} color={theme.text} />
                      </View>
                      <ThemedText type="small" style={{ flex: 1 }}>
                        {s.label}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {s.facts.length}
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
  tiles: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.four, rowGap: Spacing.two },
  tileRow: { flexBasis: 200, flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  tile: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
