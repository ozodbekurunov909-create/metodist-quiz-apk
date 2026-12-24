import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAverageEvaluationScore,
  deriveVerdictFromScore,
  evaluateMcqDeterministic,
  formatStrictEvaluationJson,
  validateEvaluationResult,
} from './evaluator';
import type { EvaluationInput, McqQuestion } from '../types/quiz';

const sampleMcq: McqQuestion = {
  id: 'q_1',
  type: 'mcq',
  topic: 'Glikoliz',
  difficulty: 'easy',
  question: 'Glikoliz qayerda kechadi?',
  options: [
    { id: 'A', text: 'Mitoxondriyada' },
    { id: 'B', text: 'Sitoplazmada' },
    { id: 'C', text: 'Yadroda' },
    { id: 'D', text: 'Ribosomada' },
  ],
  correct_option_id: 'B',
  explanation: 'Manbaga ko‘ra glikoliz sitoplazmada kechadi.',
  source_chunk: 'Glikoliz sitoplazmada kechadi va kislorodni talab qilmaydi.',
  page_or_slide: 1,
};

test('evaluateMcqDeterministic enforces exact Rule 2 scoring (1 or 0)', () => {
  const ok = evaluateMcqDeterministic(sampleMcq, 'B', 'bio.pdf', 'uz');
  assert.equal(ok.verdict, 'correct');
  assert.equal(ok.score, 1);
  assert.equal(ok.mode, 'mcq');
  assert.equal(ok.citation.file_name, 'bio.pdf');
  assert.equal(ok.citation.page_or_slide, 1);
  assert.equal(ok.citation.excerpt, sampleMcq.source_chunk);

  const wrong = evaluateMcqDeterministic(sampleMcq, 'A', 'bio.pdf', 'uz');
  assert.equal(wrong.verdict, 'incorrect');
  assert.equal(wrong.score, 0);
  assert.ok(wrong.missing_points.length > 0);
  assert.ok(wrong.next_hint.length > 0);
});

test('validateEvaluationResult enforces open_qa partial score bounds and citation defaults', () => {
  const input: EvaluationInput = {
    question_id: 'q_2',
    type: 'open_qa',
    question: 'Krebs sikli vazifasi?',
    correct_option_id: null,
    key_points: ['NADH yig‘adi', 'FADH2 yig‘adi', 'Matriksda kechadi'],
    source_chunk: 'Krebs sikli NADH va FADH2 koenzimlarini yig‘adi.',
    file_name: 'bio.pdf',
    page_or_slide: 2,
    student_answer: 'U NADH yig‘ib beradi.',
  };

  const validated = validateEvaluationResult(
    {
      question_id: 'q_2',
      mode: 'open_qa',
      verdict: 'partial',
      score: 1.4, // intentionally out of bounds to test clamping
      feedback_short: 'Asosiy koenzim to‘g‘ri ko‘rsatildi, lekin FADH2 tushib qoldi.',
      matched_points: ['NADH yig‘adi'],
      missing_points: ['FADH2 yig‘adi', 'Mitoxondriya matriksida kechishi'],
      citation: {},
      next_hint: 'Keyingi safar barcha elektron tashuvchi koenzimlarni sanab o‘ting.',
    },
    input,
  );

  assert.equal(validated.score, 1);
  assert.equal(validated.verdict, 'partial');
  assert.equal(validated.citation.file_name, 'bio.pdf');
  assert.equal(validated.citation.page_or_slide, 2);
  assert.equal(validated.citation.excerpt, input.source_chunk);
});

test('validateEvaluationResult overrides hallucinated MCQ score deterministically', () => {
  const input: EvaluationInput = {
    question_id: 'q_1',
    type: 'mcq',
    question: sampleMcq.question,
    correct_option_id: 'B',
    key_points: [],
    source_chunk: sampleMcq.source_chunk,
    file_name: 'bio.pdf',
    page_or_slide: 1,
    student_answer: 'C',
  };

  const result = validateEvaluationResult(
    {
      verdict: 'correct',
      score: 1,
      feedback_short: 'Izoh.',
      next_hint: 'Manbaga qarang.',
    },
    input,
  );

  assert.equal(result.verdict, 'incorrect');
  assert.equal(result.score, 0);
});

test('formatStrictEvaluationJson outputs exact schema keys only', () => {
  const evalResult = evaluateMcqDeterministic(sampleMcq, 'B', 'bio.pdf', 'uz');
  const parsed = JSON.parse(formatStrictEvaluationJson(evalResult));
  assert.deepEqual(Object.keys(parsed), [
    'question_id',
    'mode',
    'verdict',
    'score',
    'feedback_short',
    'matched_points',
    'missing_points',
    'citation',
    'next_hint',
  ]);
  assert.deepEqual(Object.keys(parsed.citation), [
    'file_name',
    'page_or_slide',
    'excerpt',
  ]);
});

test('deriveVerdictFromScore and computeAverageEvaluationScore behave accurately', () => {
  assert.equal(deriveVerdictFromScore(0.95), 'correct');
  assert.equal(deriveVerdictFromScore(0.65), 'partial');
  assert.equal(deriveVerdictFromScore(0.2), 'incorrect');

  const ok = evaluateMcqDeterministic(sampleMcq, 'B', 'bio.pdf');
  const wrong = evaluateMcqDeterministic(sampleMcq, 'A', 'bio.pdf');
  assert.equal(computeAverageEvaluationScore([ok, wrong]), 0.5);
  assert.equal(computeAverageEvaluationScore([]), null);
});
