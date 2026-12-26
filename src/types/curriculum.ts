export interface ArabicPair {
  ar: string;
  ar_no_harakat: string;
}

export interface TheoryExample extends ArabicPair {
  id: string;
}

export interface TheorySection {
  id: string;
  heading: string;
  body: string;
  examples: TheoryExample[];
}

export type ExerciseType =
  | 'multiple-choice'
  | 'click-in-sentence'
  | 'text-input';

export type QuizOption = string | ArabicPair;

export interface ExerciseItem {
  id: string;
  type: ExerciseType;
  question: string;
  word?: ArabicPair;
  sentence?: ArabicPair;
  /** Tokenized words for click-in-sentence exercises */
  tokens?: ArabicPair[];
  /** Target role or hint for click-in-sentence / text-input */
  hint?: string;
  options?: QuizOption[];
  answer: QuizOption;
  /** Accepted alternative answers for text-input */
  acceptedAnswers?: string[];
  /**
   * For text-input exercises where harakat carries the meaning (e.g. active vs passive).
   * The answer is then compared WITH harakat, so the unchanged active form is rejected.
   */
  requireHarakat?: boolean;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  word?: ArabicPair;
  sentence?: ArabicPair;
  options: QuizOption[];
  answer: QuizOption;
  explanation: string;
}

export interface ModuleQuiz {
  questionCount: number;
  passScore: number;
  shuffleOptions: boolean;
  questions: QuizQuestion[];
}

export interface ModuleProject {
  title: string;
  instructions: string;
  disclaimer?: string;
  dateline?: ArabicPair;
  articleTitle: ArabicPair;
  articleBody: ArabicPair;
  articleParagraphs?: TheoryExample[];
  referenceTranslation: string;
  /** Reference translation split per paragraph, shown for side-by-side comparison */
  referenceParagraphs?: string[];
  keyConcepts: string[];
  passThreshold: number;
  badgeName: string;
}

export interface NewsParagraph extends TheoryExample {
  /** Indonesian translation of this paragraph (kept separate from the paragraph id) */
  translationId: string;
  /** Meaning of each word, one list per sentence. */
  kata: string[][];
}

export interface SampleNewsArticle {
  id: string;
  disclaimer: string;
  category: string;
  dateline: ArabicPair;
  title: ArabicPair;
  titleId: string;
  /** Meaning of each word of the title. */
  titleKata: string[];
  paragraphs: NewsParagraph[];
  keyConcepts: string[];
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  prerequisites: string[];
  /** True when module content is still upcoming (placeholder for Modules 2-7 before authoring) */
  comingSoon?: boolean;
  optional?: boolean;
  theory: TheorySection[];
  exercises: ExerciseItem[];
  quiz: ModuleQuiz;
  project?: ModuleProject;
}

export interface GlossaryEntry extends ArabicPair {
  id: string;
  meaning: string;
  /** Three-letter root (akar kata) in Arabic letters, e.g. 'كتب'. null for particles. */
  root?: string | null;
  category: 'Isim' | "Fi'il" | 'Harf' | 'Frasa Berita';
  example?: TheoryExample;
}

export function isArabicPair(val: QuizOption): val is ArabicPair {
  return typeof val === 'object' && val !== null && 'ar' in val;
}

export function optionToKey(val: QuizOption): string {
  return isArabicPair(val) ? val.ar : val;
}
