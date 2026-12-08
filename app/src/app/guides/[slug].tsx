import { Link, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import type { Metadata } from 'expo-router/server';

import { page } from '@/lib/seo';

import { HandoffCards } from '@/components/handoff-cards';
import { Markdown } from '@/components/markdown';
import { NextSteps } from '@/components/next-steps';
import { StudyGuideSignup } from '@/components/study-guide-signup';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Notice, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { guides } from '@/lib/content';

// Guides where the reader is planning to hunt: Huntable plus Campable for the trip.
const AFTER_PAL = 'after-you-get-your-pal';

const HUNTING = ['can-you-hunt-with-a-pal', 'how-to-get-a-hunting-licence-in-bc'];

export function generateStaticParams(): { slug: string }[] {
  return guides.map((g) => ({ slug: g.slug }));
}

export function generateMetadata(_request: unknown, params: Record<string, string | string[]>): Metadata | null {
  const guide = guides.find((g) => g.slug === params.slug);
  return guide ? page(`/guides/${guide.slug}`, { title: `${guide.title} | PAL Test Canada`, description: guide.description }) : null;
}

export default function GuidePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) {
    return (
      <Screen>
        <ThemedText type="heading">Guide not found</ThemedText>
        <Button label="All guides" href="/guides" />
      </Screen>
    );
  }
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Link href="/guides">
          <ThemedText type="eyebrow" themeColor="signal">
            ← Guides
          </ThemedText>
        </Link>
        <ThemedText type="title" accessibilityRole="header">
          {guide.title}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ fontSize: 18, lineHeight: 27 }}>
          {guide.description}
        </ThemedText>
      </View>
      {guide.draft ? <Notice tone="warning">Draft guide. Not yet reviewed by the instructor.</Notice> : null}
      {guide.lastReviewed && guide.lastReviewed !== 'TBD' ? (
        <ThemedText type="small" themeColor="textSecondary">
          Last reviewed {guide.lastReviewed}
        </ThemedText>
      ) : null}
      <Markdown source={guide.body} />
      {guide.slug === AFTER_PAL ? <NextSteps placement="after_pal_guide" title="Your next steps" lead="The same list, with the apps that help." /> : null}
      <Card style={{ gap: Spacing.three }}>
        <ThemedText type="heading">Test yourself</ThemedText>
        <ThemedText themeColor="textSecondary">Practice questions written from the handbook, with the page for every answer.</ThemedText>
        <Button variant="signal" label="Start practising" href="/" />
      </Card>
      <StudyGuideSignup source={`guide_${guide.slug}`} />
      <HandoffCards
        placement="guide"
        title={HUNTING.includes(guide.slug) ? 'Plan your first hunt' : 'After your course'}
        lead={HUNTING.includes(guide.slug) ? 'Where you can hunt today, and where you can camp nearby.' : undefined}
        order={HUNTING.includes(guide.slug) ? ['huntable', 'campable'] : guide.slug === 'pal-vs-rpal' ? ['shootable', 'huntable'] : ['huntable', 'shootable']}
        more={HUNTING.includes(guide.slug) ? ['fishable', 'shootable'] : ['fishable', 'campable']}
      />
    </Screen>
  );
}
