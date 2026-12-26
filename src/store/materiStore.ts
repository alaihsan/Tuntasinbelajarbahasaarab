import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MateriState {
  /** Ids of the theory chapters the reader marked as understood. */
  paham: Record<string, true>;
  toggle: (id: string) => void;
}

export const useMateriStore = create<MateriState>()(
  persist(
    (set) => ({
      paham: {},
      toggle: (id) =>
        set((state) => {
          const paham = { ...state.paham };
          if (paham[id]) delete paham[id];
          else paham[id] = true;
          return { paham };
        }),
    }),
    { name: 'arabcodecamp-materi-v1' }
  )
);
