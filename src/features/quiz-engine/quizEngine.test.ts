import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMixedSession, buildModeSession, fisherYates } from './shuffle';
import {
  gradeFillBlankInstant,
  gradeMatchingInstant,
  gradeMcqInstant,
  gradeMultiSelectInstant,
  gradeOrderingInstant,
  gradeTrueFalseInstant,
  updateMistakeVault,
} from './grader';
import { assessImageQualityMetrics } from './imageQuality';
import type { QuestionItem } from './types';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

const sampleItems: QuestionItem[] = [
  {
    id: 'q1',
    type: 'mcq',
    topic: 'T1',
    difficulty: 'easy',
    question: 'Q1?',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'B' },
      { id: 'C', text: 'C' },
      { id: 'D', text: 'D' },
    ],
    correctOptionId: 'B',
    citation: { fileName: 'doc.pdf', pageOrSlide: 1, excerpt: 'Ex1' },
  },
  {
    id: 'q2',
    type: 'mcq',
    topic: 'T1',
    difficulty: 'medium',
    question: 'Q2?',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'B' },
      { id: 'C', text: 'C' },
      { id: 'D', text: 'D' },
    ],
    correctOptionId: 'A',
    citation: { fileName: 'doc.pdf', pageOrSlide: 1, excerpt: 'Ex2' },
  },
  {
    id: 'q3',
    type: 'open_qa',
    topic: 'T2',
    difficulty: 'medium',
    question: 'Q3?',
    keyPoints: ['P1', 'P2', 'P3'],
    citation: { fileName: 'doc.pdf', pageOrSlide: 2, excerpt: 'Ex3' },
  },
  {
    id: 'q4',
    type: 'true_false',
    topic: 'T3',
    difficulty: 'easy',
    question: 'Q4?',
    correctBoolean: false,
    citation: { fileName: 'doc.pdf', pageOrSlide: 3, excerpt: 'Ex4' },
  },
];

test('fisherYates preserves length and elements without mutating input', () => {
  const input = [1, 2, 3, 4, 5];
  const out = fisherYates(input, makeSeededRng(42));
  assert.deepEqual(input, [1, 2, 3, 4, 5]);
  assert.equal(out.length, 5);
  assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
});

test('buildMixedSession avoids consecutive same-topic items and shuffles options', () => {
  const session = buildMixedSession(sampleItems, makeSeededRng(7));
  assert.equal(session.length, 4);
  for (let i = 1; i < session.length; i += 1) {
    assert.notEqual(session[i].topic, session[i - 1].topic);
  }
  const openOnly = buildModeSession(sampleItems, 'open_qa', makeSeededRng(7));
  assert.equal(openOnly.length, 1);
  assert.equal(openOnly[0].type, 'open_qa');
});

test('instant graders return correct verdicts and partial scores', () => {
  assert.equal(gradeMcqInstant(sampleItems[0], 'B').verdict, 'correct');
  assert.equal(gradeMcqInstant(sampleItems[0], 'C').score, 0);
  assert.equal(gradeTrueFalseInstant(sampleItems[3], false).verdict, 'correct');
  assert.equal(gradeTrueFalseInstant(sampleItems[3], true).verdict, 'incorrect');

  const multi: QuestionItem = {
    id: 'm1',
    type: 'multi_select',
    topic: 'T',
    difficulty: 'medium',
    question: 'M?',
    options: [
      { id: 'A', text: '1' },
      { id: 'B', text: '2' },
      { id: 'C', text: '3' },
    ],
    correctOptionIds: ['A', 'B'],
    citation: { fileName: 'd.pdf', pageOrSlide: 1, excerpt: 'e' },
  };
  assert.equal(gradeMultiSelectInstant(multi, ['A', 'B']).verdict, 'correct');
  assert.equal(gradeMultiSelectInstant(multi, ['A']).verdict, 'partial');

  const fill: QuestionItem = {
    id: 'f1',
    type: 'fill_blank',
    topic: 'T',
    difficulty: 'easy',
    question: '___',
    acceptedAnswers: ['kislorod'],
    citation: { fileName: 'd.pdf', pageOrSlide: 1, excerpt: 'e' },
  };
  assert.equal(gradeFillBlankInstant(fill, 'Kislorod').score, 1);
  assert.equal(gradeFillBlankInstant(fill, 'azot').verdict, 'incorrect');

  const ord: QuestionItem = {
    id: 'o1',
    type: 'ordering',
    topic: 'T',
    difficulty: 'hard',
    question: 'Order?',
    correctOrder: ['1', '2', '3', '4'],
    citation: { fileName: 'd.pdf', pageOrSlide: 1, excerpt: 'e' },
  };
  assert.equal(gradeOrderingInstant(ord, ['1', '2', '3', '4']).score, 1);
  assert.equal(gradeOrderingInstant(ord, ['1', '2', '4', '3']).verdict, 'partial');

  const mat: QuestionItem = {
    id: 'mt1',
    type: 'matching',
    topic: 'T',
    difficulty: 'medium',
    question: 'Match?',
    matchingPairs: [
      { id: 'p1', left: 'L1', right: 'R1' },
      { id: 'p2', left: 'L2', right: 'R2' },
    ],
    citation: { fileName: 'd.pdf', pageOrSlide: 1, excerpt: 'e' },
  };
  assert.equal(gradeMatchingInstant(mat, { p1: 'R1', p2: 'R2' }).score, 1);
  assert.equal(gradeMatchingInstant(mat, { p1: 'R1', p2: 'R1' }).verdict, 'partial');
});

test('updateMistakeVault keeps only incorrect/partial items and graduates correct ones', () => {
  const wrong = gradeMcqInstant(sampleItems[0], 'A');
  const right = gradeMcqInstant(sampleItems[0], 'B');
  let vault = updateMistakeVault([], sampleItems[0], wrong, '2026-12-23T00:00:00Z');
  assert.equal(vault.length, 1);
  assert.equal(vault[0].attempts, 1);

  vault = updateMistakeVault(vault, sampleItems[0], wrong, '2026-12-23T00:01:00Z');
  assert.equal(vault.length, 1);
  assert.equal(vault[0].attempts, 2);

  vault = updateMistakeVault(vault, sampleItems[0], right, '2026-12-23T00:02:00Z');
  assert.equal(vault.length, 0);
});

test('assessImageQualityMetrics warns on low resolution, darkness, or blur', () => {
  const bad = assessImageQualityMetrics({
    width: 480,
    height: 320,
    brightness: 35,
    contrast: 15,
    sharpness: 60,
  });
  assert.equal(bad.isLowQuality, true);
  assert.ok(bad.warnings.length >= 3);

  const good = assessImageQualityMetrics({
    width: 1600,
    height: 1200,
    brightness: 180,
    contrast: 65,
    sharpness: 420,
  });
  assert.equal(good.isLowQuality, false);
  assert.equal(good.warnings.length, 0);
});
