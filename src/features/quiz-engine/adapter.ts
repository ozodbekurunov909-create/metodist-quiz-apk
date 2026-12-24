import type { QuestionItem } from './types';
import type { QuizQuestion } from '../../types/quiz';

/**
 * Converts canonical QuizQuestion items (from generator/strict JSON schema)
 * into Arena QuestionItem objects with structured citations.
 */
export function toQuestionItems(
  questions: readonly QuizQuestion[],
  fileName: string,
): QuestionItem[] {
  return questions.map((q) => {
    const citation = {
      fileName: fileName || 'MATN',
      pageOrSlide: q.page_or_slide,
      excerpt: q.source_chunk,
    };

    if (q.type === 'mcq') {
      return {
        id: q.id,
        type: 'mcq',
        topic: q.topic,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options.map((o) => ({ id: o.id, text: o.text })),
        correctOptionId: q.correct_option_id,
        explanation: q.explanation,
        citation,
      };
    }

    return {
      id: q.id,
      type: 'open_qa',
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      keyPoints: [...q.key_points],
      citation,
    };
  });
}

/**
 * Supplementary grounded interactive items showcasing all extended types
 * (multi_select, true_false, matching, ordering, fill_blank) grounded strictly
 * in the default biology sample handout.
 */
export const EXTENDED_BIOLOGY_ITEMS: QuestionItem[] = [
  {
    id: 'ext_tf_1',
    type: 'true_false',
    topic: 'Glikoliz sharoiti',
    difficulty: 'easy',
    question:
      'To‘g‘ri yoki noto‘g‘ri: Glikoliz bosqichi amalga oshishi uchun hujayrada kislorod bo‘lishi shart.',
    correctBoolean: false,
    explanation:
      'Noto‘g‘ri. Matnga ko‘ra, glikoliz sitoplazmada kechadi va kislorodni talab qilmaydi.',
    citation: {
      fileName: 'biologiya_nafas_olish.pdf',
      pageOrSlide: 1,
      excerpt:
        'Glikoliz — hujayra nafas olishining birinchi bosqichi bo‘lib, sitoplazmada kechadi va kislorodni talab qilmaydi.',
    },
  },
  {
    id: 'ext_multi_1',
    type: 'multi_select',
    topic: 'Krebs sikli mahsulotlari',
    difficulty: 'medium',
    question:
      'Ikki molekula asetil-KoA Krebs siklida to‘liq oksidlanganda qaysi mahsulotlar hosil bo‘ladi? (Bir nechta variantni tanlang)',
    options: [
      { id: 'A', text: '4 ta CO2' },
      { id: 'B', text: '6 ta NADH' },
      { id: 'C', text: '2 ta FADH2' },
      { id: 'D', text: '30–32 ta ATF' },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Krebs siklida 4 ta CO2, 2 ta ATF/GTF, 6 ta NADH va 2 ta FADH2 hosil bo‘ladi. 30–32 ta ATF oksidlovchi fosforillanishda sintezlanadi.',
    citation: {
      fileName: 'biologiya_nafas_olish.pdf',
      pageOrSlide: 2,
      excerpt:
        'Bir molekula glyukozadan hosil bo‘lgan ikkita asetil-KoA to‘liq oksidlanganda 4 ta CO2 ajralib chiqadi, 2 ta ATF (yoki GTF), 6 ta NADH va 2 ta FADH2 hosil bo‘ladi.',
    },
  },
  {
    id: 'ext_match_1',
    type: 'matching',
    topic: 'Bosqich va joylashuv',
    difficulty: 'medium',
    question: 'Hujayra nafas olishi bosqichlarini ular kechadigan joy bilan moslashtiring.',
    matchingPairs: [
      { id: 'p1', left: 'Glikoliz', right: 'Sitoplazma' },
      { id: 'p2', left: 'Krebs sikli', right: 'Mitoxondriya matriksi' },
      { id: 'p3', left: 'Oksidlovchi fosforillanish', right: 'Ichki membrana kristlari' },
    ],
    explanation:
      'Glikoliz sitoplazmada, Krebs sikli mitoxondriya matriksida, oksidlovchi fosforillanish esa ichki membrana kristlarida kechadi.',
    citation: {
      fileName: 'biologiya_nafas_olish.pdf',
      pageOrSlide: 2,
      excerpt:
        'Glikoliz... sitoplazmada kechadi. Krebs sikli... mitoxondriya matriksida sodir bo‘ladi. Oksidlovchi fosforillanish mitoxondriyaning ichki membranasidagi kristlarda... kechadi.',
    },
  },
  {
    id: 'ext_order_1',
    type: 'ordering',
    topic: 'Aerob jarayon zanjiri',
    difficulty: 'hard',
    question: 'Energiya hosil bo‘lish bosqichlarini to‘g‘ri ketma-ketlikda joylashtiring.',
    correctOrder: [
      'Glyukozaning sitoplazmada piruvatga parchalanishi',
      'Piruvatning asetil-KoA ga aylanib Krebs sikliga kirishi',
      'NADH va FADH2 proton gradienti hosil qilishi',
      'ATF-sintaza orqali 30–32 ta ATF sintezlanishi',
    ],
    explanation:
      'Matn bo‘yicha bosqichlar: glikoliz → Krebs sikli → elektron transport zanjiri (gradient) → ATF-sintaza sintezi.',
    citation: {
      fileName: 'biologiya_nafas_olish.pdf',
      pageOrSlide: 3,
      excerpt:
        'NADH va FADH2 dan uzatilgan elektronlar energiyasi protonlarni (H+) membranalararo bo‘shliqqa haydashga sarflanadi... ATF-sintaza fermenti orqali... jami 30–32 ta ATF sintezlanadi.',
    },
  },
  {
    id: 'ext_fill_1',
    type: 'fill_blank',
    topic: 'Elektron transport yakuni',
    difficulty: 'easy',
    question:
      'Elektron transport zanjirida oxirgi elektron akseptori vazifasini ________ bajaradi.',
    acceptedAnswers: ['kislorod', 'o2', 'kislorod molekulasi'],
    explanation:
      'Matnga ko‘ra, kislorod oxirgi elektron akseptori bo‘lib, protonlar bilan suv (H2O) hosil qiladi.',
    citation: {
      fileName: 'biologiya_nafas_olish.pdf',
      pageOrSlide: 3,
      excerpt:
        'Kislorod elektron transport zanjirida oxirgi elektron akseptori vazifasini bajaradi va protonlar bilan qo‘shilib suv (H2O) hosil qiladi.',
    },
  },
];
