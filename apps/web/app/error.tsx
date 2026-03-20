'use client';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Something went wrong</h2>
      <p style={{ color: '#888', margin: '1rem 0' }}>
        {error.message ?? 'An unexpected error occurred.'}
      </p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
