import { create } from 'zustand';
import { ParseResult, ValidationResult } from '../types/edi';

interface AppState {
  fileId: string | null;
  fileName: string | null;
  parseResult: ParseResult | null;
  validationResult: ValidationResult | null;
  isUploading: boolean;
  isParsing: boolean;
  isValidating: boolean;
  error: string | null;
  setFileId: (id: string, name: string) => void;
  setParseResult: (r: ParseResult) => void;
  setValidationResult: (r: ValidationResult) => void;
  setLoading: (key: 'uploading'|'parsing'|'validating', val: boolean) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  fileId: null, 
  fileName: null,
  parseResult: null, 
  validationResult: null,
  isUploading: false, 
  isParsing: false, 
  isValidating: false,
  error: null,
  setFileId: (id, name) => set({ fileId: id, fileName: name }),
  setParseResult: (r) => set({ parseResult: r }),
  setValidationResult: (r) => set({ validationResult: r }),
  setLoading: (key, val) => set({ [`is${key.charAt(0).toUpperCase()+key.slice(1)}`]: val }),
  setError: (e) => set({ error: e }),
  reset: () => set({ 
    fileId: null, 
    fileName: null, 
    parseResult: null,
    validationResult: null, 
    error: null 
  }),
}));
