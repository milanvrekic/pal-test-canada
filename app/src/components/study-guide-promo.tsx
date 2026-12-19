import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card } from '@/components/ui';
import { Spacing } from '@/constants/theme';

/**
 * A pointer to the free study guide, the website's lead offer. Website only: the apps don't capture email.
 */
export function StudyGuidePromo({ lead }: { lead?: string }) {
  if (APP_LAYOUT) return null;
  return (
    <Card style={{ gap: Spacing.two }}>
      <ThemedText type="subheading">Get the free study guide</ThemedText>
      <ThemedText themeColor="textSecondary">
        {lead ?? 'Every key fact on a few printable pages, grouped by topic, with the handbook page for each.'}
      </ThemedText>
      <View style={{ alignSelf: 'flex-start' }}>
        <Button label="See the study guide" href="/study-guide" />
      </View>
    </Card>
  );
}
