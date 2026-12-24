import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildStudyPackPrompt,
  extractDatesFromSourceText,
  normalizeStudyPack,
} from './studyPack.ts';

const RAW_MIXED = {
  tests: [
    {
      id: 't1',
      subtype: 'single_choice',
      question: 'ATF qayerda sintezlanadi?',
      options: ['Mitoxondriya', 'Yadro', 'Vakuola', 'Ribosoma'],
      correctIndexes: [0, 2],
      sourceRef: 'Sahifa 1',
    },
    {
      id: 't2',
      subtype: 'multiple_choice',
      question: 'Qaysi moddalar NADH va FADH2 bilan bog‘liq?',
      options: ['Krebs sikli', 'Elektron zanjir', 'Suv', 'Tuz'],
      correctIndexes: [0],
      sourceRef: 'Sahifa 2',
    },
  ],
  qaList: [
    {
      id: 'qa1',
      question: 'Glikoliz qayerda kechadi?',
      answer: 'Sitoplazmada kechadi.',
      keyPoints: ['Sitoplazma', '2 ta ATF'],
      sourceRef: 'Sahifa 1',
    },
  ],
  keyPoints: ['Glikoliz 2 ta ATF beradi'],
  keyDates: [{ date: '2014-yil', event: 'Qonun qabul qilingan.', sourceRef: 'Sahifa 1' }],
};

test('normalizeStudyPack strictly enforces test_only mode (empty qaList)', () => {
  const pack = normalizeStudyPack(RAW_MIXED, {
    mode: 'test_only',
    testSubtype: 'single_choice',
    questionCount: 4,
    includeKeyPoints: true,
    includeKeyDates: false,
  });
  assert.equal(pack.mode, 'test_only');
  assert.equal(pack.qaList.length, 0);
  assert.equal(pack.tests.length, 2);
  assert.equal(pack.tests[0].subtype, 'single_choice');
  assert.equal(pack.tests[0].correctIndexes.length, 1);
  assert.equal(pack.tests[1].subtype, 'single_choice');
  assert.equal(pack.keyPoints.length, 1);
  assert.equal(pack.keyDates.length, 0);
});

test('normalizeStudyPack strictly enforces qa_only mode (empty tests)', () => {
  const pack = normalizeStudyPack(RAW_MIXED, {
    mode: 'qa_only',
    questionCount: 4,
    includeKeyPoints: false,
    includeKeyDates: true,
  });
  assert.equal(pack.mode, 'qa_only');
  assert.equal(pack.tests.length, 0);
  assert.equal(pack.qaList.length, 1);
  assert.equal(pack.keyPoints.length, 0);
  assert.equal(pack.keyDates.length, 1);
});

test('normalizeStudyPack enforces multiple_choice >= 2 correctIndexes in both mode', () => {
  const pack = normalizeStudyPack(RAW_MIXED, {
    mode: 'both',
    testSubtype: 'multiple_choice',
    questionCount: 4,
    includeKeyPoints: true,
    includeKeyDates: true,
  });
  assert.equal(pack.tests.length, 2);
  assert.equal(pack.qaList.length, 1);
  assert.ok(pack.tests.every((t) => t.subtype === 'multiple_choice' && t.correctIndexes.length >= 2));
});

test('buildStudyPackPrompt and extractDatesFromSourceText behave cleanly', () => {
  const prompt = buildStudyPackPrompt(
    { mode: 'test_only', testSubtype: 'multiple_choice', questionCount: 5, includeKeyPoints: false, includeKeyDates: true },
    'tg',
  );
  assert.match(prompt, /qaList/);
  assert.match(prompt, /multiple_choice/);

  const dates = extractDatesFromSourceText(
    '[Sahifa 1] 2014-yilda Tojikistonda №1096 sonli Muhim qonun qabul qilindi.',
    'qonun.pdf',
  );
  assert.ok(dates.length >= 1);
  assert.match(dates[0].sourceRef ?? '', /Sahifa 1/);
});
