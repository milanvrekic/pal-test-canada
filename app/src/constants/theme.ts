import { Platform } from 'react-native';

// Field-manual look: warm off-white canvas, white cards, charcoal ink, one blaze (hunter) orange accent for actions,
// links, progress and the logo mark. Squarish corners, no gradients. Not the Canada.ca look.
export const Colors = {
  light: {
    text: '#1F1D1A',
    textSecondary: '#5B554D',
    background: '#F5F2EC',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#ECE7DE',
    /** Empty part of progress bars: dark enough to read against the page background. */
    track: '#D9D2C6',
    border: '#E4DED3',
    borderStrong: '#D2CABC',
    accent: '#C2410C',
    accentDark: '#9A330A',
    onAccent: '#FFFFFF',
    accentSoft: '#FCEBDD',
    select: '#26231F',
    selectDark: '#141210',
    selectBg: '#EEE9E1',
    signal: '#C2410C',
    onSignal: '#FFFFFF',
    signalBg: '#FCEBDD',
    brand: '#E8590C',
    cover: '#FFFFFF',
    onCover: '#1F1D1A',
    onCoverMuted: '#5B554D',
    tintRed: '#FDEDEC',
    tintBlue: '#E6ECEF',
    tintGreen: '#E4F5EA',
    tintSand: '#F5EBD8',
    tintLilac: '#EEEAE2',
    success: '#13803D',
    successDark: '#0C672F',
    successBg: '#E4F5EA',
    danger: '#D42A1F',
    dangerDark: '#AD1F16',
    dangerBg: '#FDEDEC',
    warning: '#7A5200',
    warningBg: '#FDF3E1',
  },
  dark: {
    text: '#ECE8E2',
    textSecondary: '#B8B1A7',
    background: '#1A1816',
    backgroundElement: '#252220',
    backgroundSelected: '#36322E',
    track: '#4A453F',
    border: '#36322E',
    borderStrong: '#4D4842',
    accent: '#F2772E',
    accentDark: '#FF9152',
    onAccent: '#1A0E05',
    accentSoft: '#3A2416',
    select: '#F2772E',
    selectDark: '#FF9152',
    selectBg: '#3A2416',
    signal: '#F2772E',
    onSignal: '#1A0E05',
    signalBg: '#3A2416',
    brand: '#E8590C',
    cover: '#252220',
    onCover: '#ECE8E2',
    onCoverMuted: '#B8B1A7',
    tintRed: '#3A1D1C',
    tintBlue: '#1E2A30',
    tintGreen: '#173024',
    tintSand: '#33291A',
    tintLilac: '#2C2925',
    success: '#4ADE80',
    successDark: '#86EFAC',
    successBg: '#173024',
    danger: '#F87171',
    dangerDark: '#FCA5A5',
    dangerBg: '#3A1D1C',
    warning: '#FFD27A',
    warningBg: '#33291A',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// Geist everywhere. Web loads the variable font (all weights from one file); native uses static files for headings
// and the system font for body text.
const web = Platform.OS === 'web';
export const Fonts = {
  display: web ? 'Geist' : 'Geist-ExtraBold',
  bold: web ? 'Geist' : 'Geist-Bold',
  semi: web ? 'Geist' : 'Geist-SemiBold',
  body: web ? 'Geist' : undefined,
  /** Portfolio wordmark face (Huntable, Shootable): Khand Bold, uppercase. */
  logo: web ? 'Khand' : 'Khand-Bold',
};

export const TINTS = ['tintRed', 'tintBlue', 'tintGreen', 'tintSand', 'tintLilac'] as const;

/** Soft card shadow (React Native 0.76+ supports boxShadow on all platforms). */
export const Shadow = { boxShadow: '0 1px 2px rgba(31, 29, 26, 0.06), 0 8px 24px -6px rgba(31, 29, 26, 0.08)' } as const;

/** Frosted glass on the web (Liquid Glass-style); a solid translucent fill elsewhere. */
export const Glass = web
  ? ({ backdropFilter: 'blur(24px) saturate(160%)', WebkitBackdropFilter: 'blur(24px) saturate(160%)' } as object)
  : {};

export const Spacing = { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 } as const;
/** Reading pages (quiz, guides). */
export const MaxContentWidth = 720;
/** Pages laid out in columns on desktop (home, drills, wait times). */
export const MaxWideWidth = 1120;
/** Cards and panels. */
export const Radius = 12;
/** Buttons, inputs, answer rows. */
export const RadiusControl = 8;
