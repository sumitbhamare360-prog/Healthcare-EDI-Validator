import { create } from 'zustand';
import type { ParseResult, ValidationResult } from '@/types/edi';

interface AppState {
  currentFileId: string | null;
  parseResult: ParseResult | null;
  validationResult: ValidationResult | null;
  recentFiles: Array<{id: string; name: string; date: string; status: 'valid' | 'invalid' | 'warning'}>;  
  setCurrentFileId: (id: string | null) => void;
  setParseResult: (result: ParseResult | null) => void;
  setValidationResult: (result: ValidationResult | null) => void;
  parseAndValidateByFileId: (fileId: string) => Promise<{parseResult: ParseResult, validation: ValidationResult}>;
  addRecentFile: (file: {id: string; name: string; date: string; status: 'valid' | 'invalid' | 'warning'}) => void;
  clearRecentFiles: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentFileId: null,
  parseResult: null,
  validationResult: null,
  recentFiles: [],
  setCurrentFileId: (id) => set({ currentFileId: id }),
  setParseResult: (result) => set({ parseResult: result }),
  setValidationResult: (result) => set({ validationResult: result }),
  parseAndValidateByFileId: (fileId: string) => {
    // Placeholder - integrate with actual API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ parseResult: get().parseResult || null, validation: get().validationResult || null });
      }, 1000);
    });
  },
  addRecentFile: (file) => set((state) => ({ recentFiles: [file, ...state.recentFiles.slice(0, 9)] })),
  clearRecentFiles: () => set({ recentFiles: [] }),
}));
