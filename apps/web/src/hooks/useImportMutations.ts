import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createImport, processImport, type ImportSource } from '../api/imports';

/**
 * Wraps the /api/imports POST. Invalidates the imports cache so the queue
 * re-fetches after a successful upload. Does not touch standings/bootstrap —
 * uploading a scorecard doesn't change results until it's processed.
 */
export function useCreateImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ source, file }: { source: ImportSource; file: File }) =>
      createImport(source, file),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['imports'] });
    },
  });
}

/**
 * Wraps the /api/imports/{id}/process POST. Processing may link a round and
 * affect any downstream read model, so we invalidate standings, results,
 * current event, and bootstrap in addition to imports.
 */
export function useProcessImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => processImport(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['imports'] });
      void queryClient.invalidateQueries({ queryKey: ['standings'] });
      void queryClient.invalidateQueries({ queryKey: ['careerStatus'] });
      void queryClient.invalidateQueries({ queryKey: ['eventResults'] });
      void queryClient.invalidateQueries({ queryKey: ['currentEvent'] });
      void queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
    },
  });
}
