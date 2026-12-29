import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Download,
  FileArchive,
  FileCode2,
  FileJson,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildProjectSlug,
  buildSingleFileHtml,
  buildZip,
  downloadBlob,
  estimateExportSizes,
  exportProjectJsonFile,
  formatBytes,
  runExportChecklist,
  type BuildExportResult,
  type ExportCheckItem,
} from '../exporter';
import { extractLogicalMediaId, getMediaByProject } from '../storage';
import type { InvitationProject, ProjectMeta } from '../types';

interface ExportModalProps {
  project: InvitationProject;
  onUpdateMeta: (patch: Partial<ProjectMeta>, coalesceKey?: string) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenRsvp: () => void;
  onOpenGuests: () => void;
  onClose: () => void;
}

type ExportFormat = 'zip' | 'single-html';

export function ExportModal({
  project,
  onUpdateMeta,
  onJumpToSection,
  onOpenRsvp,
  onOpenGuests,
  onClose,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('zip');
  const [mediaBlobs, setMediaBlobs] = useState<Record<string, Blob>>({});
  const [loadingMedia, setLoadingMedia] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BuildExportResult | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingMedia(true);
    getMediaByProject(project.id)
      .then((records) => {
        if (!active) return;
        const map: Record<string, Blob> = {};
        for (const rec of records) {
          map[extractLogicalMediaId(project.id, rec.id)] = rec.blob;
        }
        setMediaBlobs(map);
      })
      .catch(() => {
        if (active) setMediaBlobs({});
      })
      .finally(() => {
        if (active) setLoadingMedia(false);
      });
    return () => {
      active = false;
    };
  }, [project.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const mediaSizes = useMemo(() => {
    const map: Record<string, number> = {};
    for (const [id, blob] of Object.entries(mediaBlobs)) {
      map[id] = blob.size;
    }
    return map;
  }, [mediaBlobs]);

  const checklist = useMemo(
    () => runExportChecklist(project, mediaSizes),
    [project, mediaSizes],
  );
  const sizeEstimate = useMemo(
    () => estimateExportSizes(project, mediaSizes),
    [project, mediaSizes],
  );

  const blockers = checklist.filter(
    (item) =>
      item.level === 'error' &&
      item.blocksZip &&
      (format === 'zip' || item.id !== 'siteUrl'),
  );
  const canExport = !loadingMedia && !exporting && blockers.length === 0;
  const siteUrl = project.meta.siteUrl || '';
  const isSiteUrlHttps = /^https:\/\/.+/i.test(siteUrl.trim());
  const slug = buildProjectSlug(project.meta.title);

  const handleRowAction = (item: ExportCheckItem) => {
    if (item.targetModal === 'rsvp') {
      onClose();
      onOpenRsvp();
      return;
    }
    if (item.targetModal === 'guests') {
      onClose();
      onOpenGuests();
      return;
    }
    if (item.targetSectionId) {
      onClose();
      onJumpToSection(item.targetSectionId);
    }
  };

  const handleExport = async () => {
    setErrorMsg(null);
    setResult(null);
    setExporting(true);
    try {
      const built =
        format === 'zip'
          ? await buildZip(project, mediaBlobs)
          : await buildSingleFileHtml(project, mediaBlobs);
      downloadBlob(built.blob, built.filename);
      setResult(built);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyiapkan file ekspor.',
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-6">
          <div>
            <h2 id="export-modal-title" className="text-base font-semibold tracking-tight text-zinc-900">
              Ekspor Undangan
            </h2>
            <p className="text-xs text-zinc-500">
              Hasil ekspor berupa HTML, CSS, dan JavaScript murni tanpa pustaka tambahan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel ekspor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {/* Pilihan format ekspor */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-zinc-800">Pilih bentuk ekspor</h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setFormat('zip');
                  setResult(null);
                  setErrorMsg(null);
                }}
                className={`flex items-start gap-2.5 rounded-md border p-3 text-left transition-colors ${
                  format === 'zip'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-200 bg-white hover:bg-zinc-50'
                }`}
              >
                <FileArchive className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800" />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-900">
                    Paket ZIP (Rekomendasi)
                  </span>
                  <span className="block text-[11px] leading-snug text-zinc-500">
                    {slug}.zip berisi index.html, style.css, script.js, assets/, acara.ics, PANDUAN.txt.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormat('single-html');
                  setResult(null);
                  setErrorMsg(null);
                }}
                className={`flex items-start gap-2.5 rounded-md border p-3 text-left transition-colors ${
                  format === 'single-html'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-200 bg-white hover:bg-zinc-50'
                }`}
              >
                <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800" />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-900">
                    Satu file HTML
                  </span>
                  <span className="block text-[11px] leading-snug text-zinc-500">
                    {slug}.html dengan semua aset tertanam. Cocok untuk undangan kecil atau uji cepat.
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* Isian cepat siteUrl untuk og:image */}
          <section className="space-y-1.5 rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5">
            <label htmlFor="export-site-url" className="block text-xs font-semibold text-zinc-800">
              Alamat situs lengkap (og:image WhatsApp)
            </label>
            <input
              id="export-site-url"
              type="url"
              value={siteUrl}
              onChange={(e) => onUpdateMeta({ siteUrl: e.target.value }, 'meta:siteUrl')}
              placeholder="https://undangan-anda.netlify.app/"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-800 focus:border-zinc-500 focus:outline-none"
            />
            <p className={`text-[11px] ${isSiteUrlHttps ? 'text-emerald-800' : 'text-zinc-500'}`}>
              {isSiteUrlHttps
                ? 'Kartu pratinjau og:image akan mengarah ke alamat lengkap https://.../assets/img/share.jpg.'
                : 'Wajib diawali https:// untuk ekspor ZIP agar pratinjau tautan di WhatsApp menampilkan gambar share.jpg.'}
            </p>
          </section>

          {/* Daftar pemeriksaan */}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-zinc-800">
                Daftar pemeriksaan sebelum ekspor
              </h3>
              <span className="text-[11px] text-zinc-500">
                Estimasi tanpa musik: {formatBytes(sizeEstimate.withoutMusicBytes)}
              </span>
            </div>

            <div className="divide-y divide-zinc-200 overflow-hidden rounded-md border border-zinc-200 bg-white">
              {checklist.map((item) => {
                const isInteractive = Boolean(item.targetSectionId || item.targetModal);
                const Icon =
                  item.level === 'error'
                    ? XCircle
                    : item.level === 'warning'
                      ? AlertTriangle
                      : CheckCircle2;
                const iconColor =
                  item.level === 'error'
                    ? 'text-red-600'
                    : item.level === 'warning'
                      ? 'text-amber-600'
                      : 'text-emerald-600';

                const content = (
                  <>
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                    <div className="min-w-0 flex-1 text-left">
                      <span className="block text-xs font-medium text-zinc-900">
                        {item.title}
                      </span>
                      <span className="block text-[11px] leading-snug text-zinc-500">
                        {item.detail}
                      </span>
                    </div>
                    {isInteractive ? (
                      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />
                    ) : null}
                  </>
                );

                return isInteractive ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleRowAction(item)}
                    className="flex w-full items-start gap-2.5 px-3 py-2.5 transition-colors hover:bg-zinc-50"
                  >
                    {content}
                  </button>
                ) : (
                  <div key={item.id} className="flex items-start gap-2.5 px-3 py-2.5">
                    {content}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Pesan galat / hasil */}
          {errorMsg ? (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800"
            >
              {errorMsg}
            </div>
          ) : null}

          {result ? (
            <div
              role="status"
              className="space-y-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-950"
            >
              <p className="font-semibold">
                Berhasil diunduh: {result.filename} ({formatBytes(result.blob.size)})
              </p>
              <p className="text-[11px] text-emerald-900/80">
                Ukuran halaman tanpa musik: {formatBytes(result.withoutMusicBytes)} · File tersusun rapi tanpa daftar tamu dan nomor telepon.
              </p>
              {result.fileList.length > 1 ? (
                <details className="text-[11px] text-emerald-900">
                  <summary className="cursor-pointer font-medium">
                    Lihat {result.fileList.length} file di dalam ZIP
                  </summary>
                  <ul className="mt-1.5 grid grid-cols-1 gap-0.5 pl-4 font-mono text-[10px] sm:grid-cols-2">
                    {result.fileList.map((file) => (
                      <li key={file} className="list-disc">
                        {file}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          ) : null}

          {/* Unduh proyek JSON terpisah */}
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-800">
                Cadangan proyek JSON (terpisah)
              </p>
              <p className="text-[11px] text-zinc-500">
                Berisi seluruh data termasuk daftar tamu dan nomor telepon. Simpan secara pribadi, jangan diunggah ke hosting.
              </p>
            </div>
            <button
              type="button"
              onClick={() => exportProjectJsonFile(project)}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
            >
              <FileJson className="h-3.5 w-3.5" />
              Unduh JSON
            </button>
          </section>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-4 py-3 sm:px-6">
          <p className="text-[11px] text-zinc-500">
            {blockers.length > 0
              ? `Lengkapi ${blockers.length} item wajib di atas untuk melanjutkan.`
              : 'Siap diunduh. Semua teks aman & meta noindex aktif.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] rounded-md border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={!canExport}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting
                ? 'Menyiapkan...'
                : format === 'zip'
                  ? 'Unduh ZIP'
                  : 'Unduh HTML'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
