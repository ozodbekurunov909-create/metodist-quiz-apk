import assert from 'node:assert/strict';
import test from 'node:test';
import { buildImportBatch, detectImportKind } from './importBatch.ts';
import { t } from '../i18n/translations.ts';
import { buildTranslatePrompt } from '../translate/translatePrompt.ts';

function fakeFile(name: string, type: string): File {
  return new File(['hello'], name, { type });
}

test('detectImportKind accurately classifies supported file types and rejects unknown ones', () => {
  assert.equal(detectImportKind(fakeFile('dars.pdf', 'application/pdf')), 'pdf');
  assert.equal(detectImportKind(fakeFile('maruza.DOCX', '')), 'docx');
  assert.equal(detectImportKind(fakeFile('slayd.pptx', '')), 'pptx');
  assert.equal(detectImportKind(fakeFile('rasm.webp', 'image/webp')), 'image');
  assert.equal(detectImportKind(fakeFile('konspekt.txt', 'text/plain')), 'text');
  assert.equal(detectImportKind(fakeFile('eslatma.md', '')), 'text');
  assert.equal(detectImportKind(fakeFile('arxiv.zip', 'application/zip')), null);
});

test('buildImportBatch splits extracted pages into DocumentChunks and warns on empty pages', async () => {
  const file = fakeFile('algebra.pdf', 'application/pdf');
  const result = await buildImportBatch(file, [
    { pageOrSlide: 1, text: 'Kvadrat tenglama diskriminanti: D = b^2 - 4ac.' },
    { pageOrSlide: 2, text: '   ' },
    { pageOrSlide: 3, text: 'Ildizlar yig‘indisi -b/a ga teng.' },
  ]);

  assert.ok(result);
  assert.equal(result.fileName, 'algebra.pdf');
  assert.equal(result.kind, 'pdf');
  assert.equal(result.chunks.length, 2);
  assert.equal(result.chunks[0].pageOrSlide, 1);
  assert.equal(result.chunks[1].pageOrSlide, 3);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /algebra\.pdf \(2\): matn topilmadi\./);

  const unsupported = await buildImportBatch(
    fakeFile('video.mp4', 'video/mp4'),
    [{ pageOrSlide: 1, text: 'test' }],
  );
  assert.equal(unsupported, null);
});

test('i18n helper t() resolves keys across all 5 locales and falls back gracefully', () => {
  assert.equal(t('tg', 'nav_translate'), 'Тарҷума');
  assert.equal(t('uz', 'nav_translate'), 'Tarjima');
  assert.equal(t('ru', 'nav_translate'), 'Перевод');
  assert.equal(t('en', 'nav_translate'), 'Translate');
  assert.equal(t('ky', 'nav_translate'), 'Котормо');
  assert.equal(t('uz', 'nonexistent_key_xyz'), 'nonexistent_key_xyz');
});

test('buildTranslatePrompt builds structured prompts for auto and explicit source locales', () => {
  const autoPrompt = buildTranslatePrompt('  E = mc^2  ', 'auto', 'tg');
  assert.match(autoPrompt, /from auto-detected language into Tajik/);
  assert.match(autoPrompt, /Preserve formulas, numbers, proper nouns/);
  assert.ok(autoPrompt.endsWith('E = mc^2'));

  const explicitPrompt = buildTranslatePrompt('Салом', 'ky', 'en');
  assert.match(explicitPrompt, /from Kyrgyz .* into English/);
  assert.ok(explicitPrompt.endsWith('Салом'));
});
