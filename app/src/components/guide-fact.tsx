import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PRINT_KEEP } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import type { Question } from '@/features/quiz/engine';
import { useTheme } from '@/hooks/use-theme';
import { pageLabel } from '@/lib/study-guide';

export const TINTS = ['tintBlue', 'tintGreen', 'tintSand', 'tintLilac', 'tintRed'] as const;

/** One study guide entry: the fact in bold, the question it answers, the explanation, and its handbook citation. */
export function GuideFact({ q, n }: { q: Question; n: number }) {
  const theme = useTheme();
  const page = pageLabel(q);
  return (
    <View dataSet={PRINT_KEEP} style={[styles.fact, { borderTopColor: theme.border }]}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.num}>
        {n}
      </ThemedText>
      <View style={{ flex: 1, gap: Spacing.one }}>
        <ThemedText type="bold" style={{ fontSize: 17, lineHeight: 24 }}>
          {q.options[q.answer]}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {q.question}
        </ThemedText>
        <ThemedText style={{ fontSize: 16, lineHeight: 25 }}>{q.explanation}</ThemedText>
        <View style={styles.cite}>
          {page ? (
            <View style={[styles.pill, { backgroundColor: theme.accentSoft }]}>
              <ThemedText type="smallBold" themeColor="accent" style={{ fontSize: 13, lineHeight: 18 }}>
                Handbook {page}
              </ThemedText>
            </View>
          ) : null}
          {q.source.section ? (
            <ThemedText type="small" themeColor="textSecondary" style={{ flexShrink: 1, fontSize: 13, lineHeight: 18 }}>
              {q.source.section}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fact: { flexDirection: 'row', gap: Spacing.three, paddingTop: Spacing.three, borderTopWidth: StyleSheet.hairlineWidth },
  num: { width: 24, textAlign: 'right', fontVariant: ['tabular-nums'], paddingTop: 2 },
  cite: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two, marginTop: 2 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
});
