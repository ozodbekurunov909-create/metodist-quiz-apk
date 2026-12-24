export type QuestionType = 'mcq' | 'open_qa';

export type ExtendedQuestionType =
  | 'mcq'
  | 'single_choice'
  | 'multi_select'
  | 'true_false'
  | 'matching'
  | 'ordering'
  | 'fill_blank'
  | 'open_qa';

export type Verdict = 'correct' | 'partial' | 'incorrect';

export type ArenaMode = 'mixed' | 'open_qa' | 'combo_sprint' | 'mistake_vault';

export interface OptionItem {
  id: string;
  text: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Citation {
  fileName: string;
  pageOrSlide: number | null;
  excerpt: string;
}

export interface QuestionItem {
  id: string;
  type: ExtendedQuestionType;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options?: OptionItem[];
  correctOptionId?: string;
  correctOptionIds?: string[]; // for multi_select
  correctBoolean?: boolean; // for true_false
  matchingPairs?: MatchingPair[]; // for matching
  correctOrder?: string[]; // ordered list of texts for ordering
  acceptedAnswers?: string[]; // for fill_blank
  keyPoints?: string[]; // for open_qa
  explanation?: string;
  citation: Citation;
}

export interface GradingResult {
  questionId: string;
  mode: QuestionType;
  verdict: Verdict;
  score: number; // 0..1
  feedbackShort: string;
  matchedPoints: string[];
  missingPoints: string[];
  citation: Citation;
  nextHint: string;
}

export interface MistakeVaultEntry {
  question: QuestionItem;
  lastResult: GradingResult;
  attempts: number;
  updatedAt: string;
}

export interface ImageQualityReport {
  isLowQuality: boolean;
  warnings: string[];
  metrics: {
    width: number;
    height: number;
    brightness: number;
    contrast: number;
    sharpness: number;
  };
}
