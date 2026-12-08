import type { Metadata } from 'expo-router/server';
import { Platform, View } from 'react-native';

import { sourceLine } from '@/components/answer';
import { HandoffCards } from '@/components/handoff-cards';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Eyebrow, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { type Course, type Question, topicGroup, topicLabel } from '@/features/quiz/engine';
import { DISCLAIMER, questions } from '@/lib/content';
import { page } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return page('/study-guide/read', {
    title: 'PAL study guide | PAL Test Canada',
    description: 'The key facts for the CFSC and CRFSC by topic, each with its handbook page.',
    noindex: true,
  });
}

/**
 * The study guide is built from the reviewed question bank, so it adds no wording of its own: each fact is a question's
 * correct answer and explanation, with the same handbook citation the quiz shows.
 */
const COURSES: { id: Course; name: string }[] = [
  { id: 'cfsc', name: 'CFSC: Canadian Firearms Safety Course (non-restricted)' },
  { id: 'crfsc', name: 'CRFSC: Canadian Restricted Firearms Safety Course' },
];

function byTopic(course: Course): [string, Question[]][] {
  const map = new Map<string, Question[]>();
  for (const q of questions) {
    if (q.course !== course || q.draft) continue;
    const t = topicGroup(q.topic);
    map.set(t, [...(map.get(t) ?? []), q]);
  }
  return [...map];
}

export default function StudyGuide() {
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Eyebrow tone="signal">Study guide</Eyebrow>
        <ThemedText type="title" accessibilityRole="header">
          PAL study guide
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ fontSize: 18, lineHeight: 27 }}>
          The key facts for the CFSC and CRFSC, by topic. Each one cites the page in the 2014 handbook. Your course
          instructor and the handbook are the final word.
        </ThemedText>
        {Platform.OS === 'web' ? (
          <View style={{ alignSelf: 'flex-start', marginTop: Spacing.two }}>
            <Button variant="secondary" label="Print or save as PDF" onPress={() => window.print()} />
          </View>
        ) : null}
      </View>
      {COURSES.map((c) => (
        <View key={c.id} style={{ gap: Spacing.three }}>
          <ThemedText type="heading" accessibilityRole="header" style={{ fontSize: 24, lineHeight: 32, marginTop: Spacing.three }}>
            {c.name}
          </ThemedText>
          {byTopic(c.id).map(([topic, qs]) => (
            <Card key={topic} style={{ gap: Spacing.three }}>
              <ThemedText type="subheading" accessibilityRole="header">
                {topicLabel(topic)}
              </ThemedText>
              {qs.map((q) => (
                <View key={q.id} style={{ gap: 2 }}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {q.question}
                  </ThemedText>
                  <ThemedText type="bold">{q.options[q.answer]}</ThemedText>
                  <ThemedText style={{ fontSize: 16, lineHeight: 25 }}>{q.explanation}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {sourceLine(q.source)}
                  </ThemedText>
                </View>
              ))}
            </Card>
          ))}
        </View>
      ))}
      <Card style={{ gap: Spacing.three }}>
        <ThemedText type="heading">Test yourself</ThemedText>
        <ThemedText themeColor="textSecondary">The same facts as practice questions, with a full practice exam.</ThemedText>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button variant="signal" label="Start practising" href="/" />
        </View>
      </Card>
      <HandoffCards placement="guide" title="After your course" order={['huntable', 'shootable']} more={['fishable', 'campable']} />
      <ThemedText type="small" themeColor="textSecondary">
        {DISCLAIMER}
      </ThemedText>
    </Screen>
  );
}
