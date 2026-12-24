import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  FileUp,
  Languages,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react';
import type { AppLocale } from '../data/knowledgeWallpapers';
import type {
  DifficultyLevel,
  McqQuestion,
  OpenQaQuestion,
  OptionId,
  QuestionType,
  QuizQuestion,
} from '../types/quiz';

interface CreateHubViewProps {
  locale: AppLocale;
  totalQuestions: number;
  mistakeCount: number;
  onUploadFile: (file: File) => void;
  onStartFreshDocument: () => void;
  onOpenTranslator: () => void;
  onStartComboSprint: () => void;
  onStartMistakeRetry: () => void;
  onAddManualQuestion: (question: QuizQuestion) => void;
  onOpenEditor: () => void;
  onOpenArena: () => void;
}

interface HubCopy {
  title: string;
  subtitle: string;
  quickHeading: string;
  uploadTitle: string;
  uploadDesc: string;
  newDocTitle: string;
  newDocDesc: string;
  translateTitle: string;
  translateDesc: string;
  sprintTitle: string;
  sprintDesc: string;
  mistakesTitle: string;
  mistakesDescEmpty: string;
  manualHeading: string;
  manualHint: string;
  typeMcq: string;
  typeOpen: string;
  topicLabel: string;
  topicPlaceholder: string;
  difficultyLabel: string;
  easy: string;
  medium: string;
  hard: string;
  questionLabel: string;
  questionPlaceholder: string;
  optionPlaceholder: string;
  correctOptionLabel: string;
  explanationLabel: string;
  explanationPlaceholder: string;
  keyPointsLabel: string;
  keyPointsPlaceholder: string;
  sourceLabel: string;
  sourcePlaceholder: string;
  pageLabel: string;
  submitLabel: string;
  validationQuestion: string;
  validationTopic: string;
  validationSource: string;
  validationOptions: string;
  validationKeyPoints: string;
  successPrefix: string;
  openEditor: string;
  openArena: string;
}

const HUB_COPY: Record<AppLocale, HubCopy> = {
  tg: {
    title: 'Илова кардан (+)',
    subtitle:
      'Ҳуҷҷати нав бор кунед, матн ворид намоед ё бевосита саволи худро бо истиноди манбаъ ба маҷмӯъ илова кунед.',
    quickHeading: 'Амалҳои фаврӣ',
    uploadTitle: 'Боркунии файл / OCR',
    uploadDesc: 'PDF, DOCX, PPTX, TXT ё тасвири (PNG/JPG) нав',
    newDocTitle: 'Матни нав',
    newDocDesc: 'Муҳаррирро барои маводи нав тоза кунед',
    translateTitle: 'Тарҷумаи фаврӣ',
    translateDesc: 'Тоҷикӣ, O‘zbekcha, Русский, English, Кыргызча',
    sprintTitle: 'Combo спринт (3 дақиқа)',
    sprintDesc: 'Санҷиши суръатнок аз саволҳои омехта',
    mistakesTitle: 'Ислоҳи хатоҳо',
    mistakesDescEmpty: 'Ҳоло хатоҳои сабтшуда нест',
    manualHeading: 'Иловаи дастӣ ба саволҳо',
    manualHint: 'Ҳар як савол бояд иқтибоси дақиқи манбаъ дошта бошад.',
    typeMcq: 'Тест (MCQ)',
    typeOpen: 'Мазмунӣ (Open Q&A)',
    topicLabel: 'Мавзӯъ',
    topicPlaceholder: 'Масалан: Гликолиз',
    difficultyLabel: 'Сатҳи душворӣ',
    easy: 'Осон',
    medium: 'Миёна',
    hard: 'Душвор',
    questionLabel: 'Матни савол',
    questionPlaceholder: 'Саволи дақиқ ва фаҳморо ворид кунед...',
    optionPlaceholder: 'Вариант',
    correctOptionLabel: 'Ҷавоби дуруст',
    explanationLabel: 'Тавзеҳи ҷавоб',
    explanationPlaceholder: 'Чаро ин вариант дуруст аст...',
    keyPointsLabel: 'Нуқтаҳои асосӣ (ҳар сатр — як нуқта)',
    keyPointsPlaceholder: 'Аввалин нуқтаи асосӣ\nДуввумин нуқтаи асосӣ',
    sourceLabel: 'Иқтибоси манбаъ (ҳатмӣ)',
    sourcePlaceholder: 'Аз қонун ё матни манбаъ порчаи тасдиқкунандаро гузоред...',
    pageLabel: 'Саҳифа / Слайд',
    submitLabel: 'Ба маҷмӯъ илова кардан',
    validationQuestion: 'Матни саволро ворид кунед.',
    validationTopic: 'Мавзӯи саволро ворид кунед.',
    validationSource: 'Иқтибоси манбаъ ҳатмӣ аст.',
    validationOptions: 'Ҳамаи 4 вариант (A, B, C, D) бояд пур бошанд.',
    validationKeyPoints: 'Ҳадди аққал 2 нуқтаи асосиро ворид кунед.',
    successPrefix: 'Савол ба маҷмӯъ илова шуд',
    openEditor: 'Дидан дар муҳаррир',
    openArena: 'Кушодан дар Arena',
  },
  uz: {
    title: 'Qo‘shish (+)',
    subtitle:
      'Yangi hujjat yuklang, matn kiriting yoki aniq manba iqtibosi bilan savolni bevosita to‘plamga qo‘shing.',
    quickHeading: 'Tezkor amallar',
    uploadTitle: 'Fayl / OCR yuklash',
    uploadDesc: 'Yangi PDF, DOCX, PPTX, TXT yoki PNG/JPG',
    newDocTitle: 'Yangi matn',
    newDocDesc: 'Muharrirni yangi material uchun ochish',
    translateTitle: 'Tezkor tarjima',
    translateDesc: 'Тоҷикӣ, O‘zbekcha, Русский, English, Кыргызча',
    sprintTitle: 'Combo sprint (3 daqiqa)',
    sprintDesc: 'Aralash savollardan tezkor mashq',
    mistakesTitle: 'Xatolarni ishlash',
    mistakesDescEmpty: 'Hozircha saqlangan xato yo‘q',
    manualHeading: 'Qo‘lda savol qo‘shish',
    manualHint: 'Har bir savolda aniq manba iqtibosi ko‘rsatilishi shart.',
    typeMcq: 'Test (MCQ)',
    typeOpen: 'Mazmuniy (Open Q&A)',
    topicLabel: 'Mavzu',
    topicPlaceholder: 'Masalan: Glikoliz',
    difficultyLabel: 'Qiyinlik darajasi',
    easy: 'Oson',
    medium: 'O‘rta',
    hard: 'Qiyin',
    questionLabel: 'Savol matni',
    questionPlaceholder: 'Aniq va tushunarli savol kiriting...',
    optionPlaceholder: 'Variant',
    correctOptionLabel: 'To‘g‘ri javob',
    explanationLabel: 'Izoh',
    explanationPlaceholder: 'Nima uchun bu variant to‘g‘ri...',
    keyPointsLabel: 'Asosiy nuqtalar (har satr — bitta nuqta)',
    keyPointsPlaceholder: 'Birinchi asosiy nuqta\nIkkinchi asosiy nuqta',
    sourceLabel: 'Manba iqtibosi (majburiy)',
    sourcePlaceholder: 'Qonun yoki hujjatdan tasdiqlovchi parchani kiriting...',
    pageLabel: 'Sahifa / Slayd',
    submitLabel: 'To‘plamga qo‘shish',
    validationQuestion: 'Savol matnini kiriting.',
    validationTopic: 'Mavzu nomini kiriting.',
    validationSource: 'Manba iqtibosi majburiy.',
    validationOptions: 'Barcha 4 variant (A, B, C, D) to‘ldirilishi shart.',
    validationKeyPoints: 'Kamida 2 ta asosiy nuqta kiriting.',
    successPrefix: 'Savol to‘plamga qo‘shildi',
    openEditor: 'Muharrirda ko‘rish',
    openArena: 'Arenada ochish',
  },
  ru: {
    title: 'Добавить (+)',
    subtitle:
      'Загрузите новый документ, начните с чистого текста или добавьте вопрос с точной цитатой источника.',
    quickHeading: 'Быстрые действия',
    uploadTitle: 'Загрузка файла / OCR',
    uploadDesc: 'Новый PDF, DOCX, PPTX, TXT или PNG/JPG',
    newDocTitle: 'Новый текст',
    newDocDesc: 'Очистить редактор для нового материала',
    translateTitle: 'Быстрый перевод',
    translateDesc: 'Тоҷикӣ, O‘zbekcha, Русский, English, Кыргызча',
    sprintTitle: 'Combo спринт (3 минуты)',
    sprintDesc: 'Быстрая тренировка по смешанным вопросам',
    mistakesTitle: 'Работа над ошибками',
    mistakesDescEmpty: 'Сохранённых ошибок пока нет',
    manualHeading: 'Добавить вопрос вручную',
    manualHint: 'Каждый вопрос должен содержать точную цитату источника.',
    typeMcq: 'Тест (MCQ)',
    typeOpen: 'Развёрнутый (Open Q&A)',
    topicLabel: 'Тема',
    topicPlaceholder: 'Например: Гликолиз',
    difficultyLabel: 'Сложность',
    easy: 'Лёгкий',
    medium: 'Средний',
    hard: 'Сложный',
    questionLabel: 'Текст вопроса',
    questionPlaceholder: 'Введите точный и понятный вопрос...',
    optionPlaceholder: 'Вариант',
    correctOptionLabel: 'Правильный ответ',
    explanationLabel: 'Пояснение',
    explanationPlaceholder: 'Почему этот вариант верен...',
    keyPointsLabel: 'Ключевые тезисы (по одному в строке)',
    keyPointsPlaceholder: 'Первый ключевой тезис\nВторой ключевой тезис',
    sourceLabel: 'Цитата источника (обязательно)',
    sourcePlaceholder: 'Вставьте подтверждающий фрагмент документа...',
    pageLabel: 'Страница / Слайд',
    submitLabel: 'Добавить в набор',
    validationQuestion: 'Введите текст вопроса.',
    validationTopic: 'Укажите тему вопроса.',
    validationSource: 'Цитата источника обязательна.',
    validationOptions: 'Заполните все 4 варианта (A, B, C, D).',
    validationKeyPoints: 'Введите минимум 2 ключевых тезиса.',
    successPrefix: 'Вопрос добавлен в набор',
    openEditor: 'Открыть редактор',
    openArena: 'Открыть Arena',
  },
  en: {
    title: 'Add (+)',
    subtitle:
      'Upload a new document, start with clean text, or manually add a source-cited question to your active set.',
    quickHeading: 'Quick actions',
    uploadTitle: 'Upload file / OCR',
    uploadDesc: 'New PDF, DOCX, PPTX, TXT or PNG/JPG',
    newDocTitle: 'New text',
    newDocDesc: 'Clear the editor for fresh study notes',
    translateTitle: 'Quick translate',
    translateDesc: 'Тоҷикӣ, O‘zbekcha, Русский, English, Кыргызча',
    sprintTitle: 'Combo sprint (3 min)',
    sprintDesc: 'Timed mixed-question practice run',
    mistakesTitle: 'Review mistakes',
    mistakesDescEmpty: 'No saved mistakes yet',
    manualHeading: 'Add question manually',
    manualHint: 'Every question requires an explicit source citation.',
    typeMcq: 'Multiple choice (MCQ)',
    typeOpen: 'Open Q&A',
    topicLabel: 'Topic',
    topicPlaceholder: 'e.g., Glycolysis',
    difficultyLabel: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    questionLabel: 'Question prompt',
    questionPlaceholder: 'Enter a clear, source-grounded question...',
    optionPlaceholder: 'Option',
    correctOptionLabel: 'Correct option',
    explanationLabel: 'Explanation',
    explanationPlaceholder: 'Explain why this option is correct...',
    keyPointsLabel: 'Key points (one per line)',
    keyPointsPlaceholder: 'First key point\nSecond key point',
    sourceLabel: 'Source citation (required)',
    sourcePlaceholder: 'Paste the supporting excerpt from the source document...',
    pageLabel: 'Page / Slide',
    submitLabel: 'Add to quiz set',
    validationQuestion: 'Please enter the question prompt.',
    validationTopic: 'Please enter a topic.',
    validationSource: 'Source citation is required.',
    validationOptions: 'All 4 options (A, B, C, D) must be filled in.',
    validationKeyPoints: 'Enter at least 2 key points.',
    successPrefix: 'Question added to set',
    openEditor: 'View in editor',
    openArena: 'Open in Arena',
  },
  ky: {
    title: 'Кошуу (+)',
    subtitle:
      'Жаңы документ жүктөңүз, текст киргизиңиз же булак цитатасы менен суроону түз эле топтомго кошуңуз.',
    quickHeading: 'Ыкчам аракеттер',
    uploadTitle: 'Файл / OCR жүктөө',
    uploadDesc: 'Жаңы PDF, DOCX, PPTX, TXT же PNG/JPG',
    newDocTitle: 'Жаңы текст',
    newDocDesc: 'Редакторду жаңы материал үчүн ачуу',
    translateTitle: 'Ыкчам котормо',
    translateDesc: 'Тоҷикӣ, O‘zbekcha, Русский, English, Кыргызча',
    sprintTitle: 'Combo спринт (3 мүнөт)',
    sprintDesc: 'Аралаш суроолордон ыкчам машыгуу',
    mistakesTitle: 'Каталарды иштөө',
    mistakesDescEmpty: 'Азырынча сакталган ката жок',
    manualHeading: 'Суроону кол менен кошуу',
    manualHint: 'Ар бир суроодо булактын так цитатасы болушу керек.',
    typeMcq: 'Тест (MCQ)',
    typeOpen: 'Мазмундук (Open Q&A)',
    topicLabel: 'Тема',
    topicPlaceholder: 'Мисалы: Гликолиз',
    difficultyLabel: 'Кыйынчылык деңгээли',
    easy: 'Оңой',
    medium: 'Орто',
    hard: 'Кыйын',
    questionLabel: 'Суроо тексти',
    questionPlaceholder: 'Так жана түшүнүктүү суроо киргизиңиз...',
    optionPlaceholder: 'Вариант',
    correctOptionLabel: 'Туура жооп',
    explanationLabel: 'Түшүндүрмө',
    explanationPlaceholder: 'Бул вариант эмне үчүн туура...',
    keyPointsLabel: 'Негизги пункттар (ар сапка бирден)',
    keyPointsPlaceholder: 'Биринчи негизги пункт\nЭкинчи негизги пункт',
    sourceLabel: 'Булак цитатасы (милдеттүү)',
    sourcePlaceholder: 'Документтен ырастоочу үзүндүнү киргизиңиз...',
    pageLabel: 'Бет / Слайд',
    submitLabel: 'Топтомго кошуу',
    validationQuestion: 'Суроо текстин киргизиңиз.',
    validationTopic: 'Теманы көрсөтүңүз.',
    validationSource: 'Булак цитатасы милдеттүү.',
    validationOptions: 'Бардык 4 вариант (A, B, C, D) толтурулушу керек.',
    validationKeyPoints: 'Кеминде 2 негизги пункт киргизиңиз.',
    successPrefix: 'Суроо топтомго кошулду',
    openEditor: 'Редактордо көрүү',
    openArena: 'Arena ичинде ачуу',
  },
};

export function CreateHubView({
  locale,
  totalQuestions,
  mistakeCount,
  onUploadFile,
  onStartFreshDocument,
  onOpenTranslator,
  onStartComboSprint,
  onStartMistakeRetry,
  onAddManualQuestion,
  onOpenEditor,
  onOpenArena,
}: CreateHubViewProps) {
  const copy = HUB_COPY[locale];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [qType, setQType] = useState<QuestionType>('mcq');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<Record<OptionId, string>>({
    A: '',
    B: '',
    C: '',
    D: '',
  });
  const [correctOptionId, setCorrectOptionId] = useState<OptionId>('A');
  const [explanation, setExplanation] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [sourceChunk, setSourceChunk] = useState('');
  const [pageOrSlide, setPageOrSlide] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    const cleanTopic = topic.trim();
    const cleanQuestion = question.trim();
    const cleanSource = sourceChunk.trim();

    if (!cleanTopic) {
      setFormError(copy.validationTopic);
      return;
    }
    if (!cleanQuestion) {
      setFormError(copy.validationQuestion);
      return;
    }
    if (!cleanSource) {
      setFormError(copy.validationSource);
      return;
    }

    const parsedPage =
      pageOrSlide.trim() && Number.isFinite(Number(pageOrSlide))
        ? Math.max(1, Math.trunc(Number(pageOrSlide)))
        : null;

    const id = `q_${Date.now().toString(36)}`;

    if (qType === 'mcq') {
      const optIds: OptionId[] = ['A', 'B', 'C', 'D'];
      if (optIds.some((oid) => !options[oid].trim())) {
        setFormError(copy.validationOptions);
        return;
      }
      const nextMcq: McqQuestion = {
        id,
        type: 'mcq',
        topic: cleanTopic,
        difficulty,
        question: cleanQuestion,
        options: [
          { id: 'A', text: options.A.trim() },
          { id: 'B', text: options.B.trim() },
          { id: 'C', text: options.C.trim() },
          { id: 'D', text: options.D.trim() },
        ],
        correct_option_id: correctOptionId,
        explanation: explanation.trim() || cleanSource,
        source_chunk: cleanSource,
        page_or_slide: parsedPage,
      };
      onAddManualQuestion(nextMcq);
    } else {
      const points = keyPointsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      if (points.length < 2) {
        setFormError(copy.validationKeyPoints);
        return;
      }
      const nextOpen: OpenQaQuestion = {
        id,
        type: 'open_qa',
        topic: cleanTopic,
        difficulty,
        question: cleanQuestion,
        key_points: points.slice(0, 6),
        source_chunk: cleanSource,
        page_or_slide: parsedPage,
      };
      onAddManualQuestion(nextOpen);
    }

    setSuccessMsg(`${copy.successPrefix} (${totalQuestions + 1}).`);
    setQuestion('');
    setOptions({ A: '', B: '', C: '', D: '' });
    setExplanation('');
    setKeyPointsText('');
    setSourceChunk('');
    setPageOrSlide('');
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-2 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800 border border-blue-200/80">
            <Plus className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900">
            {copy.title}
          </h1>
        </div>
        <p className="max-w-2xl text-[15px] text-gray-600">{copy.subtitle}</p>
      </section>

      {/* Quick Actions Grid */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-900">
          {copy.quickHeading}
        </h2>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.pptx,.txt,.md,image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onUploadFile(file);
              e.target.value = '';
            }
          }}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-start gap-2.5 rounded-xl border border-gray-200 card-surface p-5 text-left transition-colors hover:border-blue-800/50 hover:bg-blue-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
          >
            <FileUp className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">
                {copy.uploadTitle}
              </p>
              <p className="text-xs text-gray-600">{copy.uploadDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onStartFreshDocument}
            className="flex flex-col items-start gap-2.5 rounded-xl border border-gray-200 card-surface p-5 text-left transition-colors hover:border-blue-800/50 hover:bg-blue-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
          >
            <FilePlus2 className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">
                {copy.newDocTitle}
              </p>
              <p className="text-xs text-gray-600">{copy.newDocDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenTranslator}
            className="flex flex-col items-start gap-2.5 rounded-xl border border-gray-200 card-surface p-5 text-left transition-colors hover:border-blue-800/50 hover:bg-blue-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
          >
            <Languages className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">
                {copy.translateTitle}
              </p>
              <p className="text-xs text-gray-600">{copy.translateDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onStartComboSprint}
            className="flex flex-col items-start gap-2.5 rounded-xl border border-gray-200 card-surface p-5 text-left transition-colors hover:border-blue-800/50 hover:bg-blue-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
          >
            <Timer className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">
                {copy.sprintTitle}
              </p>
              <p className="text-xs text-gray-600">{copy.sprintDesc}</p>
            </div>
          </button>

          <button
            type="button"
            disabled={mistakeCount === 0}
            onClick={onStartMistakeRetry}
            className="flex flex-col items-start gap-2.5 rounded-xl border border-gray-200 card-surface p-5 text-left transition-colors hover:border-blue-800/50 hover:bg-blue-50/30 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
          >
            <RotateCcw className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">
                {copy.mistakesTitle}{' '}
                <span className="font-mono text-xs text-gray-500 tabular-nums">
                  ({mistakeCount})
                </span>
              </p>
              <p className="text-xs text-gray-600">
                {mistakeCount === 0
                  ? copy.mistakesDescEmpty
                  : `${mistakeCount} / ${totalQuestions}`}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Manual Question Builder */}
      <section className="space-y-4 border-t border-gray-200 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-gray-900">
            {copy.manualHeading}
          </h2>
          <span className="text-xs text-gray-500">{copy.manualHint}</span>
        </div>

        <form
          onSubmit={handleManualSubmit}
          className="space-y-5 rounded-xl border border-gray-200 card-surface p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQType('mcq')}
              className={`h-9 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                qType === 'mcq'
                  ? 'border-blue-800 bg-blue-50 text-blue-800'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {copy.typeMcq}
            </button>
            <button
              type="button"
              onClick={() => setQType('open_qa')}
              className={`h-9 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                qType === 'open_qa'
                  ? 'border-blue-800 bg-blue-50 text-blue-800'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {copy.typeOpen}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="manual-topic"
                className="block text-xs font-medium text-gray-700"
              >
                {copy.topicLabel}
              </label>
              <input
                id="manual-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={copy.topicPlaceholder}
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="manual-difficulty"
                className="block text-xs font-medium text-gray-700"
              >
                {copy.difficultyLabel}
              </label>
              <select
                id="manual-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel)
                }
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              >
                <option value="easy">{copy.easy}</option>
                <option value="medium">{copy.medium}</option>
                <option value="hard">{copy.hard}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="manual-question"
              className="block text-xs font-medium text-gray-700"
            >
              {copy.questionLabel}
            </label>
            <textarea
              id="manual-question"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={copy.questionPlaceholder}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
            />
          </div>

          {qType === 'mcq' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(['A', 'B', 'C', 'D'] as OptionId[]).map((oid) => (
                  <div key={oid} className="space-y-1">
                    <label
                      htmlFor={`manual-opt-${oid}`}
                      className="block text-xs font-medium text-gray-600"
                    >
                      {copy.optionPlaceholder} {oid}
                    </label>
                    <input
                      id={`manual-opt-${oid}`}
                      type="text"
                      value={options[oid]}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          [oid]: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-correct"
                    className="block text-xs font-medium text-gray-700"
                  >
                    {copy.correctOptionLabel}
                  </label>
                  <select
                    id="manual-correct"
                    value={correctOptionId}
                    onChange={(e) =>
                      setCorrectOptionId(e.target.value as OptionId)
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="manual-explanation"
                    className="block text-xs font-medium text-gray-700"
                  >
                    {copy.explanationLabel}
                  </label>
                  <input
                    id="manual-explanation"
                    type="text"
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder={copy.explanationPlaceholder}
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="manual-keypoints"
                className="block text-xs font-medium text-gray-700"
              >
                {copy.keyPointsLabel}
              </label>
              <textarea
                id="manual-keypoints"
                rows={4}
                value={keyPointsText}
                onChange={(e) => setKeyPointsText(e.target.value)}
                placeholder={copy.keyPointsPlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="space-y-1.5 sm:col-span-3">
              <label
                htmlFor="manual-source"
                className="block text-xs font-medium text-gray-700"
              >
                {copy.sourceLabel}
              </label>
              <textarea
                id="manual-source"
                rows={2}
                value={sourceChunk}
                onChange={(e) => setSourceChunk(e.target.value)}
                placeholder={copy.sourcePlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="manual-page"
                className="block text-xs font-medium text-gray-700"
              >
                {copy.pageLabel}
              </label>
              <input
                id="manual-page"
                type="number"
                min={1}
                value={pageOrSlide}
                onChange={(e) => setPageOrSlide(e.target.value)}
                placeholder="1"
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 tabular-nums focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>
          </div>

          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          ) : null}

          {successMsg ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{successMsg}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenEditor}
                  className="font-medium text-blue-800 hover:underline"
                >
                  {copy.openEditor}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenArena}
                  className="font-medium text-blue-800 hover:underline"
                >
                  {copy.openArena}
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{copy.submitLabel}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
