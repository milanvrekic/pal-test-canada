import { createElement } from 'react';

import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

/** A date picker: the browser's own (calendar on desktop, wheel or sheet on phones). Values are YYYY-MM-DD. */
export function DateField({
  value,
  onChange,
  max,
  label,
  invalid,
  id = 'tracker-date',
  min,
}: {
  value: string;
  onChange: (iso: string) => void;
  max?: string;
  label: string;
  /** Used by the native picker only; the browser's date input shows its own text. */
  shortLabel?: string;
  invalid?: boolean;
  id?: string;
  min?: string;
}) {
  const theme = useTheme();
  // Match the browser's own parts (the calendar icon, the picker) to the app's mode. Pinned to light, the icon was
  // dark on the dark field and close to invisible.
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return createElement('input', {
    type: 'date',
    value,
    max,
    min,
    'aria-label': label,
    'aria-invalid': invalid || undefined,
    id,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    style: {
      font: `500 16px ${Fonts.body}`,
      color: theme.text,
      background: theme.background,
      border: `1px solid ${invalid ? theme.danger : theme.border}`,
      borderRadius: 16,
      padding: '12px 16px',
      minHeight: 48,
      boxSizing: 'border-box',
      width: '100%',
      colorScheme: scheme,
      accentColor: theme.accent,
    },
  });
}
