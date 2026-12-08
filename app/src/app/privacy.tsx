import type { Metadata } from 'expo-router/server';
import { Linking, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { SUPPORT_EMAIL } from '@/lib/content';
import { page } from '@/lib/seo';

export const PRIVACY_UPDATED = '2026-12-08';
export { SUPPORT_EMAIL };

export function generateMetadata(): Metadata {
  return page('/privacy', {
    title: 'Privacy policy | PAL Test Canada',
    description: 'PAL Test Canada has no accounts and keeps your progress on your device. What the app stores, what it sends, the optional study guide emails, and how to reach us.',
  });
}

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: 'The short version',
    p: [
      'PAL Test Canada (the website paltest.ca and the iOS and Android apps) has no accounts, no ads and no tracking across apps or websites. We do not collect your name, location or contacts. The apps never ask for your email address. On the website you can choose to give us your email address for the free study guide (see below); nothing else on the site needs it. Your province is sent only if you choose to send us your wait time (see below).',
    ],
  },
  {
    h: 'What stays on your device',
    p: [
      'Your answers, practice exam scores, review schedule, an exam in progress, licence-tracker dates, checklist ticks and the province you pick are stored only on your device (in the browser on the website). They are not sent to us. Tracker reminders in the apps are local notifications set on your device; no push token is created. You can delete them at any time from About > Reset progress, or by deleting the app.',
    ],
  },
  {
    h: 'What the app downloads',
    p: [
      'Once per session the app downloads a small settings file from command.10tenstudio.com that controls the cards for our other apps (Huntable, Fishable, Campable, Shootable). It contains no personal information. Like any web request, it reaches our server with your IP address, which our hosting provider may log for security; we do not use it to identify you.',
      'When you tap a card for one of our other apps, the link passes through command.10tenstudio.com so we can count taps per app and per screen, then opens the App Store, Google Play or the app website. The count is not tied to you.',
    ],
  },
  {
    h: 'Anonymous usage counts',
    p: [
      'To see which parts of the app are useful, the app sends command.10tenstudio.com a count when a session starts, when a practice round, exam or drill is finished (the course, the kind of round and the score), and when a card for another app or a course provider is tapped (which card, on which screen). Each count says only whether it came from the iOS app, the Android app or the website. It carries no account, name, device or advertising ID, and it is not linked to your other counts or to you.',
      'If you tap "Send my wait" in the licence tracker after your licence arrives, the app sends the number of days you waited, your province if you chose one, how you applied and the licence type. It is sent only when you tap that button, with no name, dates or ID, and is used for the wait-time figures.',
    ],
  },
  {
    h: 'Study guide emails (website only)',
    p: [
      'On paltest.ca you can ask for the free study guide by entering your email address and ticking a box that is never ticked for you. Nothing else on the website needs an email, and the iOS and Android apps never ask for one.',
      'We keep your email address, the time you signed up, the page you signed up on and the wording you agreed to, as a record of your consent. The form is handled by our hosting provider, Netlify, which stores the submission for us. If we later move our list to an email service, it will hold the same details only to send our emails.',
      'We use your email address only to send study tips and news about PAL Test Canada and our other outdoor apps (Huntable, Shootable, Fishable and Campable). We never sell or share it. Following Canada\'s Anti-Spam Legislation, every email says who it is from and has an unsubscribe link that works right away (within 10 business days at the latest). To unsubscribe or have your email address deleted, use that link or write to us at the address below.',
    ],
  },
  {
    h: 'Links to other websites',
    p: [
      'Course providers, the RCMP Canadian Firearms Program and other sites we link to have their own privacy policies. We do not share anything with them.',
    ],
  },
  {
    h: 'Children',
    p: ['The Canadian Firearms Safety Course can be taken from age 12. The apps collect no personal information from anyone, including minors. The study guide signup on the website is optional, like everything else that asks for information.'],
  },
  {
    h: 'Changes and contact',
    p: [`If this policy changes, the date below changes too. Questions or requests: ${SUPPORT_EMAIL}.`],
  },
];

export default function Privacy() {
  return (
    <Screen>
      <ThemedText type="title" accessibilityRole="header">
        Privacy policy
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Last updated {PRIVACY_UPDATED}. Published by 10ten Studio.
      </ThemedText>
      {SECTIONS.map((s) => (
        <View key={s.h} style={{ gap: Spacing.two }}>
          <ThemedText type="heading" accessibilityRole="header">
            {s.h}
          </ThemedText>
          {s.p.map((t) => (
            <ThemedText key={t.slice(0, 24)} style={{ fontSize: 17, lineHeight: 27 }}>
              {t}
            </ThemedText>
          ))}
        </View>
      ))}
      <ThemedText type="smallBold" themeColor="accent" accessibilityRole="link" onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
        {SUPPORT_EMAIL}
      </ThemedText>
    </Screen>
  );
}
