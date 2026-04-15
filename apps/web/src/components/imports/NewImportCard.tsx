import { useState, type FormEvent } from 'react';

import type { ImportSource } from '../../api/imports';
import { useCreateImport } from '../../hooks/useImportMutations';
import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { Dropzone } from './Dropzone';

const sources: Array<{ value: ImportSource; label: string }> = [
  { value: 'gspro_scorecard_image', label: 'GSPro scorecard image' },
  { value: 'gspro_csv', label: 'GSPro CSV' },
  { value: 'manual_file', label: 'Manual file' },
];

export function NewImportCard() {
  const [source, setSource] = useState<ImportSource>('gspro_scorecard_image');
  const [file, setFile] = useState<File | null>(null);
  const createImport = useCreateImport();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    createImport.mutate(
      { source, file },
      {
        onSuccess: () => {
          setFile(null);
        },
      },
    );
  }

  const errorMessage = createImport.error instanceof Error ? createImport.error.message : null;

  return (
    <Card>
      <h2 className="text-lg font-semibold text-ink-primary">New Import</h2>
      <p className="mt-1 text-sm text-ink-secondary">
        Upload a GSPro scorecard or a manual file for later processing.
      </p>

      <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm text-ink-secondary">
          Source
          <select
            value={source}
            onChange={(event) => setSource(event.target.value as ImportSource)}
            className="focus-ring rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary"
          >
            {sources.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-2">
          <span className="text-sm text-ink-secondary">File</span>
          <Dropzone file={file} onFileChange={setFile} />
        </div>

        {errorMessage ? (
          <p className="text-sm text-signal-danger" role="alert">
            {errorMessage}
          </p>
        ) : null}

        <div className="flex items-center justify-end">
          <Button type="submit" disabled={!file || createImport.isPending} variant="primary">
            {createImport.isPending ? 'Queuing…' : 'Queue Import'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
