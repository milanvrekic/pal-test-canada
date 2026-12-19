import { type ReactNode, useState } from 'react';
import { Image, type ImageSourcePropType, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

/**
 * Wraps a scene photo so a tap opens it full screen. On a phone the inline photo is small and details like muzzle
 * direction are hard to judge; full screen it fills the width, and on iOS it can be pinched to zoom.
 */
export function PhotoZoom({ source, label, children }: { source: ImageSourcePropType | undefined; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { width, height } = useWindowDimensions();
  if (!source) return <>{children}</>;
  return (
    <>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel={`${label}. Opens the photo full screen`} onPress={() => setOpen(true)}>
        {children}
        <View style={styles.badge} pointerEvents="none">
          <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
            Tap to enlarge
          </ThemedText>
        </View>
      </Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)} supportedOrientations={['portrait', 'landscape']}>
        <View style={styles.backdrop}>
          <ScrollView
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={source} style={{ width, height: height * 0.85 }} resizeMode="contain" accessibilityLabel={label} accessibilityIgnoresInvertColors />
          </ScrollView>
          <SafeAreaView edges={['top', 'right']} style={styles.closeWrap} pointerEvents="box-none">
            <Pressable accessibilityRole="button" accessibilityLabel="Close photo" onPress={() => setOpen(false)} hitSlop={8} style={styles.close}>
              <ThemedText type="bold" style={{ color: '#FFFFFF' }}>
                Close
              </ThemedText>
            </Pressable>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', right: Spacing.two, bottom: Spacing.two, backgroundColor: 'rgba(20,18,16,0.72)', borderRadius: 6, paddingHorizontal: Spacing.two, paddingVertical: 4 },
  backdrop: { flex: 1, backgroundColor: '#0E0D0C' },
  closeWrap: { position: 'absolute', top: 0, right: 0 },
  close: { margin: Spacing.three, minHeight: 44, minWidth: 64, paddingHorizontal: Spacing.three, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
});
