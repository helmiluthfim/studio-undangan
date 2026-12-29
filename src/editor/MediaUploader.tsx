import { Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type MouseEvent } from 'react';
import type { FocalPoint } from '../types';

interface MediaUploaderProps {
  label: string;
  mediaUrl: string;
  focalPoint?: FocalPoint;
  onUpload: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  onChangeFocalPoint?: (point: FocalPoint) => void;
  onRemove?: () => void;
}

export function MediaUploader({
  label,
  mediaUrl,
  focalPoint,
  onUpload,
  onChangeFocalPoint,
  onRemove,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const posX = focalPoint?.x ?? 50;
  const posY = focalPoint?.y ?? 50;

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await onUpload(file);
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePickFocalPoint = (event: MouseEvent<HTMLDivElement>) => {
    if (!onChangeFocalPoint) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }
    const x = Math.max(0, Math.min(100, Math.round(((event.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((event.clientY - rect.top) / rect.height) * 100)));
    onChangeFocalPoint({ x, y });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-600">{label}</span>
        {mediaUrl && onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-red-700"
          >
            <Trash2 className="h-3 w-3" />
            <span>Hapus</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleFile}
        className="hidden"
      />

      {mediaUrl ? (
        <div
          onClick={handlePickFocalPoint}
          title={onChangeFocalPoint ? 'Klik untuk mengatur titik fokus foto' : undefined}
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 ${
            onChangeFocalPoint ? 'cursor-crosshair' : ''
          }`}
        >
          <img
            src={mediaUrl}
            alt={label}
            className="h-full w-full object-cover"
            style={{ objectPosition: `${posX}% ${posY}%` }}
          />
          {onChangeFocalPoint ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-zinc-900/50 shadow"
              style={{ left: `${posX}%`, top: `${posY}%` }}
            />
          ) : null}
        </div>
      ) : null}

      {mediaUrl && onChangeFocalPoint ? (
        <p className="text-[11px] text-zinc-500 tabular-nums">
          Klik foto untuk titik fokus ({posX}%, {posY}%)
        </p>
      ) : null}

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50"
      >
        <Upload className="h-3.5 w-3.5" />
        <span>
          {busy
            ? 'Memproses WebP...'
            : mediaUrl
              ? 'Ganti foto'
              : 'Unggah foto (maks 15 MB)'}
        </span>
      </button>

      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
