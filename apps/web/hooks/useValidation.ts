import React, { useState, useEffect, useCallback } from 'react';
import type { ValidationResult } from '@/types/edi';
import { useAppStore } from '@/store/useAppStore';
import { parseByFileId, validateEdi } from '@/lib/api';

export function useValidation(fileId: string): {
  validationResult: ValidationResult | null;
  loading: boolean;
  error: string | null;
  revalidate: () => Promise<void>;
} {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const revalidate = useCallback(async () => {
    if (!fileId) return;
    try {
      setLoading(true);
      setError(null);
      const parsed = await parseByFileId(fileId);
      const result = await validateEdi(parsed.transaction_type, parsed.segments, fileId);
      setValidationResult(result);
    } catch (err: any) {
      setError(err.message || "Validation failed.");
    } finally {
      setLoading(false);
    }
  }, [fileId]);

  useEffect(() => {
    revalidate();
  }, [revalidate]);

  return { validationResult, loading, error, revalidate };
}

