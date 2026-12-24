import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeQuizStats,
  formatStrictJson,
  hasAdjacentDuplicateTopics,
  interleaveTopics,
  parseJsonSafe,
  validateQuizPayload,
  verifySourceGrounding,
} from './quizLogic';
import {
  analyzeSourceText,
  extractTextFromDocxXml,
  extractTextFromSlideXml,
  parseSlideNumber,
} from './docParser';
import type { QuizQuestion } from '../types/quiz';

const sampleQuestions: QuizQuestion[] = [
  {
    id: 'a1',
    type: 'mcq',
    topic: 'Glikoliz',
    difficulty: 'easy',
    question: 'Glikoliz qayerda kechadi?',
    options: [
      { id: 'A', text: 'Yadro' },
      { id: 'B', text: 'Sitoplazma' },
      { id: 'C', text: 'Ribosoma' },
      { id: 'D', text: 'Golji' },
    ],
    correct_option_id: 'B',
    explanation: 'Sitoplazmada sodir bo‘ladi.',
    source_chunk: 'Glikoliz sitoplazmada kechadi.',
    page_or_slide: 1,
  },
  {
    id: 'a2',
    type: 'mcq',
    topic: 'Glikoliz',
    difficulty: 'medium',
    question: 'Glikolizdan nechta ATF chiqadi?',
    options: [
      { id: 'A', text: '2' },
      { id: 'B', text: '10' },
      { id: 'C', text: '32' },
      { id: 'D', text: '4' },
    ],
    correct_option_id: 'A',
    explanation: 'Sof 2 ta ATF hosil bo‘ladi.',
    source_chunk: 'Natijada sof 2 ta ATF hosil bo‘ladi.',
    page_or_slide: 1,
  },
  {
    id: 'b1',
    type: 'open_qa',
    topic: 'Krebs sikli',
    difficulty: 'medium',
    question: 'Krebs siklining asosiy vazifasi nima?',
    key_points: ['NADH yig‘adi', 'FADH2 yig‘adi', 'Mitoxondriya matriksida kechadi'],
    source_chunk: 'Krebs siklining vazifasi NADH va FADH2 yig‘ishdir.',
    page_or_slide: 2,
  },
  {
    id: 'c1',
    type: 'open_qa',
    topic: 'Oksidlovchi fosforillanish',
    difficulty: 'hard',
    question: 'Kislorodning roli nima?',
    key_points: ['Oxirgi elektron akseptori', 'Suv hosil qiladi', 'Proton gradientini saqlaydi'],
    source_chunk: 'Kislorod oxirgi elektron akseptoridir.',
    page_or_slide: 3,
  },
];

test('hasAdjacentDuplicateTopics detects consecutive same-topic items', () => {
  const violations = hasAdjacentDuplicateTopics(sampleQuestions);
  assert.equal(violations.length, 1);
  assert.equal(violations[0].topic, 'Glikoliz');
  assert.equal(violations[0].indexA, 0);
  assert.equal(violations[0].indexB, 1);
});

test('interleaveTopics eliminates adjacent duplicate topics and reassigns sequential IDs', () => {
  const reordered = interleaveTopics(sampleQuestions);
  assert.equal(reordered.length, 4);
  assert.deepEqual(
    reordered.map((q) => q.id),
    ['q_1', 'q_2', 'q_3', 'q_4'],
  );
  assert.equal(hasAdjacentDuplicateTopics(reordered).length, 0);
});

test('validateQuizPayload accepts valid mixed payload and rejects malformed mcq', () => {
  const valid = validateQuizPayload({ questions: sampleQuestions });
  assert.equal(valid.questions.length, 4);

  assert.throws(() => {
    validateQuizPayload({
      questions: [
        {
          id: 'bad',
          type: 'mcq',
          topic: 'T',
          difficulty: 'easy',
          question: 'Q?',
          options: [{ id: 'A', text: 'Only one' }],
          correct_option_id: 'A',
          explanation: 'E',
          source_chunk: 'S',
          page_or_slide: 1,
        },
      ],
    });
  });
});

test('verifySourceGrounding matches exact and OCR-variant quotes', () => {
  const source =
    'Glikoliz sitoplazmada kechadi. Natijada sof 2 ta ATF hosil boladi. Krebs siklining vazifasi NADH va FADH2 yigishdir.';
  const report = verifySourceGrounding(sampleQuestions, source);
  assert.equal(report.checkedCount, 4);
  assert.equal(report.results.a1.grounded, true);
  assert.equal(report.results.a1.matchScore, 1);
  assert.equal(report.results.c1.grounded, false);
});

test('computeQuizStats calculates MCQ accuracy and open_qa rubric coverage', () => {
  const stats = computeQuizStats(
    sampleQuestions,
    { a1: 'B', a2: 'C' },
    { b1: [true, true, false], c1: [true, false, false] },
  );
  assert.equal(stats.total, 4);
  assert.equal(stats.mcqCount, 2);
  assert.equal(stats.openCount, 2);
  assert.equal(stats.mcqAnswered, 2);
  assert.equal(stats.mcqCorrect, 1);
  assert.equal(stats.openPointsChecked, 3);
  assert.equal(stats.openPointsTotal, 6);
  assert.equal(stats.topicCount, 3);
});

test('formatStrictJson emits clean schema with no extra fields', () => {
  const json = formatStrictJson({ questions: [sampleQuestions[0], sampleQuestions[2]] });
  const parsed = parseJsonSafe(json) as { questions: Record<string, unknown>[] };
  assert.equal(parsed.questions.length, 2);
  assert.deepEqual(Object.keys(parsed), ['questions']);
  assert.equal(parsed.questions[0].page_or_slide, 1);
});

test('DOCX and PPTX XML extractors preserve page and slide numbers', () => {
  const docxXml =
    '<w:document><w:body><w:p><w:r><w:t>Birinchi sahifa matni.</w:t></w:r></w:p><w:p><w:r><w:br w:type="page"/><w:t>Ikkinchi &amp; oxirgi sahifa.</w:t></w:r></w:p></w:body></w:document>';
  const docxResult = extractTextFromDocxXml(docxXml);
  assert.equal(docxResult.pageCount, 2);
  assert.match(docxResult.text, /\[Sahifa 1\]/);
  assert.match(docxResult.text, /\[Sahifa 2\]/);
  assert.match(docxResult.text, /Ikkinchi & oxirgi sahifa\./);

  const slideXml =
    '<p:sld><a:p><a:r><a:t>HTTP Protokoli</a:t></a:r></a:p><a:p><a:r><a:t>Stateless arxitektura</a:t></a:r></a:p></p:sld>';
  assert.equal(extractTextFromSlideXml(slideXml), 'HTTP Protokoli\nStateless arxitektura');
  assert.equal(parseSlideNumber('ppt/slides/slide12.xml'), 12);

  const stats = analyzeSourceText(docxResult.text);
  assert.equal(stats.detectedMarkers, 2);
  assert.ok(stats.words >= 5);
});
