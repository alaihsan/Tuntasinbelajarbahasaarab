import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CURRICULUM_MODULES } from '@/data/curriculum';

export interface ErrorLogEntry {
  moduleId: string;
  questionId: string;
  wrongCount: number;
  lastWrongAt: string;
}

export interface ModuleProgress {
  theoryCompleted: boolean;
  completedExercises: string[];
  bestQuizScore: number | null; // 0..1
  quizPassed: boolean;
  projectPassed: boolean;
  completed: boolean;
}

interface ProgressState {
  modules: Record<string, ModuleProgress>;
  unlockedModules: string[];
  errorLog: ErrorLogEntry[];
  totalCorrectAnswers: number;
  totalAttempts: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  badges: string[];

  markTheoryCompleted: (moduleId: string) => void;
  markExerciseResult: (moduleId: string, exerciseId: string, isCorrect: boolean) => void;
  recordQuizAttempt: (
    moduleId: string,
    score: number,
    passed: boolean,
    wrongQuestionIds: string[],
    correctCount: number,
    totalCount: number
  ) => void;
  recordProjectPass: (moduleId: string, badgeName: string) => void;
  isModuleUnlocked: (moduleId: string) => boolean;
  getModuleProgress: (moduleId: string) => ModuleProgress;
  getOverallCompletionPercent: () => number;
  resetProgress: () => void;
}

const DEFAULT_MODULE_PROGRESS: ModuleProgress = {
  theoryCompleted: false,
  completedExercises: [],
  bestQuizScore: null,
  quizPassed: false,
  projectPassed: false,
  completed: false,
};

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function computeNextStreak(lastActiveDate: string | null, currentStreak: number): {
  streakDays: number;
  lastActiveDate: string;
} {
  const today = getTodayIso();
  if (!lastActiveDate) {
    return { streakDays: 1, lastActiveDate: today };
  }
  if (lastActiveDate === today) {
    return { streakDays: Math.max(1, currentStreak), lastActiveDate: today };
  }
  const last = new Date(`${lastActiveDate}T00:00:00Z`);
  const now = new Date(`${today}T00:00:00Z`);
  const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

function createInitialState() {
  return {
    modules: {} as Record<string, ModuleProgress>,
    unlockedModules: ['m1'],
    errorLog: [] as ErrorLogEntry[],
    totalCorrectAnswers: 0,
    totalAttempts: 0,
    streakDays: 0,
    lastActiveDate: null as string | null,
    badges: [] as string[],
  };
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      markTheoryCompleted: (moduleId) =>
        set((state) => {
          const current = state.modules[moduleId] ?? { ...DEFAULT_MODULE_PROGRESS };
          const streak = computeNextStreak(state.lastActiveDate, state.streakDays);
          return {
            modules: {
              ...state.modules,
              [moduleId]: { ...current, theoryCompleted: true },
            },
            ...streak,
          };
        }),

      markExerciseResult: (moduleId, exerciseId, isCorrect) =>
        set((state) => {
          const current = state.modules[moduleId] ?? { ...DEFAULT_MODULE_PROGRESS };
          const streak = computeNextStreak(state.lastActiveDate, state.streakDays);
          const completedExercises =
            isCorrect && !current.completedExercises.includes(exerciseId)
              ? [...current.completedExercises, exerciseId]
              : current.completedExercises;

          let errorLog = state.errorLog;
          if (!isCorrect) {
            const existingIdx = errorLog.findIndex(
              (e) => e.moduleId === moduleId && e.questionId === exerciseId
            );
            if (existingIdx >= 0) {
              errorLog = errorLog.map((e, idx) =>
                idx === existingIdx
                  ? {
                      ...e,
                      wrongCount: e.wrongCount + 1,
                      lastWrongAt: new Date().toISOString(),
                    }
                  : e
              );
            } else {
              errorLog = [
                ...errorLog,
                {
                  moduleId,
                  questionId: exerciseId,
                  wrongCount: 1,
                  lastWrongAt: new Date().toISOString(),
                },
              ];
            }
          }

          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...current,
                completedExercises,
              },
            },
            errorLog,
            totalCorrectAnswers: state.totalCorrectAnswers + (isCorrect ? 1 : 0),
            totalAttempts: state.totalAttempts + 1,
            ...streak,
          };
        }),

      recordQuizAttempt: (moduleId, score, passed, wrongQuestionIds, correctCount, totalCount) =>
        set((state) => {
          const current = state.modules[moduleId] ?? { ...DEFAULT_MODULE_PROGRESS };
          const streak = computeNextStreak(state.lastActiveDate, state.streakDays);
          const bestQuizScore =
            current.bestQuizScore === null ? score : Math.max(current.bestQuizScore, score);
          const quizPassed = current.quizPassed || passed;
          const completed = current.completed || passed;

          // Update adaptive errorLog
          let errorLog = [...state.errorLog];
          for (const qId of wrongQuestionIds) {
            const idx = errorLog.findIndex(
              (e) => e.moduleId === moduleId && e.questionId === qId
            );
            if (idx >= 0) {
              errorLog[idx] = {
                ...errorLog[idx],
                wrongCount: errorLog[idx].wrongCount + 1,
                lastWrongAt: new Date().toISOString(),
              };
            } else {
              errorLog.push({
                moduleId,
                questionId: qId,
                wrongCount: 1,
                lastWrongAt: new Date().toISOString(),
              });
            }
          }

          // Unlock next module(s) whose prerequisites are now satisfied
          let unlockedModules = [...state.unlockedModules];
          if (passed) {
            const updatedModules = {
              ...state.modules,
              [moduleId]: { ...current, bestQuizScore, quizPassed, completed },
            };
            for (const mod of CURRICULUM_MODULES) {
              if (unlockedModules.includes(mod.id)) continue;
              const prereqsMet = mod.prerequisites.every(
                (p) => updatedModules[p]?.completed
              );
              if (prereqsMet) {
                unlockedModules.push(mod.id);
              }
            }
          }

          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...current,
                bestQuizScore,
                quizPassed,
                completed,
              },
            },
            unlockedModules,
            errorLog,
            totalCorrectAnswers: state.totalCorrectAnswers + correctCount,
            totalAttempts: state.totalAttempts + totalCount,
            ...streak,
          };
        }),

      recordProjectPass: (moduleId, badgeName) =>
        set((state) => {
          const current = state.modules[moduleId] ?? { ...DEFAULT_MODULE_PROGRESS };
          const streak = computeNextStreak(state.lastActiveDate, state.streakDays);
          const badges = state.badges.includes(badgeName)
            ? state.badges
            : [...state.badges, badgeName];
          const updatedModules = {
            ...state.modules,
            [moduleId]: {
              ...current,
              projectPassed: true,
              completed: true,
            },
          };

          const unlockedModules = [...state.unlockedModules];
          for (const mod of CURRICULUM_MODULES) {
            if (unlockedModules.includes(mod.id)) continue;
            if (mod.prerequisites.every((p) => updatedModules[p]?.completed)) {
              unlockedModules.push(mod.id);
            }
          }

          return {
            modules: updatedModules,
            unlockedModules,
            badges,
            ...streak,
          };
        }),

      isModuleUnlocked: (moduleId) => {
        const state = get();
        if (moduleId === 'm1') return true;
        return state.unlockedModules.includes(moduleId);
      },

      getModuleProgress: (moduleId) => {
        return get().modules[moduleId] ?? DEFAULT_MODULE_PROGRESS;
      },

      getOverallCompletionPercent: () => {
        const state = get();
        const coreModules = CURRICULUM_MODULES.filter((m) => !m.optional);
        if (coreModules.length === 0) return 0;
        const completedCount = coreModules.filter(
          (m) => state.modules[m.id]?.completed
        ).length;
        return Math.round((completedCount / coreModules.length) * 100);
      },

      resetProgress: () => set(createInitialState()),
    }),
    {
      name: 'arabcodecamp-progress-v1',
    }
  )
);
