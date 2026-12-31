import type { AdminLandlord } from '@rayza/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { adminApi } from '../../lib/api';

/**
 * A search is run once, on the button: each one is written to the audit log, so it is never
 * repeated in the background. The text and results stay in memory only.
 */
export function useLandlordSearch() {
  const client = useQueryClient();
  const [items, setItems] = useState<AdminLandlord[] | null>(null);

  const search = useMutation({
    mutationFn: (query: string) => adminApi.searchLandlords(query),
    onSuccess: (reply) => {
      setItems(reply.items);
      void client.invalidateQueries({ queryKey: ['audit'] });
    },
  });
  const changed = (userId: string, suspended: boolean) =>
    setItems(
      (current) =>
        current?.map((item) => (item.userId === userId ? { ...item, suspended } : item)) ?? null,
    );

  const edited = (userId: string, patch: Partial<AdminLandlord>) =>
    setItems(
      (current) =>
        current?.map((item) => (item.userId === userId ? { ...item, ...patch } : item)) ?? null,
    );

  const removed = (userId: string) =>
    setItems((current) => current?.filter((item) => item.userId !== userId) ?? null);

  return { items, search, changed, edited, removed };
}
