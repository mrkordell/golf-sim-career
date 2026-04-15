import {
  createImportSchema,
  importListResponseSchema,
  type ImportListResponse,
} from '@golf-sim/shared';

import { apiBaseUrl, request } from './client';

export type ImportSource = 'gspro_csv' | 'gspro_scorecard_image' | 'manual_file';

export function fetchImports(): Promise<ImportListResponse> {
  return request('/api/imports', undefined, importListResponseSchema);
}

export async function createImport(source: ImportSource, file: File): Promise<void> {
  const payload = createImportSchema.parse({
    source,
    fileName: file.name,
    storedPath: 'pending-upload',
  });

  const formData = new FormData();
  formData.append('source', payload.source);
  formData.append('notes', payload.notes ?? '');
  formData.append('file', file);

  const response = await fetch(`${apiBaseUrl}/api/imports`, {
    method: 'POST',
    body: formData,
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(typeof body?.message === 'string' ? body.message : 'Import creation failed');
  }
}

export async function processImport(id: string): Promise<void> {
  const response = await fetch(`${apiBaseUrl}/api/imports/${id}/process`, {
    method: 'POST',
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(typeof body?.message === 'string' ? body.message : 'Import processing failed');
  }
}
