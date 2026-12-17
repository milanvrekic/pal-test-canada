import type { Metadata } from 'expo-router/server';

import { PracticeLanding, bankSize } from '@/components/practice-landing';
import { page } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return page('/cfsc-practice-test', {
    title: 'Free PAL practice test online (CFSC) | PAL Test Canada',
    description: `Free PAL practice test for the Canadian Firearms Safety Course: ${bankSize('cfsc')} questions with answers and handbook page references. No sign-up needed.`,
  });
}

export default function CfscPracticeTest() {
  return (
    <PracticeLanding
      title="Free PAL practice test (CFSC)"
      intro="Practice questions for the Canadian Firearms Safety Course, the course you pass for a non-restricted PAL. Every question has its answer, an explanation and the handbook page it comes from. No sign-up, and your progress stays on your device."
      sections={[{ course: 'cfsc', heading: 'Sample CFSC questions with answers', count: 15 }]}
      faq={[
        { q: 'Is there a free PAL practice test online?', a: 'Yes. This CFSC practice test is free and needs no sign-up.' },
        {
          q: 'How many questions are in the CFSC practice test?',
          a: `The test has ${bankSize('cfsc')} questions, each with an answer and a handbook page reference.`,
        },
        {
          q: 'Is the CFSC the same as the PAL course?',
          a: 'The Canadian Firearms Safety Course (CFSC) is the course this PAL practice test is written for.',
        },
        {
          q: 'Is there a practice test for the restricted course?',
          a: 'Yes. The CRFSC practice test covers the restricted course. Use the link on this page.',
        },
      ]}
      faqLinks={[
        { label: 'CRFSC practice test', href: '/crfsc-practice-test' },
        { label: 'PAL test questions and answers', href: '/pal-test-questions' },
      ]}
    />
  );
}
