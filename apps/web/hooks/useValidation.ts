import React, { useState, useEffect, useCallback } from 'react';
import type { ValidationResult } from '@/types/edi';
import { useAppStore } from '@/store/useAppStore';

export function useValidation(fileId: string): {
  validationResult: ValidationResult | null;
  loading: boolean;
  error: string | null;
  revalidate: () => Promise<void>;
} {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const parseAndValidateByFileId = useAppStore((state) => state.parseAndValidateByFileId);

  const revalidate = useCallback(async () => {
    if (!fileId) return;
    try {
      setLoading(true);
      setError(null);
      const result = await parseAndValidateByFileId(fileId);
      setValidationResult(result.validation);
    } catch (err: any) {
      setError(err.message || "Validation failed.");
    } finally {
      setLoading(false);
    }
  }, [fileId, parseAndValidateByFileId]);

  useEffect(() => {
    revalidate();
  }, [revalidate]);

  return { validationResult, loading, error, revalidate };
}

