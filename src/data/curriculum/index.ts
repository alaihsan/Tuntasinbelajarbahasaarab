import type { CurriculumModule, SampleNewsArticle } from '@/types/curriculum';
import module1Data from './module-1.json';
import module2Data from './module-2.json';
import module3Data from './module-3.json';
import module4Data from './module-4.json';
import module5Data from './module-5.json';
import module6Data from './module-6.json';
import sampleNewsData from '../sampleNews.json';

const sampleNews = sampleNewsData as SampleNewsArticle;

const module1 = module1Data as CurriculumModule;
const module2 = module2Data as CurriculumModule;
const module3 = module3Data as CurriculumModule;
const module4 = module4Data as CurriculumModule;
const module5 = module5Data as CurriculumModule;
const module6: CurriculumModule = {
  ...(module6Data as CurriculumModule),
  project: {
    title: 'Latihan Terjemah Contoh Berita (10 Paragraf)',
    instructions:
      'Baca contoh teks berita latihan di bawah ini, lalu tulis ringkasan atau terjemahan bahasa Indonesia Anda pada kolom yang tersedia.',
    disclaimer: sampleNews.disclaimer,
    dateline: sampleNews.dateline,
    articleTitle: sampleNews.title,
    articleBody: {
      ar: sampleNews.paragraphs.map((p) => p.ar).join('\n\n'),
      ar_no_harakat: sampleNews.paragraphs.map((p) => p.ar_no_harakat).join('\n\n'),
    },
    articleParagraphs: sampleNews.paragraphs,
    referenceTranslation: sampleNews.paragraphs.map((p) => p.translationId).join(' '),
    referenceParagraphs: sampleNews.paragraphs.map((p) => p.translationId),
    keyConcepts: sampleNews.keyConcepts,
    passThreshold: 0.5,
    badgeName: 'Pembaca Berita',
  },
};

const module7: CurriculumModule = {
  id: 'm7',
  number: 7,
  title: 'Latihan Mendengar (Opsional)',
  subtitle: 'Melatih telinga menyimak kosakata dan kalimat berita Arab',
  estimatedMinutes: 20,
  prerequisites: ['m6'],
  comingSoon: true,
  optional: true,
  theory: [],
  exercises: [],
  quiz: { questionCount: 0, passScore: 0.7, shuffleOptions: false, questions: [] },
};

export const CURRICULUM_MODULES: CurriculumModule[] = [
  module1,
  module2,
  module3,
  module4,
  module5,
  module6,
  module7,
];

export function getModuleById(moduleId: string): CurriculumModule | undefined {
  return CURRICULUM_MODULES.find((m) => m.id === moduleId);
}

export function getNextModule(moduleId: string): CurriculumModule | undefined {
  const index = CURRICULUM_MODULES.findIndex((m) => m.id === moduleId);
  if (index === -1 || index >= CURRICULUM_MODULES.length - 1) return undefined;
  return CURRICULUM_MODULES[index + 1];
}
