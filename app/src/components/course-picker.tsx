import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { RadiusControl, Shadow, Spacing } from '@/constants/theme';
import type { Course } from '@/features/quiz/engine';
import { useTheme } from '@/hooks/use-theme';
import { useCourse } from '@/lib/course';

export const COURSES: { id: Course; label: string; sub: string }[] = [
  { id: 'cfsc', label: 'CFSC', sub: 'Non-restricted' },
  { id: 'crfsc', label: 'CRFSC', sub: 'Restricted' },
];

/**
 * The one CFSC / CRFSC control, used on every screen that depends on the course: a two-part segmented control, the
 * selected part a white card with charcoal text (selected states are never orange). The choice is shared and
 * remembered, so changing it on one screen changes it everywhere.
 *
 * `collapsible`: once someone has history the choice is made, so it shrinks to one line with a Change link and the
 * screen's own content leads.
 */
export function CoursePicker({ collapsible = false, compact = false }: { collapsible?: boolean; compact?: boolean }) {
  const t = useTheme();
  const [course, setCourse] = useCourse();
  const [open, setOpen] = useState(false);
  const current = COURSES.find((c) => c.id === course) ?? COURSES[0];

  if (collapsible && !open) {
    return (
      <View style={styles.summary}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={{ flex: 1 }}>
          {current.label} · {current.sub} course
        </ThemedText>
        <Pressable accessibilityRole="button" accessibilityLabel="Change course" onPress={() => setOpen(true)} hitSlop={8} style={styles.change}>
          <ThemedText type="smallBold" themeColor="accent">
            Change
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      style={[styles.segment, { backgroundColor: t.backgroundSelected }]}
      accessibilityRole="radiogroup"
      accessibilityLabel="Which course are you taking?">
      {COURSES.map((c) => {
        const active = c.id === course;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            aria-checked={active}
            onPress={() => {
              setCourse(c.id);
              setOpen(false);
            }}
            style={[styles.item, compact ? styles.itemCompact : null, active ? [Shadow, { backgroundColor: t.backgroundElement }] : null]}>
            <ThemedText type="bold" themeColor="text">
              {c.label}
            </ThemedText>
            {compact ? null : (
              <ThemedText type="small" themeColor="textSecondary">
                {c.sub}
              </ThemedText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', borderRadius: 10, padding: 4, gap: 4, maxWidth: 460, alignSelf: 'stretch' },
  item: { flex: 1, borderRadius: RadiusControl, paddingVertical: Spacing.two + 2, paddingHorizontal: Spacing.three, minHeight: 44, justifyContent: 'center' },
  itemCompact: { alignItems: 'center', paddingVertical: Spacing.two },
  summary: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 },
  change: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
});
