export type LanguageCode = 'uz' | 'tg' | 'ru' | 'en';

export type QuestionType = 'mcq' | 'open_qa';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type OptionId = 'A' | 'B' | 'C' | 'D';

export interface McqOption {
  id: OptionId;
  text: string;
}

export interface McqQuestion {
  id: string;
  type: 'mcq';
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  options: [McqOption, McqOption, McqOption, McqOption];
  correct_option_id: OptionId;
  explanation: string;
  source_chunk: string;
  page_or_slide: number | null;
}

export interface OpenQaQuestion {
  id: string;
  type: 'open_qa';
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  key_points: string[];
  source_chunk: string;
  page_or_slide: number | null;
}

export type QuizQuestion = McqQuestion | OpenQaQuestion;

export interface QuizPayload {
  questions: QuizQuestion[];
}

export interface TopicViolation {
  indexA: number;
  indexB: number;
  topic: string;
}

export interface GroundingItemResult {
  id: string;
  grounded: boolean;
  matchScore: number;
}

export interface GroundingReport {
  checkedCount: number;
  groundedCount: number;
  results: Record<string, GroundingItemResult>;
}

export interface QuizStats {
  total: number;
  mcqCount: number;
  openCount: number;
  topicCount: number;
  topics: string[];
  difficultyCounts: Record<DifficultyLevel, number>;
  mcqAnswered: number;
  mcqCorrect: number;
  openEvaluated: number;
  openPointsChecked: number;
  openPointsTotal: number;
  citationsPresent: number;
}

export interface UploadedAttachment {
  name: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  kind: 'pdf' | 'image';
}

export interface SavedQuizSet {
  id: string;
  title: string;
  createdAt: string;
  language: LanguageCode;
  sourceLabel: string;
  sourceText: string;
  payload: QuizPayload;
  grounding?: GroundingReport;
}

export interface GenerationOptions {
  questionCount: number;
  mcqRatio: number; // percentage 20..80
  difficulty: 'mixed' | DifficultyLevel;
  language: LanguageCode;
}

export type EvaluationVerdict = 'correct' | 'partial' | 'incorrect';

export interface EvaluationCitation {
  file_name: string;
  page_or_slide: number | null;
  excerpt: string;
}

export interface EvaluationInput {
  question_id: string;
  type: QuestionType;
  question: string;
  correct_option_id: OptionId | null;
  key_points: string[];
  source_chunk: string;
  file_name: string;
  page_or_slide: number | null;
  student_answer: string;
}

export interface EvaluationResult {
  question_id: string;
  mode: QuestionType;
  verdict: EvaluationVerdict;
  score: number;
  feedback_short: string;
  matched_points: string[];
  missing_points: string[];
  citation: EvaluationCitation;
  next_hint: string;
}

export interface OpenEvaluationResponse {
  coveredIndexes: number[];
  feedback: string;
}

export interface SampleDocument {
  id: string;
  title: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  sourceLabel: string;
  sourceText: string;
  quiz: QuizPayload;
}
