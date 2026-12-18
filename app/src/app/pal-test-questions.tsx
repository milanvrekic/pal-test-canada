import type { Metadata } from 'expo-router/server';

import { PracticeLanding, bankSize } from '@/components/practice-landing';
import { page } from '@/lib/seo';

const total = bankSize('cfsc') + bankSize('crfsc');

export function generateMetadata(): Metadata {
  return page('/pal-test-questions', {
    title: 'PAL test and exam questions with answers | PAL Test Canada',
    description: `PAL test questions with answers for the CFSC and CRFSC: ${total} questions, each cited to the student handbook and checked by a certified instructor.`,
  });
}

export default function PalTestQuestions() {
  return (
    <PracticeLanding
      title="PAL test and exam questions with answers"
      intro="The PAL written tests are multiple choice and need 80% to pass. These sample questions come from both courses: the CFSC for a non-restricted licence, and the CRFSC for a restricted one (RPAL). Each shows the correct answer, why it's right, and the handbook page."
      sections={[
        { course: 'cfsc', heading: 'CFSC (non-restricted) questions', count: 10 },
        { course: 'crfsc', heading: 'CRFSC (restricted) questions', count: 8 },
      ]}
      faq={[
        {
          q: 'Where can I find PAL exam questions and answers?',
          a: `This page lists ${total} questions with answers, each cited to the student handbook.`,
        },
        {
          q: 'Are these the real PAL exam questions?',
          a: 'They are written in the format of the exam from the handbook and checked by a certified instructor. They are not copies of the official exam.',
        },
        {
          q: 'Do the questions cover the CFSC and the restricted course?',
          a: 'Yes. The page covers both the CFSC and the CRFSC.',
        },
        {
          q: 'Can I take these as a timed practice test instead?',
          a: 'Yes. Use the free CFSC practice test to answer questions in test form.',
          link: { label: 'Free CFSC practice test', href: '/cfsc-practice-test' },
        },
      ]}
    />
  );
}
