import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * ACTS and PROVE as letter diagrams. The wording is copied from the reviewed answers and explanations of the questions
 * named in `from` (cfsc.yaml), so the diagram says nothing the question bank doesn't, with the same handbook page.
 */
export const MNEMONICS = {
  'vital-four-acts': {
    name: 'The Vital Four ACTS',
    page: '21',
    from: ['cfsc-acts-001', 'cfsc-acts-004'],
    steps: [
      ['A', 'Assume every firearm is loaded'],
      ['C', 'Control the muzzle direction at all times'],
      ['T', 'Trigger finger off the trigger and out of the trigger guard'],
      ['S', 'See that the firearm is unloaded: PROVE it safe'],
    ],
  },
  prove: {
    name: 'PROVE it safe',
    page: '22',
    from: ['cfsc-prove-001', 'cfsc-prove-002', 'cfsc-prove-003', 'cfsc-prove-004', 'cfsc-prove-005'],
    steps: [
      ['P', 'Point the firearm in the safest available direction'],
      ['R', 'Remove all ammunition'],
      ['O', 'Observe the chamber'],
      ['V', 'Verify the feeding path'],
      ['E', 'Examine the bore'],
    ],
  },
} as const;

export type MnemonicId = keyof typeof MNEMONICS;
export const hasMnemonic = (topic: string): topic is MnemonicId => topic in MNEMONICS;

/** `list` stacks the steps (narrow columns); `grid` puts them side by side where there is room. */
export function Mnemonic({ id, tint, layout = 'grid' }: { id: MnemonicId; tint: string; layout?: 'grid' | 'list' }) {
  const theme = useTheme();
  const m = MNEMONICS[id];
  return (
    <View style={[styles.wrap, { backgroundColor: theme.background }]} accessibilityLabel={`${m.name}: ${m.steps.map((s) => s[1]).join('. ')}.`}>
      <View style={styles.head}>
        <ThemedText type="smallBold">{m.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Handbook p. {m.page}
        </ThemedText>
      </View>
      <View style={styles.row}>
        {m.steps.map(([letter, text]) => (
          <View key={letter} style={[styles.step, layout === 'list' ? styles.listStep : null, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <View style={[styles.letter, { backgroundColor: tint }]}>
              <ThemedText type="stat" style={{ fontSize: 26, lineHeight: 30 }}>
                {letter}
              </ThemedText>
            </View>
            <ThemedText type="small" style={{ flex: 1 }}>
              {text}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, padding: Spacing.three, gap: Spacing.three },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: Spacing.two },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  step: { flexGrow: 1, flexBasis: 150, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.two },
  listStep: { flexBasis: '100%' },
  letter: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
