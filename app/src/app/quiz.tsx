import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AnswerOption, Feedback, ReportLink, sourceLine } from '@/components/answer';
import { FeaturedHandoff, HandoffCards } from '@/components/handoff-cards';
import { VerdictBar } from '@/components/verdict-bar';
import { ThemedText } from '@/components/themed-text';
import { APP_LAYOUT, Button, Card, Col, Eyebrow, Notice, ProgressBar, Ring, Screen, Split } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import {
  type Course,
  type Progress,
  type Question,
  PASS_MARK,
  buildExam,
  buildPractice,
  dueForReview,
  shuffleOptions,
  recordAnswer,
  topicGroup,
  recordExam,
  today,
  topicLabel,
  withPick,
} from '@/features/quiz/engine';
import { useTheme } from '@/hooks/use-theme';
import { track } from '@/lib/analytics';
import { questions } from '@/lib/content';
import { updateProgress, useProgress } from '@/lib/progress';
import { reportProblem } from '@/lib/report';
import { askForReviewAfterPass } from '@/lib/review';
import { page } from '@/lib/seo';
import { type SavedSession, clearSession, loadSession, resumeAt, saveSession } from '@/lib/session';

export function generateMetadata(): Metadata {
  return page('/quiz', {
    title: 'CFSC and CRFSC practice test | PAL Test Canada',
    description: 'Practice questions for the Canadian Firearms Safety Course, with handbook citations.',
    noindex: true,
  });
}

type Mode = 'practice' | 'exam' | 'review' | 'mock';

/** Practice time limit for the test-day mock. Not the official limit: instructors set the real one. */
const MOCK_MINUTES = 60;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Quiz() {
  const params = useLocalSearchParams();
  const course: Course = one(params.course) === 'crfsc' ? 'crfsc' : 'cfsc';
  const rawMode = one(params.mode);
  const mode: Mode = rawMode === 'exam' || rawMode === 'review' || rawMode === 'mock' ? rawMode : 'practice';
  const topic = one(params.topic);
  // A new key starts a fresh session when "Go again" changes the t parameter.
  // resume=1 (Home's "Finish your exam" button) picks the saved sitting up without asking again.
  return (
    <Session
      key={`${course}:${mode}:${topic ?? ''}:${one(params.t) ?? ''}`}
      course={course}
      mode={mode}
      topic={topic}
      autoResume={one(params.resume) === '1'}
    />
  );
}

function Session({ course, mode, topic, autoResume }: { course: Course; mode: Mode; topic: string | undefined; autoResume: boolean }) {

  const { progress, loaded } = useProgress();
  const [set, setSet] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [quitting, setQuitting] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // An unfinished exam or mock saved on this device: undefined while checking, null when there is none (or the person
  // chose to start again). While one is waiting, the screen asks before building a new set.
  const savable = mode === 'exam' || mode === 'mock';
  const [saved, setSaved] = useState<SavedSession | null | undefined>(savable ? undefined : null);
  useEffect(() => {
    if (!savable) return;
    let live = true;
    void loadSession(course, mode).then((s) => live && setSaved(s));
    return () => {
      live = false;
    };
  }, [savable, course, mode]);
  // Keyboard answering on the web: A–F or 1–6 picks an answer, Enter goes on. The handlers change every render, so the
  // listener (added once) calls whatever the latest render stored here.
  const keys = useRef<{ choose?: (i: number) => void; next?: () => void; count: number; canGoOn?: boolean }>({ count: 0 });
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.key.length !== 1 && e.key !== 'Enter')) return;
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      const i = Math.max('abcdef'.indexOf(k), '123456'.indexOf(k));
      if (e.key !== 'Enter' && i >= 0 && i < keys.current.count && keys.current.choose) {
        e.preventDefault();
        keys.current.choose(i);
      } else if (e.key === 'Enter' && keys.current.next) {
        // Enter on a focused button or link already presses it; don't press Next a second time.
        if (target?.closest?.('button,a,[role="button"],[role="link"]')) return;
        // A focused answer is focused because it was just clicked. Once an answer is picked, Enter goes on, as the hint
        // says; the answer itself must not see the key, or it would press itself. With nothing picked yet, Enter on a
        // focused answer picks it, as usual.
        const onAnswer = !!target?.closest?.('[role="radio"]');
        if (onAnswer && !keys.current.canGoOn) return;
        e.preventDefault();
        if (onAnswer) e.stopPropagation();
        keys.current.next();
      }
    };
    // Capture phase: React Native for web stops Enter at a focused answer, so a listener on the way up never heard it.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // Test-day mock: start the clock once the questions are ready, tick every second.
  useEffect(() => {
    if (mode !== 'mock' || !set || deadline) return;
    setDeadline(Date.now() + MOCK_MINUTES * 60_000);
  }, [mode, set, deadline]);
  // The clock stops once the sitting is handed in: the results screen has no timer to redraw every second.
  const handedIn = !!set && index >= set.length;
  useEffect(() => {
    if (!deadline || handedIn) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [deadline, handedIn]);
  const remaining = deadline ? Math.max(0, deadline - now) : null;
  const timeUp = remaining === 0 && !!set && index < set.length;
  useEffect(() => {
    if (!timeUp || !set) return;
    // The answer on screen counts even if Next wasn't pressed (the bar already said "Saved"). Unanswered questions
    // count as wrong in the score, as on a real test, but they are not recorded as answers: they were never seen, so
    // they must not lower topic scores or fill Review.
    const answered = withPick(picks, index, selected);
    const allPicks = [...answered, ...Array(Math.max(0, set.length - answered.length)).fill(-1)];
    const correct = set.filter((item, i) => allPicks[i] === item.answer).length;
    const day = today();
    updateProgress((p) => recordExam(recordExamAnswers(p, set, answered, day), { course, date: day, correct, total: set.length }));
    setSelected(null);
    clearSession(course, mode as 'exam' | 'mock');
    track({ name: 'test_completed', course, mode, correct, total: set.length });
    setPicks(allPicks);
    setIndex(set.length);
  }, [timeUp]); // eslint-disable-line react-hooks/exhaustive-deps
  const router = useRouter();
  // The keyboard hint is only for devices with one: a phone browser has no A to D keys. After mount, so the first
  // render matches everywhere.
  const [hasKeyboard, setHasKeyboard] = useState(true);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia?.('(hover: none) and (pointer: coarse)').matches) setHasKeyboard(false);
  }, []);

  // An exam or mock is also saved whenever it is left: Quit, Back, another tab or app, or the page closing. Saving only
  // after each answer lost the time spent on the current question, so a mock left after 30 minutes on one question
  // came back with the full hour. The latest state is kept here because the listeners are added once.
  const live = useRef<{ course: Course; mode: 'exam' | 'mock'; set: Question[]; picks: number[]; at: number; deadline: number | null } | null>(null);
  live.current =
    (mode === 'exam' || mode === 'mock') && set && index < set.length && picks.length > 0 ? { course, mode, set, picks, at: index, deadline } : null;
  useEffect(() => {
    const persist = () => {
      const l = live.current;
      if (!l) return;
      const remainingMs = l.deadline ? Math.max(0, l.deadline - Date.now()) : null;
      if (remainingMs === 0) return; // time is up: the sitting is being finished, not saved
      saveSession({ course: l.course, mode: l.mode, set: l.set, picks: l.picks, at: l.at, remainingMs, savedOn: today() });
    };
    const onHide = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'hidden') persist();
    };
    const app = AppState.addEventListener('change', (state) => state !== 'active' && persist());
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('pagehide', persist);
      document.addEventListener('visibilitychange', onHide);
    }
    return () => {
      persist();
      app.remove();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('pagehide', persist);
        document.removeEventListener('visibilitychange', onHide);
      }
    };
  }, []);
  // Android's Back button asks before leaving a session, like the on-screen Back and Quit. Set further down, once the
  // session is on screen; the loading, empty and results screens leave Back alone.
  const hardwareBack = useRef<() => boolean>(() => false);
  hardwareBack.current = () => false;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => hardwareBack.current());
    return () => sub.remove();
  }, []);

  const resumeSaved = (s: SavedSession) => {
    const at = resumeAt(s);
    setPicks(s.picks);
    setIndex(at);
    setSelected(s.picks[at] ?? null);
    if (s.remainingMs !== null) setDeadline(Date.now() + s.remainingMs);
    setSet(s.set);
    setSaved(null);
  };
  useEffect(() => {
    if (autoResume && saved && !set) resumeSaved(saved);
  }, [autoResume, saved]); // eslint-disable-line react-hooks/exhaustive-deps

  // Build the question set once, after saved progress has loaded.
  useEffect(() => {
    if (!loaded || set || saved !== null) return;
    if (mode === 'exam' || mode === 'mock') setSet(buildExam(questions, course));
    else if (mode === 'review') setSet(dueForReview(questions, progress, course, today()).map((q) => shuffleOptions(q)));
    else setSet(buildPractice(questions, progress, { course, topic }));
  }, [loaded, set, saved, mode, course, topic, progress]);

  if (!set && saved) {
    const resume = () => resumeSaved(saved);
    return (
      <Screen>
        <Card style={{ gap: Spacing.three }}>
          <ThemedText type="heading" accessibilityRole="header">
            Pick up where you left off?
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            You answered {saved.picks.length} of {saved.set.length} questions in a {course.toUpperCase()} {mode === 'mock' ? 'test-day mock' : 'practice exam'} on{' '}
            {saved.savedOn}.{saved.remainingMs !== null ? ` ${Math.ceil(saved.remainingMs / 60_000)} minutes are left on the clock.` : ''}
          </ThemedText>
          <Button label={`Continue from question ${resumeAt(saved) + 1}`} onPress={resume} />
          <Button
            variant="secondary"
            label="Start a new one"
            onPress={() => {
              clearSession(course, mode as 'exam' | 'mock');
              setSaved(null);
            }}
          />
        </Card>
      </Screen>
    );
  }

  if (!set) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">Loading questions…</ThemedText>
      </Screen>
    );
  }

  const title = mode === 'mock' ? 'Test-day mock' : mode === 'exam' ? 'Practice exam' : mode === 'review' ? 'Review' : topic ? topicLabel(topic) : 'Quick practice';
  const heading = `${course.toUpperCase()} · ${title}`;

  if (set.length === 0) {
    return (
      <Screen>
        <ThemedText type="heading">{heading}</ThemedText>
        <ThemedText themeColor="textSecondary">Nothing to review right now. Missed questions come back here when they are due.</ThemedText>
        <Button label="Back to home" href="/" />
      </Screen>
    );
  }

  if (index >= set.length) return <Results heading={heading} set={set} picks={picks} mode={mode} course={course} topic={topic} />;

  const q = set[index];
  const isExam = mode === 'exam' || mode === 'mock';
  const showFeedback = !isExam && selected !== null;

  const choose = (i: number) => {
    if (showFeedback) return;
    setSelected(i);
    // Practice and review show the verdict at once, so the answer is final: save it now. Saving on Continue lost the
    // answer when someone read the explanation and quit.
    if (!isExam) updateProgress((p) => recordAnswer(p, q.id, i === q.answer, today()));
  };

  const next = () => {
    if (selected === null) return;
    // After Previous, the picks already made further on are kept, and come back selected on the way forward.
    const allPicks = withPick(picks, index, selected);
    if (index + 1 === set.length) {
      const correct = set.filter((item, i) => allPicks[i] === item.answer).length;
      // An exam's picks can change until it is handed in (Previous goes back), so its answers are recorded together at
      // the end, with the exam itself.
      if (isExam) updateProgress((p) => recordExam(recordExamAnswers(p, set, allPicks, today()), { course, date: today(), correct, total: set.length }));
      if (isExam) clearSession(course, mode as 'exam' | 'mock');
      track({ name: 'test_completed', course, mode, correct, total: set.length });
    } else if (mode === 'exam' || mode === 'mock') {
      // Saved after every answer, so a closed tab or app doesn't lose the sitting.
      saveSession({ course, mode, set, picks: allPicks, at: index + 1, remainingMs: deadline ? Math.max(0, deadline - Date.now()) : null, savedOn: today() });
    }
    setPicks(allPicks);
    setSelected(isExam ? (allPicks[index + 1] ?? null) : null);
    setIndex(index + 1);
  };
  // Exams and mocks can go back, as on the paper test: the earlier pick comes back selected and can be changed.
  const previous = () => {
    if (!isExam || index === 0) return;
    // Keep this question's pick (and every later one): going back must not undo answers already given.
    const allPicks = withPick(picks, index, selected);
    setPicks(allPicks);
    setSelected(allPicks[index - 1] ?? null);
    setIndex(index - 1);
  };
  keys.current = quitting ? { count: 0 } : { choose, next, count: q.options.length, canGoOn: selected !== null };

  const isLast = index + 1 === set.length;
  const verdict = showFeedback ? (selected === q.answer ? 'correct' : 'wrong') : null;
  const nextBar = (
    <VerdictBar
      verdict={verdict}
      hint={isExam ? (selected !== null ? 'Answer saved' : 'Pick an answer') : 'Pick an answer'}
      onPrevious={isExam && index > 0 ? previous : undefined}
      detail={verdict === 'wrong' ? `Correct answer: ${q.options[q.answer]}` : undefined}
      label={isLast ? 'Finish' : verdict ? 'Continue' : 'Next'}
      onPress={next}
      disabled={selected === null}
    />
  );

  // Leave the quiz the same way every other pushed screen does. dismissTo('/') was reported to do nothing on iOS,
  // likely because Home sits inside the tabs, not directly in the root stack.
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  // Back and Quit both ask first. In the apps that is a native alert, always on screen; an inline card above the
  // question was out of view whenever the page was scrolled, so the buttons seemed to do nothing.
  const askQuit = () => {
    if (Platform.OS === 'web') return setQuitting(true);
    Alert.alert(
      `Quit this ${isExam ? 'exam' : 'session'}?`,
      isExam
        ? 'Your answers so far are saved. You can pick this exam up where you left off; it only counts toward readiness once it is finished.'
        : 'Answers so far are kept for review.',
      [
        { text: 'Keep going', style: 'cancel' },
        { text: 'Quit', style: 'destructive', onPress: leave },
      ],
    );
  };

  hardwareBack.current = () => {
    askQuit();
    return true;
  };

  return (
    <Screen onBack={askQuit} bottomBar={nextBar} bottomTone={verdict === 'correct' ? 'success' : verdict === 'wrong' ? 'danger' : null}>
      <View style={{ gap: Spacing.two }}>
        <View style={styles.headRow}>
          <Eyebrow>{heading}</Eyebrow>
          <View style={{ flex: 1 }} />
          {remaining !== null ? (
            <ThemedText type="statSmall" themeColor={remaining < 5 * 60_000 ? 'danger' : 'textSecondary'} accessibilityLabel={`${Math.ceil(remaining / 60_000)} minutes left`}>
              {String(Math.floor(remaining / 60_000)).padStart(2, '0')}:{String(Math.floor((remaining % 60_000) / 1000)).padStart(2, '0')}
            </ThemedText>
          ) : null}
          <ThemedText type="statSmall" style={styles.count}>
            {index + 1}
            <ThemedText type="statSmall" themeColor="textSecondary">
              {' '}/ {set.length}
            </ThemedText>
          </ThemedText>
          {/* The apps already have Back in the header, which asks the same question; Quit is the website's way out. */}
          {APP_LAYOUT ? null : (
            <Pressable accessibilityRole="button" accessibilityLabel="Quit" onPress={askQuit} hitSlop={8} style={styles.quit}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                Quit
              </ThemedText>
            </Pressable>
          )}
        </View>
        <ProgressBar value={(index + 1) / set.length} height={12} />
      </View>

      {quitting ? (
        <Card>
          <ThemedText type="bold">Quit this {isExam ? 'exam' : 'session'}?</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {isExam
              ? 'Your answers so far are saved. You can pick this exam up where you left off; it only counts toward readiness once it is finished.'
              : 'Answers so far are kept for review.'}
          </ThemedText>
          <Split gap={Spacing.two}>
            <Col basis={160}>
              <Button variant="secondary" label="Keep going" onPress={() => setQuitting(false)} />
            </Col>
            <Col basis={160}>
              <Button label="Quit" onPress={leave} />
            </Col>
          </Split>
        </Card>
      ) : null}

      <ThemedText type="subheading" accessibilityRole="header" style={styles.question}>
        {q.question}
      </ThemedText>

      <View style={{ gap: Spacing.two }} accessibilityRole="radiogroup">
        {q.options.map((opt, i) => (
          <AnswerOption
            key={opt}
            letter={LETTERS[i] ?? String(i + 1)}
            label={opt}
            state={
              showFeedback ? (i === q.answer ? 'correct' : i === selected ? 'wrong' : 'idle') : i === selected ? 'selected' : 'idle'
            }
            dimmed={showFeedback && i !== q.answer && i !== selected}
            picked={i === selected}
            onPress={() => choose(i)}
          />
        ))}
      </View>

      {showFeedback ? (
        <Feedback
          good={selected === q.answer}
          title="Why"
          explanation={q.explanation}
          source={sourceLine(q.source)}
          onReport={() => reportProblem('question', q.id, q.question)}
        />
      ) : null}
      {Platform.OS === 'web' && !APP_LAYOUT && hasKeyboard ? (
        <ThemedText type="small" themeColor="textSecondary">
          Keyboard: press A to {LETTERS[q.options.length - 1]} to answer, Enter for the next question.
        </ThemedText>
      ) : null}
    </Screen>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Records an exam's answered questions (a pick of -1, or none, was never answered and is left out). */
function recordExamAnswers(p: Progress, set: readonly Question[], picks: readonly number[], day: string): Progress {
  return set.reduce((acc, q, i) => (picks[i] !== undefined && picks[i] >= 0 ? recordAnswer(acc, q.id, picks[i] === q.answer, day) : acc), p);
}

function Results({ heading, set, picks, mode, course, topic }: { heading: string; set: Question[]; picks: number[]; mode: Mode; course: Course; topic?: string }) {
  const correct = set.filter((q, i) => picks[i] === q.answer).length;
  const score = correct / set.length;
  const passed = score >= PASS_MARK;
  const missed = set.map((q, i) => ({ q, pick: picks[i] })).filter(({ q, pick }) => pick !== q.answer);
  const theme = useTheme();
  // A passed full exam or mock is the happiest moment in the app: the one time we ask for a store rating.
  const passedExam = passed && (mode === 'exam' || mode === 'mock');
  useEffect(() => {
    if (passedExam) askForReviewAfterPass();
  }, [passedExam]);
  const exam = mode === 'exam' || mode === 'mock';
  const breakdown = exam ? topicScores(set, picks) : [];
  const weakest = breakdown.find((r) => r.score < PASS_MARK);
  // Group the misses by topic, weakest topic first, so a long list reads as a few short ones.
  const order = new Map(breakdown.map((r, i) => [r.topic, i]));
  const groups = new Map<string, typeof missed>();
  for (const m of missed) {
    const k = topicGroup(m.q.topic);
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }
  const grouped = [...groups].sort(([a], [b]) => (order.get(a) ?? 99) - (order.get(b) ?? 99));
  const again = { pathname: '/quiz', params: { course, mode, ...(topic ? { topic } : {}), t: String(Date.now()) } } as const;
  return (
    <Screen>
      <ResultsHead heading={heading} correct={correct} total={set.length} score={score} passed={passed} exam={exam} />
      {exam && passed ? <Notice tone="success">That is a pass. The real tests need 80% on both the written and the practical.</Notice> : null}

      {/* After a failed exam the most useful next step is the weakest topic, not another 50 questions straight away. */}
      {exam && !passed && weakest ? (
        <View style={{ gap: Spacing.two }}>
          <Button
            variant="signal"
            label={`Practise ${topicLabel(weakest.topic).toLowerCase()}`}
            href={{ pathname: '/quiz', params: { course, mode: 'practice', topic: weakest.topic } }}
          />
          <Split gap={Spacing.two}>
            <Col basis={200}>
              <Button variant="secondary" label="Take another exam" href={again} />
            </Col>
            <Col basis={200}>
              <Button variant="secondary" label="Back to home" href="/" />
            </Col>
          </Split>
        </View>
      ) : (
        <Split gap={Spacing.two}>
          <Col basis={200}>
            <Button variant="signal" label="Go again" href={again} />
          </Col>
          <Col basis={200}>
            <Button variant="secondary" label="Back to home" href="/" />
          </Col>
        </Split>
      )}

      {exam ? <TopicBreakdown rows={breakdown} course={course} /> : null}

      {/* The website's lead offer, at the moment a learner wants something to study from. Web only (email capture). */}
      {!APP_LAYOUT && !passed ? (
        <Card style={{ gap: Spacing.two }}>
          <ThemedText type="subheading">Get the free study guide</ThemedText>
          <ThemedText themeColor="textSecondary">Every key fact on a few printable pages, grouped by topic, with the handbook page for each.</ThemedText>
          <View style={{ alignSelf: 'flex-start' }}>
            <Button label="See the study guide" href="/study-guide" />
          </View>
        </Card>
      ) : null}

      {missed.length ? (
        <View style={{ gap: Spacing.three }}>
          <View style={{ gap: Spacing.one }}>
            <ThemedText type="heading" accessibilityRole="header">
              Questions to review · {missed.length}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {missed.some(({ pick }) => pick < 0)
                ? 'Ones you answered come back in Review tomorrow, then after 3 and 7 days, until you get them right each time. Ones you didn’t reach before time ran out are not added.'
                : 'These come back in Review tomorrow, then after 3 and 7 days, until you get them right each time.'}
            </ThemedText>
          </View>
          {grouped.map(([group, items]) => (
            <View key={group} style={{ gap: Spacing.two }}>
              <Eyebrow>{`${topicLabel(group)} · ${items.length}`}</Eyebrow>
              {items.map(({ q, pick }) => (
                <MissedCard key={q.id} q={q} pick={pick} />
              ))}
            </View>
          ))}
        </View>
      ) : (
        <Notice tone="success">No missed questions.</Notice>
      )}

      {mode === 'mock' ? (
        <Card style={{ gap: Spacing.three }}>
          <ThemedText type="heading">Now the practical</ThemedText>
          <ThemedText themeColor="textSecondary">
            The real course ends with a handling test as well, and it needs 80% too. Run the practical trainer to finish your mock.
          </ThemedText>
          <Button label="Start the practical trainer" href="/practical" />
        </Card>
      ) : null}
      {passed ? (
        // A success moment: one app, picked for the course they're studying.
        <FeaturedHandoff
          placement={mode === 'exam' || mode === 'mock' ? 'exam_pass' : 'practice_results'}
          app={course === 'crfsc' ? 'shootable' : 'huntable'}
          headline={course === 'crfsc' ? 'Where will you shoot once you have your RPAL?' : "Planning to hunt once you're licensed?"}
          more={course === 'crfsc' ? ['huntable', 'fishable'] : ['fishable', 'campable']}
        />
      ) : mode === 'exam' || mode === 'mock' ? (
        <HandoffCards placement="exam_fail" title="For when you pass" lead="Free apps from the same team, for after your licence arrives." />
      ) : (
        <HandoffCards placement="practice_results" title="After your course" />
      )}
    </Screen>
  );
}

type TopicScore = { topic: string; correct: number; total: number; score: number };

/** An exam's score by topic, weakest first. */
function topicScores(set: Question[], picks: number[]): TopicScore[] {
  const byTopic = new Map<string, { correct: number; total: number }>();
  set.forEach((q, i) => {
    const t = byTopic.get(topicGroup(q.topic)) ?? { correct: 0, total: 0 };
    t.total += 1;
    if (picks[i] === q.answer) t.correct += 1;
    byTopic.set(topicGroup(q.topic), t);
  });
  return [...byTopic].map(([topic, r]) => ({ topic, ...r, score: r.correct / r.total })).sort((a, b) => a.score - b.score || b.total - a.total);
}

/** The score table. A topic under the pass mark is a row you tap to practise it; one colour per row (bar and score agree). */
function TopicBreakdown({ rows, course }: { rows: TopicScore[]; course: Course }) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.two }}>
      <ThemedText type="heading" accessibilityRole="header">
        Your score by topic
      </ThemedText>
      <Card style={{ gap: 0, paddingVertical: Spacing.one }}>
        {rows.map((r, i) => {
          const low = r.score < PASS_MARK;
          const body = (hovered?: boolean) => (
            <View
              style={[
                styles.topicRow,
                i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border } : null,
                hovered ? { backgroundColor: theme.background } : null,
              ]}>
              <View style={{ flex: 1, gap: Spacing.one }}>
                <ThemedText type="smallBold">{topicLabel(r.topic)}</ThemedText>
                <ProgressBar value={r.score} height={6} tone={low ? 'danger' : 'success'} />
              </View>
              <ThemedText type="smallBold" themeColor={low ? 'danger' : 'success'} style={[styles.count, { minWidth: 44, textAlign: 'right' }]}>
                {r.correct} / {r.total}
              </ThemedText>
              <View style={{ width: 20, alignItems: 'flex-end' }}>{low ? <ThemedText themeColor="textSecondary">›</ThemedText> : null}</View>
            </View>
          );
          return low ? (
            <Link key={r.topic} href={{ pathname: '/quiz', params: { course, mode: 'practice', topic: r.topic } }} asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={`${topicLabel(r.topic)}: ${r.correct} of ${r.total} correct. Practise this topic`}>
                {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => body(pressed || hovered)}
              </Pressable>
            </Link>
          ) : (
            <View key={r.topic} accessible accessibilityLabel={`${topicLabel(r.topic)}: ${r.correct} of ${r.total} correct`}>
              {body()}
            </View>
          );
        })}
      </Card>
      <ThemedText type="small" themeColor="textSecondary">
        Tap a topic under {Math.round(PASS_MARK * 100)}% to practise it.
      </ThemedText>
    </View>
  );
}

/** A missed question: the question leads, your answer and the right one under it, then the explanation in smaller type. */
function MissedCard({ q, pick }: { q: Question; pick: number }) {
  const theme = useTheme();
  return (
    <Card style={[styles.explain, { borderLeftColor: theme.danger }]}>
      <ThemedText type="bold" style={{ fontSize: 17, lineHeight: 25 }}>
        {q.question}
      </ThemedText>
      <ThemedText type="small" themeColor="danger">
        {pick >= 0 ? `Your answer: ${q.options[pick]}` : 'Not answered: time ran out'}
      </ThemedText>
      <ThemedText type="smallBold" themeColor="success">
        Correct answer: {q.options[q.answer]}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={{ lineHeight: 21 }}>
        {q.explanation}
      </ThemedText>
      {sourceLine(q.source) ? (
        <ThemedText type="small" themeColor="textSecondary">
          {sourceLine(q.source)}
        </ThemedText>
      ) : null}
      <ReportLink onPress={() => reportProblem('question', q.id, q.question)} />
    </Card>
  );
}

function ResultsHead({ heading, correct, total, score, passed, exam }: { heading: string; correct: number; total: number; score: number; passed: boolean; exam: boolean }) {
  const theme = useTheme();
  // Green only for a pass mark, in practice rounds as in exams.
  const good = passed;
  return (
    <View style={[styles.resultHead, { backgroundColor: good ? theme.successBg : theme.tintSand }]}>
      <Ring value={score} size={132} stroke={12} color={good ? theme.success : theme.danger} track="rgba(0,0,0,0.07)" label={`${Math.round(score * 100)}%`} />
      <View style={{ alignItems: 'center', gap: Spacing.one }}>
        <Eyebrow>{heading}</Eyebrow>
        <ThemedText type="title" accessibilityRole="header" style={{ textAlign: 'center' }}>
          {exam ? (passed ? 'That’s a pass' : 'Not a pass yet') : 'Round complete'}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {correct} of {total} correct{exam ? ` · pass mark ${Math.round(PASS_MARK * 100)}%` : ''}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  count: { fontVariant: ['tabular-nums'] },
  quit: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
  question: { marginTop: Spacing.two, fontSize: 21, lineHeight: 29 },
  explain: { borderLeftWidth: 4 },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.two + 2, paddingHorizontal: Spacing.one, minHeight: 52 },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: Spacing.three },
  barHint: { flex: 1 },
  resultHead: { borderRadius: Radius + 4, padding: Spacing.five, gap: Spacing.three, alignItems: 'center' },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  track: { height: 8, borderRadius: 4, overflow: 'visible', position: 'relative' },
  fill: { height: 8, borderRadius: 4 },
  passLine: { position: 'absolute', top: -4, width: 2, height: 16 },
});
