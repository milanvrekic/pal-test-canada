import type { Metadata } from 'expo-router/server';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { GuideFact, TINTS } from '@/components/guide-fact';
import { HandoffCards } from '@/components/handoff-cards';
import { Mnemonic, hasMnemonic } from '@/components/mnemonic';
import { ScenePhoto } from '@/components/scene-photo';
import { TopicIcon } from '@/components/topic-icon';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Eyebrow, PRINT_HIDE, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { contentVersion } from '@/lib/content';
import { page } from '@/lib/seo';
import { GUIDE_COURSES, guideSections, guideStats, sceneFor } from '@/lib/study-guide';

export function generateMetadata(): Metadata {
  return page('/study-guide/read', {
    title: 'PAL study guide | PAL Test Canada',
    description: 'The key facts for the CFSC and CRFSC by topic, each cited to its handbook page.',
    noindex: true,
  });
}

const web = Platform.OS === 'web';
const jump = (id: string) => {
  if (web) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export default function StudyGuide() {
  const theme = useTheme();
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Eyebrow tone="signal">PAL study guide</Eyebrow>
        <ThemedText type="title" accessibilityRole="header">
          The key facts for the CFSC and CRFSC
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ fontSize: 18, lineHeight: 27 }}>
          {guideStats.facts} facts in {guideStats.topics} topics. Each one is reviewed by a certified CFSC and CRFSC instructor
          and cited to its page in the official student handbook (2014, 5th edition).
        </ThemedText>
      </View>

      <Card style={[styles.howTo, { backgroundColor: theme.accentSoft }]}>
        <ThemedText type="bold">How to use it</ThemedText>
        <ThemedText type="small">
          Read one topic at a time, then test yourself on it. When something is new, open the handbook at the page shown. Your
          course instructor and the handbook are the final word.
        </ThemedText>
        {web ? (
          <View dataSet={PRINT_HIDE} style={{ alignSelf: 'flex-start' }}>
            <Button variant="secondary" label="Print or save as PDF" onPress={() => window.print()} />
          </View>
        ) : null}
      </Card>

      <View style={{ gap: Spacing.three }}>
        <ThemedText type="heading" accessibilityRole="header">
          Contents
        </ThemedText>
        {GUIDE_COURSES.map((c) => (
          <View key={c.id} style={{ gap: Spacing.two }}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {c.short}
            </ThemedText>
            <View style={styles.chips}>
              {guideSections(c.id).map((s, i) => (
                <Pressable key={s.id} accessibilityRole="link" onPress={() => jump(s.id)} style={[styles.chip, { backgroundColor: theme[TINTS[i % TINTS.length]] }]}>
                  <TopicIcon topic={s.topic} size={16} color={theme.text} />
                  <ThemedText type="small">
                    {s.label} <ThemedText type="small" themeColor="textSecondary">{s.facts.length}</ThemedText>
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </View>

      {GUIDE_COURSES.map((c) => (
        <View key={c.id} style={{ gap: Spacing.three, marginTop: Spacing.four }}>
          <View style={{ gap: 2 }}>
            <Eyebrow tone="signal">{c.short}</Eyebrow>
            <ThemedText type="title" accessibilityRole="header" style={{ fontSize: 28, lineHeight: 34 }}>
              {c.name}
            </ThemedText>
          </View>
          {guideSections(c.id).map((s, i) => (
            <Card key={s.id} nativeID={s.id} style={{ gap: Spacing.two }}>
              <View style={styles.topicHead}>
                <View style={[styles.topicNum, { backgroundColor: theme[TINTS[i % TINTS.length]] }]}>
                  <TopicIcon topic={s.topic} size={22} color={theme.text} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText type="subheading" accessibilityRole="header">
                    {s.label}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Topic {i + 1} · {s.facts.length} {s.facts.length === 1 ? 'fact' : 'facts'}
                  </ThemedText>
                </View>
              </View>
              {hasMnemonic(s.topic) ? <Mnemonic id={s.topic} tint={theme[TINTS[i % TINTS.length]]} /> : null}
              {sceneFor(s.topic) ? <ScenePhoto scene={sceneFor(s.topic)!} /> : null}
              {s.facts.map((q, j) => (
                <GuideFact key={q.id} q={q} n={j + 1} />
              ))}
              <View dataSet={PRINT_HIDE} style={{ alignSelf: 'flex-start', marginTop: Spacing.two }}>
                <Button variant="secondary" label="Practise this topic" href={{ pathname: '/quiz', params: { course: c.id, mode: 'practice', topic: s.topic } }} />
              </View>
            </Card>
          ))}
        </View>
      ))}

      <View dataSet={PRINT_HIDE} style={{ gap: Spacing.four }}>
      <Card style={{ gap: Spacing.three, marginTop: Spacing.four }}>
        <ThemedText type="heading">Test yourself</ThemedText>
        <ThemedText themeColor="textSecondary">The same facts as practice questions, with a full practice exam.</ThemedText>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button variant="signal" label="Start practising" href="/" />
        </View>
      </Card>
      <HandoffCards placement="guide" title="After your course" order={['huntable', 'shootable']} more={['fishable', 'campable']} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Content version {contentVersion}. Built from the PAL Test Canada question bank.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  howTo: { gap: Spacing.two, boxShadow: 'none' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
  topicHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, marginBottom: Spacing.one },
  topicNum: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
