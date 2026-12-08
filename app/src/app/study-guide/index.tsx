import type { Metadata } from 'expo-router/server';
import { View } from 'react-native';

import { StudyGuideSignup } from '@/components/study-guide-signup';
import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card, Eyebrow, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { topicGroup, topicLabel } from '@/features/quiz/engine';
import { questions } from '@/lib/content';
import { page } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return page('/study-guide', {
    title: 'Free PAL study guide (CFSC and CRFSC) | PAL Test Canada',
    description: 'A free, printable PAL study guide: the key facts for the CFSC and CRFSC by topic, each with its handbook page.',
  });
}

const reviewed = questions.filter((q) => !q.draft);
const topics = (course: 'cfsc' | 'crfsc') => [...new Set(reviewed.filter((q) => q.course === course).map((q) => topicLabel(topicGroup(q.topic))))];

export default function StudyGuideLanding() {
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Eyebrow tone="signal">Free study guide</Eyebrow>
        <ThemedText type="title" accessibilityRole="header">
          The PAL study guide
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ fontSize: 18, lineHeight: 27 }}>
          {reviewed.length} key facts for the CFSC and CRFSC, grouped by topic, each with the page in the Canadian Firearms
          Safety Course handbook (2014 edition) where you can read more. Read it on screen or print it.
        </ThemedText>
      </View>
      {APP_LAYOUT ? null : <StudyGuideSignup source="study_guide_page" />}
      {(['cfsc', 'crfsc'] as const).map((c) => (
        <Card key={c} style={{ gap: Spacing.two }}>
          <ThemedText type="heading">{c === 'cfsc' ? 'CFSC (non-restricted)' : 'CRFSC (restricted)'}</ThemedText>
          <ThemedText themeColor="textSecondary">{topics(c).join(' · ')}</ThemedText>
        </Card>
      ))}
      <Card style={{ gap: Spacing.three }}>
        <ThemedText type="heading">Rather practise right away?</ThemedText>
        <ThemedText themeColor="textSecondary">Every practice test is free, with no account and no email.</ThemedText>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button label="Start practising" href="/" />
        </View>
      </Card>
    </Screen>
  );
}
