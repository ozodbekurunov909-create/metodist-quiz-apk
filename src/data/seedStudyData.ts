import type { DocumentChunk } from '../features/ingestion/chunks';
import type { QuestionItem } from '../features/quiz-engine/types';
import type { QuizQuestion, SampleDocument } from '../types/quiz';

export interface TopicMeta {
  id: string;
  name: string;
  subject: string;
  targetMastery: number; // 0..100
}

export const SEED_TOPICS: TopicMeta[] = [
  {
    id: 'topic_vieta',
    name: 'Kvadrat tenglamalar va Vieta',
    subject: 'Matematika',
    targetMastery: 85,
  },
  {
    id: 'topic_limit',
    name: 'Funksiya limiti va uzluksizlik',
    subject: 'Matematika',
    targetMastery: 80,
  },
  {
    id: 'topic_sorting',
    name: 'Murakkablik va saralash',
    subject: 'Algoritmlar',
    targetMastery: 85,
  },
];

export const SEED_CHUNKS: DocumentChunk[] = [
  {
    id: 'matematika_1_kurs.pdf_p12_c1',
    fileName: 'matematika_1_kurs.pdf',
    pageOrSlide: 12,
    text: 'Keltirilgan kvadrat tenglama x² + px + q = 0 ko‘rinishida berilganda Vieta teoremasiga ko‘ra uning haqiqiy ildizlari yig‘indisi x₁ + x₂ = -p ga, ko‘paytmasi esa x₁ · x₂ = q ga teng bo‘ladi. Umumiy ax² + bx + c = 0 (a ≠ 0) tenglama uchun diskriminant D = b² - 4ac hisoblanadi: D > 0 bo‘lganda ikkita turli haqiqiy ildiz, D = 0 bo‘lganda bitta karrali ildiz, D < 0 bo‘lganda esa haqiqiy ildizlar mavjud bo‘lmaydi.',
  },
  {
    id: 'matematika_1_kurs.pdf_p27_c1',
    fileName: 'matematika_1_kurs.pdf',
    pageOrSlide: 27,
    text: 'Funksiya f(x) ning x₀ nuqtada uzluksiz bo‘lishi uchun uchta shart bir vaqtda bajarilishi lozim: birinchidan, funksiya x₀ nuqtada aniqlangan bo‘lishi kerak; ikkinchidan, x → x₀ da chekli limit mavjud bo‘lishi (chap va o‘ng limitlar teng bo‘lishi) zarur; uchinchidan, ushbu limit qiymati funksiyaning nuqtadagi qiymatiga teng bo‘lishi shart: lim(x→x₀) f(x) = f(x₀). Agar shu shartlardan kamida bittasi buzilsa, x₀ uzilish nuqtasi deb ataladi.',
  },
  {
    id: 'algoritmlar_maruza.pptx_p8_c1',
    fileName: 'algoritmlar_maruza.pptx',
    pageOrSlide: 8,
    text: 'Taqqoslashga asoslangan saralash algoritmlarining samaradorligi Big-O notatsiyasi bilan baholanadi. Merge Sort (birlashtirish bilan saralash) barcha — eng yaxshi, o‘rtacha va eng yomon holatlarda ham O(n log n) vaqt murakkabligini kafolatlaydi, ammo qo‘shimcha O(n) xotira talab qiladi. Quick Sort o‘rtacha holatda O(n log n) ishlaydi, biroq tayanch element (pivot) noto‘g‘ri tanlanganda eng yomon holatda O(n²) gacha sekinlashishi mumkin.',
  },
];

export const SEED_QUESTIONS: QuestionItem[] = [
  {
    id: 'q_seed_1',
    type: 'mcq',
    topic: 'Kvadrat tenglamalar va Vieta',
    difficulty: 'easy',
    question:
      'Keltirilgan x² + px + q = 0 kvadrat tenglama uchun Vieta teoremasiga ko‘ra x₁ + x₂ va x₁ · x₂ nimaga teng?',
    options: [
      { id: 'A', text: 'x₁ + x₂ = p va x₁ · x₂ = -q' },
      { id: 'B', text: 'x₁ + x₂ = -p va x₁ · x₂ = q' },
      { id: 'C', text: 'x₁ + x₂ = -q va x₁ · x₂ = p' },
      { id: 'D', text: 'x₁ + x₂ = b² - 4ac va x₁ · x₂ = q' },
    ],
    correctOptionId: 'B',
    explanation:
      'Manbaga ko‘ra, x² + px + q = 0 tenglamada ildizlar yig‘indisi -p ga, ko‘paytmasi esa q ga teng. b² - 4ac — bu umumiy tenglamaning diskriminant formulasi.',
    citation: {
      fileName: 'matematika_1_kurs.pdf',
      pageOrSlide: 12,
      excerpt:
        'Keltirilgan kvadrat tenglama x² + px + q = 0 ko‘rinishida berilganda Vieta teoremasiga ko‘ra uning haqiqiy ildizlari yig‘indisi x₁ + x₂ = -p ga, ko‘paytmasi esa x₁ · x₂ = q ga teng bo‘ladi.',
    },
  },
  {
    id: 'q_seed_2',
    type: 'open_qa',
    topic: 'Funksiya limiti va uzluksizlik',
    difficulty: 'medium',
    question:
      'f(x) funksiyaning x₀ nuqtada uzluksiz bo‘lishi uchun qaysi uchta shart bir vaqtda bajarilishi kerak?',
    keyPoints: [
      'Funksiya x₀ nuqtada aniqlangan bo‘lishi kerak.',
      'x → x₀ da chekli limit mavjud bo‘lishi (chap va o‘ng limitlar teng) zarur.',
      'Limit qiymati funksiyaning nuqtadagi qiymatiga teng bo‘lishi shart: lim(x→x₀) f(x) = f(x₀).',
    ],
    citation: {
      fileName: 'matematika_1_kurs.pdf',
      pageOrSlide: 27,
      excerpt:
        'Funksiya f(x) ning x₀ nuqtada uzluksiz bo‘lishi uchun uchta shart bir vaqtda bajarilishi lozim: ... lim(x→x₀) f(x) = f(x₀).',
    },
  },
  {
    id: 'q_seed_3',
    type: 'mcq',
    topic: 'Murakkablik va saralash',
    difficulty: 'hard',
    question:
      'Eng yomon holatda ham O(n log n) vaqt murakkabligini kafolatlaydigan, lekin qo‘shimcha O(n) xotira talab qiladigan saralash algoritmi qaysi?',
    options: [
      { id: 'A', text: 'Quick Sort' },
      { id: 'B', text: 'Merge Sort' },
      { id: 'C', text: 'O(n²) tayanch saralash' },
      { id: 'D', text: 'Faqat joyida (O(1) xotirali) saralash' },
    ],
    correctOptionId: 'B',
    explanation:
      'Merge Sort barcha holatlarda O(n log n) vaqt murakkabligini kafolatlaydi va qo‘shimcha O(n) xotira talab qiladi. Quick Sort esa pivot noto‘g‘ri tanlanganda eng yomon holatda O(n²) gacha sekinlashadi.',
    citation: {
      fileName: 'algoritmlar_maruza.pptx',
      pageOrSlide: 8,
      excerpt:
        'Merge Sort (birlashtirish bilan saralash) barcha — eng yaxshi, o‘rtacha va eng yomon holatlarda ham O(n log n) vaqt murakkabligini kafolatlaydi, ammo qo‘shimcha O(n) xotira talab qiladi.',
    },
  },
];

export function seedQuestionsToQuizPayload(
  items: readonly QuestionItem[] = SEED_QUESTIONS,
): QuizQuestion[] {
  return items.map((item) => {
    if (item.type === 'open_qa') {
      return {
        id: item.id,
        type: 'open_qa',
        topic: item.topic,
        difficulty: item.difficulty,
        question: item.question,
        key_points: item.keyPoints ?? [],
        source_chunk: item.citation.excerpt,
        page_or_slide: item.citation.pageOrSlide,
      };
    }

    const opts = (item.options ?? []).slice(0, 4).map((o) => ({
      id: (o.id as 'A' | 'B' | 'C' | 'D') || 'A',
      text: o.text,
    }));

    return {
      id: item.id,
      type: 'mcq',
      topic: item.topic,
      difficulty: item.difficulty,
      question: item.question,
      options: opts as [
        { id: 'A' | 'B' | 'C' | 'D'; text: string },
        { id: 'A' | 'B' | 'C' | 'D'; text: string },
        { id: 'A' | 'B' | 'C' | 'D'; text: string },
        { id: 'A' | 'B' | 'C' | 'D'; text: string },
      ],
      correct_option_id: (item.correctOptionId as 'A' | 'B' | 'C' | 'D') || 'B',
      explanation: item.explanation ?? '',
      source_chunk: item.citation.excerpt,
      page_or_slide: item.citation.pageOrSlide,
    };
  });
}

export const SEED_SAMPLE_DOCUMENT: SampleDocument = {
  id: 'seed-math-algo',
  title: {
    uz: 'Matematika va Algoritmlar (Seed)',
    tg: 'Математика ва Алгоритмҳо (Seed)',
    ru: 'Математика и Алгоритмы (Seed)',
    en: 'Math & Algorithms (Seed)',
  },
  subtitle: {
    uz: '3 mavzu · 3 parcha (PDF + PPTX)',
    tg: '3 мавзӯъ · 3 қисм (PDF + PPTX)',
    ru: '3 темы · 3 фрагмента (PDF + PPTX)',
    en: '3 topics · 3 chunks (PDF + PPTX)',
  },
  sourceLabel: 'matematika_va_algoritmlar',
  sourceText: SEED_CHUNKS.map((chunk) => {
    const label = chunk.fileName.endsWith('.pptx') ? 'Slayd' : 'Sahifa';
    return `[${label} ${chunk.pageOrSlide ?? 1}]\n${chunk.text}`;
  }).join('\n\n'),
  quiz: {
    questions: seedQuestionsToQuizPayload(SEED_QUESTIONS),
  },
};
