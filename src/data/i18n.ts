import type { LanguageCode } from '../types/quiz';

export interface UiStrings {
  brand: string;
  navEditor: string;
  navQuiz: string;
  navJson: string;
  navHistory: string;
  primaryGenerate: string;
  generating: string;
  editorHeading: string;
  editorLead: string;
  sourceLabel: string;
  sourcePlaceholder: string;
  uploadLabel: string;
  uploadHint: string;
  removeFile: string;
  extractingFile: string;
  samplesHeading: string;
  loadSample: string;
  settingsHeading: string;
  questionCount: string;
  mcqShare: string;
  difficultyLabel: string;
  diffMixed: string;
  diffEasy: string;
  diffMedium: string;
  diffHard: string;
  outputLangLabel: string;
  wordsUnit: string;
  markersUnit: string;
  rulesSummaryHeading: string;
  rule1: string;
  rule2: string;
  rule3: string;
  rule4: string;
  rule5: string;
  emptySourceError: string;
  previewHeading: string;
  filterAll: string;
  filterMcq: string;
  filterOpen: string;
  typeMcq: string;
  typeOpen: string;
  pageLabel: string;
  slideNullLabel: string;
  sourceQuoteLabel: string;
  groundedVerified: string;
  groundedPartial: string;
  adjacentOk: string;
  adjacentWarn: string;
  fixOrderBtn: string;
  quizHeading: string;
  quizLead: string;
  resetQuiz: string;
  statTotal: string;
  statTopics: string;
  statMcqScore: string;
  statOpenChecked: string;
  statCitations: string;
  correctLabel: string;
  incorrectLabel: string;
  explanationLabel: string;
  yourAnswerLabel: string;
  yourAnswerPlaceholder: string;
  checkWithAi: string;
  checkingAnswer: string;
  showKeyPoints: string;
  hideKeyPoints: string;
  keyPointsLabel: string;
  jsonHeading: string;
  jsonLead: string;
  copyJson: string;
  copied: string;
  downloadJson: string;
  schemaValidLabel: string;
  historyHeading: string;
  historyLead: string;
  historyEmpty: string;
  openSet: string;
  deleteSet: string;
  questionsUnit: string;
  quizSummaryHeading: string;
  footerNote: string;
  languageLabel: string;
  verdictCorrect: string;
  verdictPartial: string;
  verdictIncorrect: string;
  scoreLabel: string;
  matchedPointsLabel: string;
  missingPointsLabel: string;
  nextHintLabel: string;
  viewEvalJson: string;
  hideEvalJson: string;
  jsonModeQuestions: string;
  jsonModeEvaluations: string;
  evalJsonEmpty: string;
  statAvgScore: string;
}

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  uz: "O'zbekcha",
  tg: 'Тоҷикӣ',
  ru: 'Русский',
  en: 'English',
};

export const UI_STRINGS: Record<LanguageCode, UiStrings> = {
  uz: {
    brand: 'Metodist',
    navEditor: 'Muharrir',
    navQuiz: 'Test rejimi',
    navJson: 'JSON',
    navHistory: 'Tarix',
    primaryGenerate: 'Savollar yaratish',
    generating: 'Tuzilmoqda...',
    editorHeading: 'O‘quv materialidan savollar to‘plami',
    editorLead:
      'PDF, DOCX, PPTX, rasm (OCR) yuklang yoki matn kiriting. Tizim faqat berilgan manbadagi faktlarga tayanib aralash test va mazmuniy savollar yaratadi.',
    sourceLabel: 'Hujjat yoki OCR matni',
    sourcePlaceholder:
      'Matnni shu yerga qo‘ying. Sahifa yoki slayd raqamini belgilash uchun [Sahifa 1] yoki [Slayd 1] kabi belgidan foydalaning...',
    uploadLabel: 'Fayl yuklash',
    uploadHint: 'PDF, DOCX, PPTX, TXT, MD yoki PNG/JPG (OCR) — 15 MB gacha',
    removeFile: 'Olib tashlash',
    extractingFile: 'Fayldan matn ajratilmoqda...',
    samplesHeading: 'Namuna materiallar',
    loadSample: 'Yuklash',
    settingsHeading: 'Tuzish parametrlari',
    questionCount: 'Savollar soni',
    mcqShare: 'Test (MCQ) ulushi',
    difficultyLabel: 'Qiyinlik darajasi',
    diffMixed: 'Aralash',
    diffEasy: 'Oson',
    diffMedium: 'O‘rta',
    diffHard: 'Qiyin',
    outputLangLabel: 'Savollar tili',
    wordsUnit: 'so‘z',
    markersUnit: 'sahifa/slayd belgisi',
    rulesSummaryHeading: 'Amal qilinadigan metodik qoidalar',
    rule1: 'Faqat berilgan matndagi fakt va mantiqqa tayanish',
    rule2: 'Har bir savolda aniq manba iqtibosi va sahifa/slayd raqami',
    rule3: 'Mantiqiy 4 variantli MCQ va 3–5 nuqtali open_qa aralashmasi',
    rule4: 'Bir xil mavzudagi savollar ketma-ket kelmasligi',
    rule5: 'Tushuntirishsiz qat’iy JSON eksport formati',
    emptySourceError:
      'Iltimos, savollar yaratish uchun matn kiriting yoki PDF, DOCX, PPTX, rasm faylini yuklang.',
    previewHeading: 'Tuzilgan savollar',
    filterAll: 'Barchasi',
    filterMcq: 'Test (MCQ)',
    filterOpen: 'Mazmuniy (open_qa)',
    typeMcq: 'MCQ',
    typeOpen: 'Open Q&A',
    pageLabel: 'Sahifa/Slayd',
    slideNullLabel: 'Raqami ko‘rsatilmagan',
    sourceQuoteLabel: 'Manba parchasi',
    groundedVerified: 'Manbada tasdiqlandi',
    groundedPartial: 'Qisman mos',
    adjacentOk: 'Mavzular ketma-ketligi to‘g‘ri',
    adjacentWarn: 'Bir xil mavzu ketma-ket kelgan',
    fixOrderBtn: 'Tartibni tuzatish',
    quizHeading: 'Interaktiv test va mazmuniy tekshiruv',
    quizLead:
      'Variantlarni tanlab ko‘ring, ochiq savollarga javob yozing va har bir savolning asl manba iqtibosini tekshiring.',
    resetQuiz: 'Qayta boshlash',
    statTotal: 'Jami savol',
    statTopics: 'Mavzular',
    statMcqScore: 'MCQ natija',
    statOpenChecked: 'Ochiq savol nuqtalari',
    statCitations: 'Manbali savollar',
    correctLabel: 'To‘g‘ri javob',
    incorrectLabel: 'Noto‘g‘ri',
    explanationLabel: 'Izoh',
    yourAnswerLabel: 'Sizning javobingiz',
    yourAnswerPlaceholder: 'Javobingizni qisqa va mantiqli yozing...',
    checkWithAi: 'Nuqtalar bo‘yicha tekshirish',
    checkingAnswer: 'Tekshirilmoqda...',
    showKeyPoints: 'Asosiy nuqtalarni ko‘rish',
    hideKeyPoints: 'Asosiy nuqtalarni yashirish',
    keyPointsLabel: 'Baholash nuqtalari',
    jsonHeading: 'Qat’iy JSON natija',
    jsonLead:
      'Quyidagi JSON to‘g‘ridan-to‘g‘ri API, LMS yoki test platformalariga import qilish uchun tayyorlangan.',
    copyJson: 'Nusxalash',
    copied: 'Nusxalandi',
    downloadJson: 'JSON yuklab olish',
    schemaValidLabel: 'Sxema talablariga mos',
    historyHeading: 'Saqlangan to‘plamlar',
    historyLead:
      'Yaratilgan savol to‘plamlari shu brauzerda saqlanadi va istalgan payt qayta ochiladi.',
    historyEmpty: 'Hozircha saqlangan to‘plamlar yo‘q.',
    openSet: 'Ochish',
    deleteSet: 'O‘chirish',
    questionsUnit: 'savol',
    quizSummaryHeading: 'Sessiya holati',
    footerNote: 'Faqat manbada tasdiqlangan faktlar asosida metodik tekshiruv.',
    languageLabel: 'Til',
    verdictCorrect: 'To‘g‘ri',
    verdictPartial: 'Qisman to‘g‘ri',
    verdictIncorrect: 'Noto‘g‘ri',
    scoreLabel: 'Ball',
    matchedPointsLabel: 'To‘g‘ri yoritilgan fikrlar',
    missingPointsLabel: 'Tushib qolgan muhim jihatlar',
    nextHintLabel: 'Keyingi urinish uchun tavsiya',
    viewEvalJson: 'Baholash JSON',
    hideEvalJson: 'JSON ni yopish',
    jsonModeQuestions: 'Savollar JSON',
    jsonModeEvaluations: 'Baholash JSON',
    evalJsonEmpty:
      'Hali birorta savol baholanmadi. Test rejimida variant tanlang yoki ochiq savolga javob yozib baholang.',
    statAvgScore: 'O‘rtacha ball',
  },
  tg: {
    brand: 'Metodist',
    navEditor: 'Муҳаррир',
    navQuiz: 'Санҷиш',
    navJson: 'JSON',
    navHistory: 'Таърих',
    primaryGenerate: 'Сохтани саволҳо',
    generating: 'Дар ҳоли сохтан...',
    editorHeading: 'Маҷмӯи саволҳо аз маводи таълимӣ',
    editorLead:
      'PDF, DOCX, PPTX, тасвир (OCR) бор кунед ё матн ворид намоед. Саволҳо танҳо дар асоси далелҳои манбаъ сохта мешаванд.',
    sourceLabel: 'Матни ҳуҷҷат ё OCR',
    sourcePlaceholder:
      'Матнро инҷо гузоред. Барои рақами саҳифа ё слайд аз [Саҳифа 1] ё [Слайд 1] истифода баред...',
    uploadLabel: 'Боркунии файл',
    uploadHint: 'PDF, DOCX, PPTX, TXT, MD ё PNG/JPG (OCR) — то 15 МБ',
    removeFile: 'Бардоштан',
    extractingFile: 'Истихроҷи матн аз файл...',
    samplesHeading: 'Маводҳои намунавӣ',
    loadSample: 'Боркунӣ',
    settingsHeading: 'Танзимоти саволҳо',
    questionCount: 'Шумораи саволҳо',
    mcqShare: 'Ҳиссаи тест (MCQ)',
    difficultyLabel: 'Сатҳи душворӣ',
    diffMixed: 'Омехта',
    diffEasy: 'Осон',
    diffMedium: 'Миёна',
    diffHard: 'Душвор',
    outputLangLabel: 'Забони саволҳо',
    wordsUnit: 'калима',
    markersUnit: 'нишони саҳифа/слайд',
    rulesSummaryHeading: 'Қоидаҳои методии кор',
    rule1: 'Такя танҳо ба далел ва мантиқи матни додашуда',
    rule2: 'Иқтибоси дақиқи манбаъ ва рақами саҳифа/слайд дар ҳар савол',
    rule3: 'Омезиши MCQ (4 вариант) ва open_qa (3–5 нуқтаи асосӣ)',
    rule4: 'Саволҳои як мавзӯъ пайиҳам намеоянд',
    rule5: 'Формати қатъии JSON бе матни иловагӣ',
    emptySourceError:
      'Лутфан, барои сохтани саволҳо матн ворид кунед ё файли PDF, DOCX, PPTX ё тасвир бор намоед.',
    previewHeading: 'Саволҳои сохташуда',
    filterAll: 'Ҳама',
    filterMcq: 'Тест (MCQ)',
    filterOpen: 'Мазмунӣ (open_qa)',
    typeMcq: 'MCQ',
    typeOpen: 'Open Q&A',
    pageLabel: 'Саҳифа/Слайд',
    slideNullLabel: 'Рақам нишон дода нашудааст',
    sourceQuoteLabel: 'Иқтибос аз манбаъ',
    groundedVerified: 'Дар манбаъ тасдиқ шуд',
    groundedPartial: 'Қисман мувофиқ',
    adjacentOk: 'Тартиби мавзӯъҳо дуруст аст',
    adjacentWarn: 'Як мавзӯъ пайиҳам омадааст',
    fixOrderBtn: 'Ислоҳи тартиб',
    quizHeading: 'Санҷиши интерактивӣ',
    quizLead:
      'Вариантҳоро интихоб кунед, ба саволҳои кушод ҷавоб нависед ва манбаи ҳар саволро санҷед.',
    resetQuiz: 'Аз нав',
    statTotal: 'Ҳамагӣ савол',
    statTopics: 'Мавзӯъҳо',
    statMcqScore: 'Натиҷаи MCQ',
    statOpenChecked: 'Нуқтаҳои саволи кушод',
    statCitations: 'Саволҳои бо манбаъ',
    correctLabel: 'Ҷавоби дуруст',
    incorrectLabel: 'Нодуруст',
    explanationLabel: 'Тавзеҳ',
    yourAnswerLabel: 'Ҷавоби шумо',
    yourAnswerPlaceholder: 'Ҷавоби худро кӯтоҳ ва возеҳ нависед...',
    checkWithAi: 'Санҷиш аз рӯи нуқтаҳо',
    checkingAnswer: 'Дар ҳоли санҷиш...',
    showKeyPoints: 'Дидани нуқтаҳои асосӣ',
    hideKeyPoints: 'Пинҳон кардани нуқтаҳо',
    keyPointsLabel: 'Нуқтаҳои баҳодиҳӣ',
    jsonHeading: 'Натиҷаи қатъии JSON',
    jsonLead: 'Ин JSON барои воридот ба API ва системаҳои таълимӣ омода аст.',
    copyJson: 'Нусхабардорӣ',
    copied: 'Нусха шуд',
    downloadJson: 'Боргирии JSON',
    schemaValidLabel: 'Мувофиқи схема',
    historyHeading: 'Маҷмӯъҳои захирашуда',
    historyLead: 'Саволҳои сохташуда дар ин браузер захира мешаванд.',
    historyEmpty: 'Ҳанӯз маҷмӯи захирашуда нест.',
    openSet: 'Кушодан',
    deleteSet: 'Нест кардан',
    questionsUnit: 'савол',
    quizSummaryHeading: 'Ҳолати ҷаласа',
    footerNote: 'Санҷиши методӣ танҳо дар асоси далелҳои тасдиқшудаи манбаъ.',
    languageLabel: 'Забон',
    verdictCorrect: 'Дуруст',
    verdictPartial: 'Қисман дуруст',
    verdictIncorrect: 'Нодуруст',
    scoreLabel: 'Хол',
    matchedPointsLabel: 'Фикрҳои дуруст фаҳмидашуда',
    missingPointsLabel: 'Нуқтаҳои муҳими ногуфта',
    nextHintLabel: 'Маслиҳат барои кӯшиши оянда',
    viewEvalJson: 'JSON-и баҳодиҳӣ',
    hideEvalJson: 'Пинҳон кардани JSON',
    jsonModeQuestions: 'JSON-и саволҳо',
    jsonModeEvaluations: 'JSON-и баҳодиҳӣ',
    evalJsonEmpty:
      'Ҳанӯз ягон савол баҳогузорӣ нашудааст. Дар реҷаи санҷиш ҷавоб интихоб кунед ё ба саволи кушод ҷавоб нависед.',
    statAvgScore: 'Холи миёна',
  },
  ru: {
    brand: 'Metodist',
    navEditor: 'Редактор',
    navQuiz: 'Тест',
    navJson: 'JSON',
    navHistory: 'История',
    primaryGenerate: 'Создать вопросы',
    generating: 'Генерация...',
    editorHeading: 'Конструктор вопросов по учебному материалу',
    editorLead:
      'Загрузите PDF, DOCX, PPTX, изображение (OCR) или вставьте текст. Система строит смешанные тесты и открытые вопросы строго по фактам источника.',
    sourceLabel: 'Текст документа или OCR',
    sourcePlaceholder:
      'Вставьте учебный текст. Для указания страниц или слайдов используйте метки [Страница 1] или [Слайд 1]...',
    uploadLabel: 'Загрузить файл',
    uploadHint: 'PDF, DOCX, PPTX, TXT, MD или PNG/JPG (OCR) — до 15 МБ',
    removeFile: 'Убрать',
    extractingFile: 'Извлечение текста из файла...',
    samplesHeading: 'Примеры материалов',
    loadSample: 'Открыть',
    settingsHeading: 'Параметры генерации',
    questionCount: 'Количество вопросов',
    mcqShare: 'Доля тестов (MCQ)',
    difficultyLabel: 'Сложность',
    diffMixed: 'Смешанная',
    diffEasy: 'Лёгкая',
    diffMedium: 'Средняя',
    diffHard: 'Сложная',
    outputLangLabel: 'Язык вопросов',
    wordsUnit: 'слов',
    markersUnit: 'меток стр./слайда',
    rulesSummaryHeading: 'Методические правила',
    rule1: 'Опора только на факты и логику исходного текста',
    rule2: 'Точная цитата source_chunk и номер страницы/слайда',
    rule3: 'Смесь MCQ (4 варианта) и open_qa (3–5 ключевых тезисов)',
    rule4: 'Вопросы одной темы не идут подряд',
    rule5: 'Строгий JSON без лишнего текста',
    emptySourceError:
      'Пожалуйста, вставьте текст или загрузите файл PDF, DOCX, PPTX или изображение.',
    previewHeading: 'Сформированные вопросы',
    filterAll: 'Все',
    filterMcq: 'Тест (MCQ)',
    filterOpen: 'Открытые (open_qa)',
    typeMcq: 'MCQ',
    typeOpen: 'Open Q&A',
    pageLabel: 'Стр./Слайд',
    slideNullLabel: 'Не указано',
    sourceQuoteLabel: 'Цитата источника',
    groundedVerified: 'Подтверждено в тексте',
    groundedPartial: 'Частичное совпадение',
    adjacentOk: 'Темы чередуются корректно',
    adjacentWarn: 'Повтор темы подряд',
    fixOrderBtn: 'Перемешать темы',
    quizHeading: 'Интерактивный режим проверки',
    quizLead:
      'Выбирайте варианты ответа, формулируйте развёрнутые ответы и сверяйтесь с точной цитатой из источника.',
    resetQuiz: 'Сбросить',
    statTotal: 'Всего вопросов',
    statTopics: 'Тем',
    statMcqScore: 'Результат MCQ',
    statOpenChecked: 'Тезисы open_qa',
    statCitations: 'С цитатами',
    correctLabel: 'Верно',
    incorrectLabel: 'Неверно',
    explanationLabel: 'Пояснение',
    yourAnswerLabel: 'Ваш ответ',
    yourAnswerPlaceholder: 'Сформулируйте ключевые причины, следствия или определение...',
    checkWithAi: 'Проверить по тезисам',
    checkingAnswer: 'Проверка...',
    showKeyPoints: 'Показать ключевые тезисы',
    hideKeyPoints: 'Скрыть тезисы',
    keyPointsLabel: 'Критерии оценки',
    jsonHeading: 'Строгий JSON',
    jsonLead: 'Готово для прямого импорта в LMS, API или тестирующие системы.',
    copyJson: 'Копировать',
    copied: 'Скопировано',
    downloadJson: 'Скачать JSON',
    schemaValidLabel: 'Соответствует схеме',
    historyHeading: 'Сохранённые наборы',
    historyLead: 'Созданные наборы сохраняются локально в браузере.',
    historyEmpty: 'Сохранённых наборов пока нет.',
    openSet: 'Открыть',
    deleteSet: 'Удалить',
    questionsUnit: 'вопр.',
    quizSummaryHeading: 'Сводка сессии',
    footerNote: 'Методическая проверка строго по подтверждённым фактам источника.',
    languageLabel: 'Язык',
    verdictCorrect: 'Верно',
    verdictPartial: 'Частично верно',
    verdictIncorrect: 'Неверно',
    scoreLabel: 'Балл',
    matchedPointsLabel: 'Раскрытые тезисы',
    missingPointsLabel: 'Пропущенные важные идеи',
    nextHintLabel: 'Подсказка для следующей попытки',
    viewEvalJson: 'JSON оценки',
    hideEvalJson: 'Скрыть JSON',
    jsonModeQuestions: 'JSON вопросов',
    jsonModeEvaluations: 'JSON оценок',
    evalJsonEmpty:
      'Пока нет оценённых ответов. Выберите вариант или отправьте ответ на открытый вопрос в режиме теста.',
    statAvgScore: 'Средний балл',
  },
  en: {
    brand: 'Metodist',
    navEditor: 'Editor',
    navQuiz: 'Quiz Mode',
    navJson: 'JSON',
    navHistory: 'History',
    primaryGenerate: 'Generate Set',
    generating: 'Generating...',
    editorHeading: 'Study material assessment builder',
    editorLead:
      'Upload PDF, DOCX, PPTX, or scanned images (OCR), or paste text. Generates strictly grounded mixed MCQ and open Q&A items with source citations.',
    sourceLabel: 'Document or OCR text',
    sourcePlaceholder:
      'Paste study material here. Use markers like [Page 1] or [Slide 1] to preserve exact page/slide references...',
    uploadLabel: 'Upload file',
    uploadHint: 'PDF, DOCX, PPTX, TXT, MD, or PNG/JPG (OCR) — up to 15 MB',
    removeFile: 'Remove',
    extractingFile: 'Extracting text from file...',
    samplesHeading: 'Sample documents',
    loadSample: 'Load',
    settingsHeading: 'Generation options',
    questionCount: 'Question count',
    mcqShare: 'MCQ share',
    difficultyLabel: 'Difficulty',
    diffMixed: 'Mixed',
    diffEasy: 'Easy',
    diffMedium: 'Medium',
    diffHard: 'Hard',
    outputLangLabel: 'Output language',
    wordsUnit: 'words',
    markersUnit: 'page/slide markers',
    rulesSummaryHeading: 'Enforced methodologist rules',
    rule1: 'Grounded exclusively in facts from the supplied text',
    rule2: 'Exact source_chunk quote and page_or_slide on every item',
    rule3: 'Balanced mix of 4-option MCQ and 3–5 point open_qa items',
    rule4: 'No consecutive questions sharing the same topic',
    rule5: 'Strict JSON schema with zero wrapper prose',
    emptySourceError:
      'Please paste study text or upload a PDF, DOCX, PPTX, or image file before generating.',
    previewHeading: 'Generated questions',
    filterAll: 'All',
    filterMcq: 'MCQ',
    filterOpen: 'Open Q&A',
    typeMcq: 'MCQ',
    typeOpen: 'Open Q&A',
    pageLabel: 'Page/Slide',
    slideNullLabel: 'Not specified',
    sourceQuoteLabel: 'Source chunk',
    groundedVerified: 'Verified in source',
    groundedPartial: 'Partial match',
    adjacentOk: 'Topics properly interleaved',
    adjacentWarn: 'Adjacent duplicate topic',
    fixOrderBtn: 'Interleave topics',
    quizHeading: 'Interactive quiz & rubric review',
    quizLead:
      'Answer multiple-choice items, draft open responses, and verify every item against its cited source passage.',
    resetQuiz: 'Reset',
    statTotal: 'Questions',
    statTopics: 'Topics',
    statMcqScore: 'MCQ score',
    statOpenChecked: 'Open points',
    statCitations: 'Cited items',
    correctLabel: 'Correct',
    incorrectLabel: 'Incorrect',
    explanationLabel: 'Explanation',
    yourAnswerLabel: 'Your response',
    yourAnswerPlaceholder: 'Draft a clear explanation covering key causes or definitions...',
    checkWithAi: 'Check key points',
    checkingAnswer: 'Checking...',
    showKeyPoints: 'Show key points',
    hideKeyPoints: 'Hide key points',
    keyPointsLabel: 'Rubric key points',
    jsonHeading: 'Strict JSON output',
    jsonLead: 'Ready for direct import into LMS platforms, APIs, or grading pipelines.',
    copyJson: 'Copy JSON',
    copied: 'Copied',
    downloadJson: 'Download JSON',
    schemaValidLabel: 'Schema valid',
    historyHeading: 'Saved sets',
    historyLead: 'Generated assessment sets are stored locally in your browser.',
    historyEmpty: 'No saved sets yet.',
    openSet: 'Open',
    deleteSet: 'Delete',
    questionsUnit: 'items',
    quizSummaryHeading: 'Session summary',
    footerNote: 'Methodical review anchored strictly to supplied source citations.',
    languageLabel: 'Language',
    verdictCorrect: 'Correct',
    verdictPartial: 'Partial',
    verdictIncorrect: 'Incorrect',
    scoreLabel: 'Score',
    matchedPointsLabel: 'Matched points',
    missingPointsLabel: 'Missing key ideas',
    nextHintLabel: 'Hint for next attempt',
    viewEvalJson: 'Evaluation JSON',
    hideEvalJson: 'Hide JSON',
    jsonModeQuestions: 'Questions JSON',
    jsonModeEvaluations: 'Evaluations JSON',
    evalJsonEmpty:
      'No answers have been evaluated yet. Select an MCQ option or submit an open response in Quiz Mode.',
    statAvgScore: 'Average score',
  },
};
