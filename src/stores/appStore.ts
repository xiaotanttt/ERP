import { create } from 'zustand';

export type AppPage = 'workout' | 'calendar' | 'exercises' | 'settings';

interface AppState {
  currentPage: AppPage;
  setPage: (page: AppPage) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'workout',
  setPage: (page) => set({ currentPage: page }),
}));
