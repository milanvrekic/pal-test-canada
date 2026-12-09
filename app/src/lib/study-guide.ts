// The study guide's content: the reviewed question bank, grouped by course and practice topic.
// It adds no wording of its own, so every fact keeps the instructor review and handbook citation of its question.
import { type Course, type Question, topicGroup, topicLabel } from '@/features/quiz/engine';
import { questions } from '@/lib/content';

export type GuideSection = { id: string; course: Course; topic: string; label: string; facts: Question[] };

export const GUIDE_COURSES: { id: Course; short: string; name: string }[] = [
  { id: 'cfsc', short: 'CFSC', name: 'Canadian Firearms Safety Course (non-restricted)' },
  { id: 'crfsc', short: 'CRFSC', name: 'Canadian Restricted Firearms Safety Course' },
];

const facts = questions.filter((q) => !q.draft);

/**
 * One topic order for both courses, so the CFSC and CRFSC sections read the same way: the safety checks first, then
 * firearms and ammunition, handling, and the law. Topics not listed go last, alphabetically.
 */
const TOPIC_ORDER = [
  'vital-four-acts',
  'prove',
  'actions',
  'safeties',
  'ammunition',
  'misfires',
  'handling',
  'range-and-field',
  'shooting-technique',
  'muzzleloaders',
  'parts-and-care',
  'storage-transport-display',
  'law-and-licensing',
];

export function guideSections(course: Course): GuideSection[] {
  const map = new Map<string, Question[]>();
  for (const q of facts) {
    if (q.course !== course) continue;
    const t = topicGroup(q.topic);
    map.set(t, [...(map.get(t) ?? []), q]);
  }
  const rank = (t: string) => (TOPIC_ORDER.indexOf(t) + 1 || TOPIC_ORDER.length + 1);
  return [...map]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([topic, qs]) => ({ id: `${course}-${topic}`, course, topic, label: topicLabel(topic), facts: qs }));
}

export const guideStats = {
  facts: facts.length,
  topics: GUIDE_COURSES.reduce((n, c) => n + guideSections(c.id).length, 0),
  pages: new Set(facts.map((q) => q.source.page).filter(Boolean)).size,
};

/** Real entries shown on the landing page as a preview of the guide. */
export const sampleFacts: Question[] = ['cfsc-acts-001', 'cfsc-prove-001']
  .map((id) => facts.find((q) => q.id === id))
  .filter((q): q is Question => !!q);

/** "p. 21" for the citation chip; the section and edition go on the line under it. */
export const pageLabel = (q: Question): string | null => (q.source.page ? `p. ${q.source.page}` : null);

/**
 * Photos of correct handling, each tied to the topic it illustrates and to a reviewed explanation with its page.
 * AI-generated, then checked by Milan for handling mistakes (docs/review-log.md, 2026-12-08).
 */
export type Scene = { id: string; topic: string; image: number; alt: string; caption: string; page: string };
export const SCENES: Scene[] = [
  {
    id: 'bench',
    topic: 'vital-four-acts',
    image: require('../../assets/images/scenes/bench.webp'),
    alt: 'A man at a range bench holds a scoped bolt-action rifle with the bolt open, pointed downrange, his index finger straight along the stock outside the trigger guard.',
    caption: 'Trigger finger off the trigger and out of the trigger guard, resting along the stock. Action open, muzzle downrange.',
    page: '21',
  },
  {
    id: 'passing',
    topic: 'handling',
    image: require('../../assets/images/scenes/passing.webp'),
    alt: 'Two men in ear muffs and safety glasses at a range; one hands the other an over-and-under shotgun that is broken open, barrels pointed at the ground.',
    caption: 'Pass or accept only open and unloaded firearms. The person receiving it proves it safe again.',
    page: '21',
  },
  {
    id: 'storage',
    topic: 'storage-transport-display',
    image: require('../../assets/images/scenes/storage.webp'),
    alt: 'A padlocked steel gun cabinet in a basement workshop, with a locked ammunition box on a separate shelf.',
    caption: 'Locked in a sturdy cabinet, with the ammunition locked up separately so it is not readily accessible.',
    page: '199',
  },
];
export const sceneFor = (topic: string): Scene | undefined => SCENES.find((s) => s.topic === topic);
