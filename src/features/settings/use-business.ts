import { useCallback, useEffect, useState } from 'react';
import { getBusiness } from '@/lib/repositories/businesses';
import type { Business } from '@/types/entities';

export type BusinessState = {
  business: Business | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useBusiness(): BusinessState {
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setBusiness(await getBusiness());
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat profil warung.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Memuat profil bisnis sekali; setState terjadi setelah await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { business, loading, error, reload: load };
}
