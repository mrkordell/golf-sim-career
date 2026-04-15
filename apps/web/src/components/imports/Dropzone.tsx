import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';

type DropzoneProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export function Dropzone({ file, onFileChange }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function openPicker() {
    inputRef.current?.click();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onFileChange(dropped);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Drop file or press Enter to browse"
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`focus-ring cursor-pointer rounded-[12px] border-2 border-dashed p-6 text-center transition-colors ${
        isDragging
          ? 'border-brand-500 bg-brand-500/5'
          : 'border-brand-500/40 hover:border-brand-500/70 bg-surface-2/40'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      {file ? (
        <div>
          <p className="text-sm font-medium text-ink-primary break-all">{file.name}</p>
          <p className="mt-1 text-xs text-ink-tertiary tabular">
            {(file.size / 1024).toFixed(1)} KB — click or drop to replace
          </p>
        </div>
      ) : (
        <div>
          <p className="text-sm text-ink-primary">Drop a scorecard or file here</p>
          <p className="mt-1 text-xs text-ink-tertiary">or press Enter / click to browse</p>
        </div>
      )}
    </div>
  );
}
