import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nextRecord, type CardRecords } from '@/lib/flashcards';

interface FlashcardState {
  records: CardRecords;
  recordAnswer: (wordId: string, remembered: boolean, today: string) => void;
  resetProgress: () => void;
}

export const useFlashcardStore = create<FlashcardState>()(
  persist(
    (set) => ({
      records: {},
      recordAnswer: (wordId, remembered, today) =>
        set((state) => ({
          records: {
            ...state.records,
            [wordId]: nextRecord(state.records[wordId], remembered, today),
          },
        })),
      resetProgress: () => set({ records: {} }),
    }),
    {
      name: 'arabcodecamp-flashcards-v1',
    }
  )
);
