import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Plain line icons for study guide topics. Symbols only (a lock for storage, a target for the range): they show no
 * handling procedure, so they can't contradict the handbook.
 */
const ICONS: Record<string, React.ReactNode> = {
  'vital-four-acts': (
    <>
      <Path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
      <Path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  prove: (
    <>
      <Rect x={5} y={4} width={14} height={17} rx={2} />
      <Path d="M9 4V3h6v1" />
      <Path d="M8.5 10l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15.5 10.5h.5M15.5 16.5h.5" />
    </>
  ),
  ammunition: (
    <>
      <Path d="M9 21V10c0-3 1.5-5.5 3-7 1.5 1.5 3 4 3 7v11z" />
      <Path d="M8 21h8M9 10.5h6" />
    </>
  ),
  misfires: (
    <>
      <Circle cx={12} cy={13.5} r={7.5} />
      <Path d="M12 13.5V9.5M10 2.5h4M18 6.5l1.5-1.5" />
    </>
  ),
  actions: (
    <>
      <Circle cx={12} cy={12} r={3} />
      <Path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
  handling: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7l3.5 8L12 13.2 8.5 15z" />
    </>
  ),
  'range-and-field': (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Circle cx={12} cy={12} r={5.5} />
      <Circle cx={12} cy={12} r={2} />
    </>
  ),
  muzzleloaders: <Path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-4 2.5-5 .3 1.7 1 2.7 2 3 .5-2.5.5-5.3.5-8z" />,
  'storage-transport-display': (
    <>
      <Rect x={5} y={10.5} width={14} height={10.5} rx={2} />
      <Path d="M8 10.5V7.5a4 4 0 018 0v3M12 15v2" />
    </>
  ),
  'law-and-licensing': (
    <>
      <Rect x={3} y={5.5} width={18} height={13} rx={2.5} />
      <Circle cx={8.5} cy={11} r={2} />
      <Path d="M6 15.5c.5-1.5 1.5-2.2 2.5-2.2s2 .7 2.5 2.2M14 10h4M14 13.5h4" />
    </>
  ),
  'parts-and-care': <Path d="M14.5 6.5a4 4 0 015 5l-1.8-1.8-2.4.6-.6 2.4 1.8 1.8a4 4 0 01-5-5L4 19l1 1 8.5-8.5" />,
  'shooting-technique': (
    <>
      <Circle cx={12} cy={12} r={7} />
      <Path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" />
    </>
  ),
  safeties: (
    <>
      <Rect x={3} y={8} width={18} height={8} rx={4} />
      <Circle cx={8} cy={12} r={2.2} />
    </>
  ),
};

const BOOK = (
  <>
    <Path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" />
    <Path d="M12 6v13.5" />
  </>
);

export function TopicIcon({ topic, size = 22, color }: { topic: string; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden importantForAccessibility="no">
      {ICONS[topic] ?? BOOK}
    </Svg>
  );
}
