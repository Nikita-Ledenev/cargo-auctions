import { create } from 'zustand'

interface FiltersUiState {
  isMobileOpen: boolean
  openMobile: () => void
  closeMobile: () => void
}

export const useFiltersUiStore = create<FiltersUiState>((set) => ({
  isMobileOpen: false,
  openMobile: () => set({ isMobileOpen: true }),
  closeMobile: () => set({ isMobileOpen: false }),
}))
