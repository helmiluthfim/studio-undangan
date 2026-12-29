import { Copy, Download, Plus, Trash2, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { downloadProjectJson } from '../exporter';
import {
  EVENT_TYPE_LABELS,
  type EventType,
  type InvitationProject,
} from '../types';

interface HomePageProps {
  projects: InvitationProject[];
  loading: boolean;
  onOpenProject: (id: string) => void;
  onCreateProject: (eventType: EventType, customTitle?: string) => Promise<void>;
  onDuplicateProject: (id: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onImportJson: (
    rawJson: string,
  ) => Promise<{ ok: true; project: InvitationProject } | { ok: false; error: string }>;
}

const EVENT_TYPES: ReadonlyArray<EventType> = [
  'wedding',
  'birthday',
  'aqiqah',
  'khitanan',
  'graduation',
  'corporate',
];

export function HomePage({
  projects,
  loading,
  onOpenProject,
  onCreateProject,
  onDuplicateProject,
  onDeleteProject,
  onImportJson,
}: HomePageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<EventType>('wedding');
  const [newTitle, setNewTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleImportClick = () => {
    setFeedback(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const result = await onImportJson(text);
      if (result.ok) {
        setFeedback({
          kind: 'success',
          text: `Proyek "${result.project.meta.title}" berhasil diimpor.`,
        });
      } else {
        setFeedback({
          kind: 'error',
          text: result.error,
        });
      }
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Gagal membaca berkas JSON. Silakan coba lagi.',
      });
    }
  };

  const handleCreateSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await onCreateProject(selectedType, newTitle);
      setNewTitle('');
      setCreateOpen(false);
      setFeedback(null);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    await onDeleteProject(id);
    setConfirmDeleteId(null);
    setFeedback({
      kind: 'success',
      text: 'Proyek berhasil dihapus dari penyimpanan peramban.',
    });
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-zinc-100 text-zinc-900">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 min-[900px]:px-6">
        <span className="shrink-0 whitespace-nowrap text-[15px] font-semibold tracking-tight text-zinc-900">
          Studio Undangan
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleImportClick}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>Impor JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Buat Proyek</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6 min-[900px]:px-8 min-[900px]:py-8">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-4">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
              Proyek Anda
            </h1>
            <p className="text-xs text-zinc-500 tabular-nums">
              {projects.length} proyek · Tersimpan di peramban
            </p>
          </div>

          {feedback ? (
            <div
              role="status"
              className={`mb-5 flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-sm ${
                feedback.kind === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                aria-label="Tutup pesan"
                onClick={() => setFeedback(null)}
                className="shrink-0 rounded p-1 hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-lg border border-zinc-200 bg-white"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-200 bg-white px-6 py-16 text-center">
              <p className="text-sm font-medium text-zinc-900">Belum ada proyek</p>
              <p className="mt-1 text-xs text-zinc-500">
                Buat undangan baru dari contoh acara atau impor berkas JSON.
              </p>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Buat Proyek Pertama</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const { primary, accent, bg } = project.theme.colors;
                const isConfirming = confirmDeleteId === project.id;
                const coverSection = project.sections.find((s) => s.type === 'cover');
                const previewTitle =
                  coverSection?.content.heading || project.meta.title;

                return (
                  <article
                    key={project.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="group relative flex h-36 w-full flex-col items-center justify-center px-5 text-center transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900"
                      style={{
                        backgroundImage: `linear-gradient(145deg, ${primary} 0%, ${accent} 100%)`,
                      }}
                    >
                      <span
                        className="text-[11px] font-medium tracking-[0.14em] text-white/80 uppercase"
                      >
                        {EVENT_TYPE_LABELS[project.eventType]}
                      </span>
                      <span
                        className="mt-1.5 line-clamp-2 text-xl font-medium text-white"
                        style={{ fontFamily: `"${project.theme.fonts.heading}", Georgia, serif` }}
                      >
                        {previewTitle}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-3 h-1 w-8 rounded-full opacity-75"
                        style={{ backgroundColor: bg }}
                      />
                    </button>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span>{EVENT_TYPE_LABELS[project.eventType]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {project.sections.length} bagian
                        </span>
                      </div>
                      <h2 className="mt-1.5 truncate text-[15px] font-semibold text-zinc-900">
                        {project.meta.title}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {project.meta.description || 'Belum ada keterangan tanggal'}
                      </p>

                      <div className="mt-auto pt-4">
                        {isConfirming ? (
                          <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                            <span className="text-xs text-zinc-600">Hapus proyek ini?</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleConfirmDelete(project.id)}
                                className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                            <button
                              type="button"
                              onClick={() => onOpenProject(project.id)}
                              className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap shrink-0"
                            >
                              Buka
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                title="Gandakan proyek"
                                aria-label={`Gandakan ${project.meta.title}`}
                                onClick={() => void onDuplicateProject(project.id)}
                                className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                title="Ekspor JSON"
                                aria-label={`Ekspor JSON ${project.meta.title}`}
                                onClick={() => downloadProjectJson(project)}
                                className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                title="Hapus proyek"
                                aria-label={`Hapus ${project.meta.title}`}
                                onClick={() => setConfirmDeleteId(project.id)}
                                className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {createOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-project-title"
                  className="text-base font-semibold text-zinc-900"
                >
                  Buat Proyek Baru
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Pilih jenis acara sebagai titik awal undangan Anda.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setCreateOpen(false)}
                className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              {EVENT_TYPES.map((type) => {
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    {EVENT_TYPE_LABELS[type]}
                  </button>
                );
              })}
            </div>

            <label className="mt-5 block">
              <span className="text-xs font-medium text-zinc-700">
                Judul proyek (opsional)
              </span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Pernikahan Sinta & Ardi"
                className="mt-1.5 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
              />
            </label>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-md border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                {busy ? 'Membuat...' : 'Buat'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
