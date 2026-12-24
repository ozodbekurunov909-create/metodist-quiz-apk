import test from 'node:test';
import assert from 'node:assert/strict';
import {
  splitIntoStudyChunks,
  splitMarkedDocumentIntoChunks,
} from './chunks';
import {
  VAULT_KEY,
  clearMistakeVault,
  loadMistakeVault,
  recordAttemptInVault,
  removeFromMistakeVault,
} from '../quiz-engine/mistakeVault';
import { gradeMcqInstant } from '../quiz-engine/grader';
import {
  SEED_CHUNKS,
  SEED_QUESTIONS,
  SEED_SAMPLE_DOCUMENT,
  SEED_TOPICS,
} from '../../data/seedStudyData';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

test('splitIntoStudyChunks handles empty text, whitespace cleanup, and null page', () => {
  assert.deepEqual(splitIntoStudyChunks('empty.pdf', 1, '   \n\n  '), []);

  const chunks = splitIntoStudyChunks(
    'notes.pdf',
    null,
    'First   paragraph.\r\n\r\n\r\n\r\nSecond\tparagraph.',
    1200,
  );
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].id, 'notes.pdf_p0_c1');
  assert.equal(chunks[0].pageOrSlide, null);
  assert.equal(chunks[0].text, 'First paragraph.\n\nSecond paragraph.');
});

test('splitIntoStudyChunks splits paragraphs exceeding maxChars while preserving order', () => {
  const p1 = 'A'.repeat(60);
  const p2 = 'B'.repeat(60);
  const p3 = 'C'.repeat(40);
  const chunks = splitIntoStudyChunks('doc.pdf', 4, `${p1}\n\n${p2}\n\n${p3}`, 105);
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].id, 'doc.pdf_p4_c1');
  assert.equal(chunks[0].text, p1);
  assert.equal(chunks[1].id, 'doc.pdf_p4_c2');
  assert.equal(chunks[1].text, `${p2}\n\n${p3}`);
});

test('splitMarkedDocumentIntoChunks parses Sahifa/Slayd markers and tags lowQuality', () => {
  const text = '[Sahifa 1]\nBirinchi matn.\n\n[Slayd 2]\nIkkinchi matn.';
  const chunks = splitMarkedDocumentIntoChunks('deck.pptx', text, {
    lowQuality: true,
  });
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].pageOrSlide, 1);
  assert.equal(chunks[1].pageOrSlide, 2);
  assert.equal(chunks[0].lowQuality, true);
  assert.equal(chunks[1].lowQuality, true);
});

test('mistakeVault persists under quiz_mistake_vault_v1, tracks wrongCount, and graduates on correct', () => {
  const backing = installMemoryLocalStorage();
  assert.equal(VAULT_KEY, 'quiz_mistake_vault_v1');
  assert.deepEqual(loadMistakeVault(), []);

  const q = SEED_QUESTIONS[0];
  const wrongResult = gradeMcqInstant(q, 'A');
  const rightResult = gradeMcqInstant(q, 'B');

  const afterFirstWrong = recordAttemptInVault(q, wrongResult, '2026-12-23T10:00:00Z');
  assert.equal(afterFirstWrong.length, 1);
  assert.equal(afterFirstWrong[0].wrongCount, 1);
  assert.ok(backing.has(VAULT_KEY));

  const afterSecondWrong = recordAttemptInVault(q, wrongResult, '2026-12-23T10:01:00Z');
  assert.equal(afterSecondWrong.length, 1);
  assert.equal(afterSecondWrong[0].wrongCount, 2);

  const afterGraduated = recordAttemptInVault(q, rightResult, '2026-12-23T10:02:00Z');
  assert.equal(afterGraduated.length, 0);
  assert.deepEqual(loadMistakeVault(), []);

  recordAttemptInVault(q, wrongResult, '2026-12-23T10:03:00Z');
  assert.equal(removeFromMistakeVault(q.id).length, 0);

  recordAttemptInVault(q, wrongResult, '2026-12-23T10:04:00Z');
  assert.equal(clearMistakeVault().length, 0);
});

test('seed study data links topics, chunks, and questions consistently', () => {
  assert.equal(SEED_TOPICS.length, 3);
  assert.equal(SEED_CHUNKS.length, 3);
  assert.equal(SEED_QUESTIONS.length, 3);

  const topicNames = new Set(SEED_TOPICS.map((t) => t.name));
  for (let i = 0; i < SEED_QUESTIONS.length; i += 1) {
    const q = SEED_QUESTIONS[i];
    assert.ok(topicNames.has(q.topic), `Unknown topic: ${q.topic}`);
    if (i > 0) {
      assert.notEqual(q.topic, SEED_QUESTIONS[i - 1].topic);
    }
    const matchingChunk = SEED_CHUNKS.find(
      (c) => c.fileName === q.citation.fileName && c.pageOrSlide === q.citation.pageOrSlide,
    );
    assert.ok(matchingChunk, `No chunk found for ${q.id}`);
  }

  assert.equal(SEED_SAMPLE_DOCUMENT.quiz.questions.length, 3);
});
