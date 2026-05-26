import { useState, useEffect, useCallback } from 'react';
import type { Partner, CreatePartnerPayload } from '../types';
import { partnersApi } from '../query/api';

export function usePartners() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await partnersApi.list();
      setPartners(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (payload: CreatePartnerPayload) => {
      setError(null);
      await partnersApi.create(payload);
      await refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: number) => {
      setError(null);
      await partnersApi.delete(id);
      await refresh();
    },
    [refresh]
  );

  return { partners, loading, error, create, remove, refresh };
}
