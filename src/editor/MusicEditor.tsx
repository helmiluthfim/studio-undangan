import { Music, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import type { ProjectMusic } from '../types';

interface MusicEditorProps {
  music: ProjectMusic;
  mediaUrls: Record<string, string>;
  onUploadMusic: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  onUpdateMusic: (patch: Partial<ProjectMusic>) => void;
  onRemoveMusic: () => void;
}

export function MusicEditor({
  music,
  mediaUrls,
  onUploadMusic,
  onUpdateMusic,
  onRemoveMusic,
}: MusicEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioUrl = music.mediaId ? mediaUrls[music.mediaId] ?? '' : '';

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await onUploadMusic(file);
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
          <Music className="h-3.5 w-3.5 text-zinc-500" />
          <span>Musik latar (MP3)</span>
        </span>
        {music.mediaId ? (
          <button
            type="button"
            onClick={onRemoveMusic}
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
        accept="audio/mpeg,audio/mp3,.mp3"
        onChange={handleFile}
        className="hidden"
      />

      {audioUrl ? (
        <audio controls src={audioUrl} className="h-9 w-full" />
      ) : music.mediaId ? (
        <p className="text-[11px] text-zinc-500">
          Belum ada berkas MP3 tersimpan untuk lagu ini.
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
          {busy ? 'Memeriksa file...' : audioUrl ? 'Ganti MP3' : 'Unggah MP3 (maks 8 MB)'}
        </span>
      </button>

      <div className="space-y-2 pt-1">
        <label className="flex items-center justify-between text-xs text-zinc-600">
          <span>Putar berulang</span>
          <input
            type="checkbox"
            checked={music.loop}
            onChange={(e) => onUpdateMusic({ loop: e.target.checked })}
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
          />
        </label>
        <label className="block">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Volume</span>
            <span className="tabular-nums">{Math.round(music.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={music.volume}
            onChange={(e) => onUpdateMusic({ volume: Number(e.target.value) })}
            className="mt-1 w-full accent-zinc-900"
          />
        </label>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
