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

export function guideSections(course: Course): GuideSection[] {
  const map = new Map<string, Question[]>();
  for (const q of facts) {
    if (q.course !== course) continue;
    const t = topicGroup(q.topic);
    map.set(t, [...(map.get(t) ?? []), q]);
  }
  return [...map].map(([topic, qs]) => ({ id: `${course}-${topic}`, course, topic, label: topicLabel(topic), facts: qs }));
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
