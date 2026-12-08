import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TopicIcon } from '@/components/topic-icon';
import { Shadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A small drawing of two guide pages, for the signup card. Decorative: screen readers skip it. */
export function GuideMockup() {
  const theme = useTheme();
  const line = (w: `${number}%`, strong = false) => (
    <View style={{ height: strong ? 8 : 6, width: w, borderRadius: 4, backgroundColor: strong ? theme.borderStrong : theme.border }} />
  );
  const sheet = (topic: string, tint: string, label: string) => (
    <View style={[styles.sheet, Shadow, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.sheetHead}>
        <View style={[styles.tile, { backgroundColor: tint }]}>
          <TopicIcon topic={topic} size={16} color={theme.text} />
        </View>
        <ThemedText type="smallBold" style={{ fontSize: 12, lineHeight: 16 }}>
          {label}
        </ThemedText>
      </View>
      {line('82%', true)}
      {line('95%')}
      {line('70%')}
      <View style={[styles.pill, { backgroundColor: theme.accentSoft }]}>
        <ThemedText themeColor="accent" style={{ fontSize: 10, lineHeight: 14, fontWeight: '600' }}>
          Handbook p. 22
        </ThemedText>
      </View>
      {line('88%', true)}
      {line('64%')}
    </View>
  );
  return (
    <View style={[styles.stage, { backgroundColor: theme.background }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <View style={[styles.back, { transform: [{ rotate: '-6deg' }] }]}>{sheet('storage-transport-display', theme.tintSand, 'Storage')}</View>
      <View style={[styles.front, { transform: [{ rotate: '3deg' }] }]}>{sheet('prove', theme.tintGreen, 'PROVE')}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { height: 150, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: '18%', top: 22 },
  front: { position: 'absolute', left: '42%', top: 14 },
  sheet: { width: 150, borderRadius: 10, padding: 12, gap: 7 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: 2 },
  tile: { width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1 },
});
