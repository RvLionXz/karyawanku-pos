import { useState } from 'react';

export function useAuthAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setError(null);
    setLoading(true);

    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, setError, run };
}
