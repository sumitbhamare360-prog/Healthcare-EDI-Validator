import { ParseResult, ValidationResult, Segment } from '../types/edi';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export type ValidatePayload = {
  transaction_type: string;
  segments: Segment[];
  fileId?: string;
};

export type ChatPayload = {
  transaction_type?: string;
  segment: string;
  error: string;
  value?: string;
  question?: string;
};

export type ChatResult = {
  explanation: string;
  suggested_fix: string;
};

// Typed wrappers for each endpoint:
export const uploadFile = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return apiFetch<{ fileId: string } | { batch: { total_files: number; file_ids: string[] } }>(
    '/upload', { method: 'POST', body: form }
  );
};

export const parseFile = (fileId: string) =>
  apiFetch<ParseResult>('/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });

export const setStorageMode = (mode: 'supabase' | 'memory') =>
  apiFetch<{ status: string }>('/config/storage-mode', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode }),
  });

// UI Fallback/Alias bindings
export const getDashboardData = async (type: string) => { return [] as any[]; };
export const getAiProvider = () => apiFetch<{ provider: string, model: string }>('/provider').catch(() => ({ provider: 'unknown', model: 'unknown' }));
export const parseByFileId = parseFile;
export const validateEdi = (transaction_type: string, segments: import('../types/edi').Segment[], fileId?: string) => validateFile({ transaction_type, segments, fileId });
export const getUploadMeta = async (fileId: string) => ({ fileName: `file-${fileId}.edi`, uploadedAt: new Date().toISOString() });
export const translateEdi = (parseResult: import('../types/edi').ParseResult, options: any) =>
  apiFetch<any>('/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transaction_type: parseResult.transaction_type, segments: parseResult.segments, issues: options.issues })
  });


export const validateFile = (payload: ValidatePayload) =>
  apiFetch<ValidationResult>('/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const explainError = (payload: ChatPayload) =>
  apiFetch<ChatResult>('/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const askAi = (
  message: string, 
  transactionType?: string, 
  segment?: string, 
  errorMessage?: string, 
  value?: string, 
  context?: any
) => explainError({ 
  question: message, 
  transaction_type: transactionType, 
  segment: segment || 'GENERAL', 
  error: errorMessage || 'General question', 
  value 
});

export const getStorageMode = () =>
  apiFetch<{ mode: 'supabase' | 'memory' }>('/config/storage-mode');

export type UploadItem = {
  fileId: string;
  fileName: string;
  uploadedAt: string;
  isValid: boolean | null;
  transactionType: string;
};

export const getUploads = () =>
  apiFetch<UploadItem[]>('/upload', { method: 'GET' });
