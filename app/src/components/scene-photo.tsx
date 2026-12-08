import { Image, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Scene } from '@/lib/study-guide';

/** A correct-handling photo with its caption and handbook page. */
export function ScenePhoto({ scene }: { scene: Scene }) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.two }}>
      <View style={[styles.frame, { backgroundColor: theme.backgroundSelected }]}>
        <Image source={scene.image} style={styles.img} resizeMode="cover" accessibilityLabel={scene.alt} accessibilityIgnoresInvertColors />
        <View style={[styles.badge, { backgroundColor: theme.successBg }]}>
          <ThemedText type="smallBold" themeColor="success" style={{ fontSize: 12, lineHeight: 16 }}>
            ✓ Done right
          </ThemedText>
        </View>
      </View>
      <ThemedText type="small">{scene.caption}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 13, lineHeight: 18 }}>
        Handbook p. {scene.page}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 16, overflow: 'hidden', aspectRatio: 16 / 9, width: '100%' },
  img: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 10, left: 10, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
});
