import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Course, Question } from '@/features/quiz/engine';

import { contentVersion } from './content';

// An exam or mock in progress, saved after every answer so it can be picked up again if the app or the tab is closed
// part-way through 50 questions. Device only, like the rest of the progress. One slot: the latest unfinished sitting.
export type SavedSession = {
  /** The content the questions came from; a saved sitting is dropped when the question bank has changed. */
  version: string;
  course: Course;
  mode: 'exam' | 'mock';
  /** The questions in order, with their options already shuffled. */
  set: Question[];
  /** The pick for each question answered so far. After Previous, picks can run past the question on screen. */
  picks: number[];
  /** The question on screen when it was saved (0-based). Missing in sittings saved before Previous kept later picks. */
  at?: number;
  /** Mock only: time left on the clock when it was saved. The clock pauses while the sitting is closed. */
  remainingMs: number | null;
  savedOn: string;
};

// One slot per course and kind of sitting, so starting or finishing a CRFSC exam never discards an unfinished CFSC one.
// The first version kept a single slot under the legacy key; it is still read, and removed once replaced.
const LEGACY_KEY = 'paltest.session.v1';
type Kind = 'exam' | 'mock';
const keyFor = (course: Course, mode: Kind) => `paltest.session.v2.${course}.${mode}`;
const KINDS: Kind[] = ['exam', 'mock'];
const COURSES: Course[] = ['cfsc', 'crfsc'];

const usable = (s: SavedSession | null, course: Course, mode: Kind): s is SavedSession =>
  !!s &&
  s.version === contentVersion &&
  s.course === course &&
  s.mode === mode &&
  Array.isArray(s.set) &&
  Array.isArray(s.picks) &&
  s.picks.length > 0 &&
  s.picks.length <= s.set.length &&
  resumeAt(s) < s.set.length &&
  (s.remainingMs === null || s.remainingMs > 0);

/** The question a saved sitting picks up at (0-based). */
export const resumeAt = (s: Pick<SavedSession, 'picks' | 'at'>): number => s.at ?? s.picks.length;

async function read(key: string): Promise<SavedSession | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as SavedSession) : null;
  } catch {
    return null;
  }
}

export async function loadSession(course: Course, mode: Kind): Promise<SavedSession | null> {
  const own = await read(keyFor(course, mode));
  if (usable(own, course, mode)) return own;
  const legacy = await read(LEGACY_KEY);
  return usable(legacy, course, mode) ? legacy : null;
}

/** Unfinished sittings for a course, newest first: what Home offers to pick up. */
export async function loadSessions(course: Course): Promise<SavedSession[]> {
  const found = await Promise.all(KINDS.map((mode) => loadSession(course, mode)));
  return found.filter((s): s is SavedSession => !!s).sort((a, b) => b.savedOn.localeCompare(a.savedOn));
}

export function saveSession(s: Omit<SavedSession, 'version'>): void {
  AsyncStorage.setItem(keyFor(s.course, s.mode), JSON.stringify({ ...s, version: contentVersion })).catch(() => {});
  AsyncStorage.removeItem(LEGACY_KEY).catch(() => {});
}

export function clearSession(course: Course, mode: Kind): void {
  AsyncStorage.removeItem(keyFor(course, mode)).catch(() => {});
  // Only drop the legacy slot when it holds this same sitting.
  void read(LEGACY_KEY).then((s) => {
    if (s && s.course === course && s.mode === mode) AsyncStorage.removeItem(LEGACY_KEY).catch(() => {});
  });
}

/** Every saved sitting, for "Reset progress". */
export function clearAllSessions(): void {
  const keys = [LEGACY_KEY, ...COURSES.flatMap((c) => KINDS.map((m) => keyFor(c, m)))];
  AsyncStorage.multiRemove(keys).catch(() => {});
}
