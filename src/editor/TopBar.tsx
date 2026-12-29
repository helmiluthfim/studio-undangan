import { ChevronLeft, Download, MailCheck, Redo2, Undo2, Users } from 'lucide-react';
import type { SaveStatus } from '../types';

interface TopBarProps {
  projectTitle: string;
  guestCount: number;
  rsvpConfigured: boolean;
  saveStatus: SaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  onBackHome: () => void;
  onOpenGuests: () => void;
  onOpenRsvp: () => void;
  onOpenExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

const SAVE_STATUS_LABELS: Record<SaveStatus, string> = {
  idle: '',
  saving: 'Menyimpan',
  saved: 'Tersimpan',
  error: 'Gagal menyimpan',
};

export function TopBar({
  projectTitle,
  guestCount,
  rsvpConfigured,
  saveStatus,
  canUndo,
  canRedo,
  onBackHome,
  onOpenGuests,
  onOpenRsvp,
  onOpenExport,
  onUndo,
  onRedo,
}: TopBarProps) {
  const statusText = SAVE_STATUS_LABELS[saveStatus];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 bg-white px-2.5 min-[900px]:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Kembali ke daftar proyek"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Proyek</span>
        </button>
        <span className="hidden h-4 w-px bg-zinc-200 sm:block" aria-hidden="true" />
        <span className="hidden shrink-0 whitespace-nowrap text-sm font-semibold tracking-tight text-zinc-900 min-[900px]:inline">
          Studio Undangan
        </span>
        <span
          className="hidden text-xs text-zinc-300 min-[900px]:inline"
          aria-hidden="true"
        >
          /
        </span>
        <span className="truncate text-sm text-zinc-600">{projectTitle}</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {statusText ? (
          <span
            role="status"
            aria-live="polite"
            className={`hidden whitespace-nowrap text-xs lg:inline ${
              saveStatus === 'error' ? 'text-red-700' : 'text-zinc-500'
            }`}
          >
            {statusText}
          </span>
        ) : null}

        <button
          type="button"
          onClick={onOpenGuests}
          title="Daftar tamu & tautan WhatsApp"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap"
        >
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Tamu</span>
          {guestCount > 0 ? (
            <span className="text-[11px] font-normal text-zinc-500">
              {guestCount}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={onOpenRsvp}
          title="Pengaturan RSVP & Google Sheets"
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
            rsvpConfigured
              ? 'border-zinc-300 bg-zinc-50 text-zinc-900 hover:bg-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          <MailCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">RSVP</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          title="Ekspor undangan (ZIP / HTML)"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Ekspor</span>
        </button>

        <span className="hidden h-4 w-px bg-zinc-200 sm:block" aria-hidden="true" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Urungkan (Ctrl+Z)"
            aria-label="Urungkan"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300 disabled:hover:bg-transparent"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Ulangi (Ctrl+Shift+Z)"
            aria-label="Ulangi"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300 disabled:hover:bg-transparent"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
