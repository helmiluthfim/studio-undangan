import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  MessageCircle,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { DEFAULT_WA_TEMPLATE } from '../data';
import type { GuestItem, InvitationProject, ProjectMeta } from '../types';
import {
  buildGuestLink,
  buildWaMessage,
  buildWaShareUrl,
  downloadGuestsCsv,
  getProjectDateLabel,
  normalizePhone,
  parseGuestLines,
  validateGuests,
} from './guestUtils';

interface GuestsModalProps {
  project: InvitationProject;
  onUpdateMeta: (patch: Partial<ProjectMeta>, coalesceKey?: string) => void;
  onSetGuests: (guests: GuestItem[]) => void;
  onClose: () => void;
}

const TEMPLATE_VARS = ['{nama}', '{tautan}', '{acara}', '{tanggal}'] as const;

export function GuestsModal({
  project,
  onUpdateMeta,
  onSetGuests,
  onClose,
}: GuestsModalProps) {
  const [pasteText, setPasteText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [waTemplate, setWaTemplate] = useState(DEFAULT_WA_TEMPLATE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const guests = project.guests;
  const siteUrl = project.meta.siteUrl || '';
  const eventTitle = project.meta.title;
  const eventDate = useMemo(() => getProjectDateLabel(project), [project]);
  const validationMap = useMemo(() => validateGuests(guests), [guests]);

  const stats = useMemo(() => {
    let duplicates = 0;
    let invalidPhones = 0;
    for (const g of guests) {
      const issue = validationMap[g.id];
      if (issue?.isDuplicate) duplicates += 1;
      if (issue?.isInvalidPhone) invalidPhones += 1;
    }
    return { total: guests.length, duplicates, invalidPhones };
  }, [guests, validationMap]);

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q),
    );
  }, [guests, searchQuery]);

  const previewSample = useMemo(() => {
    const first = guests[0];
    const sampleName = first?.name || 'Budi Santoso';
    const sampleLink = buildGuestLink(siteUrl, sampleName);
    return buildWaMessage(waTemplate, {
      nama: sampleName,
      tautan: sampleLink,
      acara: eventTitle,
      tanggal: eventDate || 'Tanggal Acara',
    });
  }, [guests, siteUrl, waTemplate, eventTitle, eventDate]);

  const isSiteUrlUnsafe = /^javascript:/i.test(siteUrl.trim());

  const handleCopyText = (id: string, text: string) => {
    const markCopied = () => {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(markCopied)
        .catch(() => {
          try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            markCopied();
          } catch {
            // abaikan kegagalan clipboard
          }
        });
    }
  };

  const handleAddFromText = (mode: 'append' | 'replace') => {
    const parsed = parseGuestLines(pasteText);
    if (parsed.length === 0) {
      setImportFeedback('Tidak ada baris tamu yang terbaca. Gunakan format: Nama, Nomor, Kelompok');
      return;
    }
    const next = mode === 'replace' ? parsed : [...guests, ...parsed];
    onSetGuests(next);
    setPasteText('');
    setImportFeedback(
      mode === 'replace'
        ? `Daftar tamu diganti dengan ${parsed.length} baris.`
        : `${parsed.length} tamu berhasil ditambahkan. Nomor 08 otomatis diubah ke 628.`,
    );
  };

  const handleCsvUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImportFeedback('Ukuran file CSV terlalu besar (maksimal 5 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseGuestLines(content);
      if (parsed.length === 0) {
        setImportFeedback('File CSV kosong atau tidak memiliki baris tamu yang valid.');
        return;
      }
      onSetGuests([...guests, ...parsed]);
      setImportFeedback(`${parsed.length} tamu diimpor dari "${file.name}".`);
    };
    reader.onerror = () => {
      setImportFeedback('Gagal membaca file CSV.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleAddBlankRow = () => {
    const newGuest: GuestItem = {
      id: `gst_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name: '',
      phone: '',
      group: '',
    };
    onSetGuests([newGuest, ...guests]);
  };

  const handleUpdateGuest = (id: string, patch: Partial<GuestItem>) => {
    onSetGuests(
      guests.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  };

  const handleDeleteGuest = (id: string) => {
    onSetGuests(guests.filter((g) => g.id !== id));
  };

  const handleNormalizeAll = () => {
    onSetGuests(
      guests.map((g) => ({
        ...g,
        phone: normalizePhone(g.phone),
      })),
    );
    setImportFeedback('Semua nomor telepon telah dirapikan ke format 628...');
  };

  const handleExportCsv = () => {
    downloadGuestsCsv(
      guests,
      siteUrl,
      waTemplate,
      eventTitle,
      eventDate || 'Tanggal Acara',
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guests-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h2 id="guests-modal-title" className="text-base font-semibold tracking-tight text-zinc-900">
              Daftar Tamu &amp; Tautan WhatsApp
            </h2>
            <p className="truncate text-xs text-zinc-500">
              {stats.total} tamu tersimpan
              {stats.duplicates > 0 ? ` · ${stats.duplicates} ganda` : ''}
              {stats.invalidPhones > 0 ? ` · ${stats.invalidPhones} nomor perlu dicek` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={guests.length === 0}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel tamu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="guest-paste" className="text-xs font-semibold text-zinc-800">
                  Tempel daftar tamu atau unggah CSV
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  <Upload className="h-3 w-3" />
                  Unggah CSV
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv,text/plain"
                  className="hidden"
                  onChange={handleCsvUpload}
                />
              </div>
              <textarea
                id="guest-paste"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={4}
                placeholder={'Budi Santoso, 081234567890, Keluarga\nSiti Aminah, 085612341234, Rekan Kerja'}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddFromText('append')}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambahkan
                </button>
                <button
                  type="button"
                  onClick={() => handleAddFromText('replace')}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  Ganti semua
                </button>
                <span className="text-[11px] text-zinc-500">
                  Format: Nama, Nomor, Kelompok (08 otomatis jadi 628)
                </span>
              </div>
              {importFeedback ? (
                <p className="text-xs text-zinc-700" role="status">
                  {importFeedback}
                </p>
              ) : null}
            </section>

            <section className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5">
              <div className="space-y-1">
                <label htmlFor="guest-site-url" className="text-xs font-semibold text-zinc-800">
                  Alamat situs undangan (dasar tautan ?to=)
                </label>
                <input
                  id="guest-site-url"
                  type="url"
                  value={siteUrl}
                  onChange={(e) => onUpdateMeta({ siteUrl: e.target.value }, 'meta:siteUrl')}
                  placeholder="https://undangan-anda.com/"
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-800 focus:border-zinc-500 focus:outline-none"
                />
                {isSiteUrlUnsafe ? (
                  <p className="text-[11px] font-medium text-red-700">
                    Skema javascript: tidak diperbolehkan. Gunakan https://.
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="wa-template" className="text-xs font-semibold text-zinc-800">
                    Templat pesan WhatsApp
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {TEMPLATE_VARS.map((token) => (
                      <button
                        key={token}
                        type="button"
                        onClick={() => setWaTemplate((prev) => `${prev}${prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' '}${token}`)}
                        className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 hover:bg-zinc-100"
                      >
                        {token}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  id="wa-template"
                  value={waTemplate}
                  onChange={(e) => setWaTemplate(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-800 focus:border-zinc-500 focus:outline-none"
                />
                <details className="text-[11px] text-zinc-600">
                  <summary className="cursor-pointer font-medium text-zinc-700 hover:text-zinc-900">
                    Lihat contoh pesan untuk {guests[0]?.name || 'Budi Santoso'}
                  </summary>
                  <pre className="mt-1.5 whitespace-pre-wrap rounded border border-zinc-200 bg-white p-2 font-sans text-[11px] leading-relaxed text-zinc-700">
                    {previewSample}
                  </pre>
                </details>
              </div>
            </section>
          </div>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  aria-label="Cari tamu"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, nomor, atau kelompok..."
                  className="w-56 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 focus:border-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddBlankRow}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah 1 tamu
                </button>
                {guests.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleNormalizeAll}
                    className="inline-flex min-h-[30px] items-center rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Rapikan 08 → 628
                  </button>
                ) : null}
              </div>

              {guests.length > 0 ? (
                confirmClearAll ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-red-700">Hapus semua tamu?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onSetGuests([]);
                        setConfirmClearAll(false);
                      }}
                      className="rounded bg-red-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-700"
                    >
                      Ya, hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="rounded border border-zinc-300 px-2 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="text-xs text-zinc-500 hover:text-red-700"
                  >
                    Hapus semua
                  </button>
                )
              ) : null}
            </div>

            {stats.duplicates > 0 || stats.invalidPhones > 0 ? (
              <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>
                  Ditemukan{' '}
                  {stats.duplicates > 0 ? `${stats.duplicates} baris ganda` : ''}
                  {stats.duplicates > 0 && stats.invalidPhones > 0 ? ' dan ' : ''}
                  {stats.invalidPhones > 0 ? `${stats.invalidPhones} nomor tidak valid` : ''}.
                  Periksa baris bertanda kuning di bawah.
                </span>
              </div>
            ) : null}

            {filteredGuests.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-300 px-4 py-8 text-center text-xs text-zinc-500">
                {guests.length === 0
                  ? 'Belum ada tamu. Tempel daftar di atas, unggah CSV, atau klik "Tambah 1 tamu".'
                  : 'Tidak ada tamu yang cocok dengan kata kunci pencarian.'}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border border-zinc-200">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold text-zinc-600">
                    <tr>
                      <th className="px-3 py-2">Nama</th>
                      <th className="px-3 py-2">Nomor WA</th>
                      <th className="px-3 py-2">Kelompok</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredGuests.map((guest) => {
                      const issue = validationMap[guest.id];
                      const hasIssue = Boolean(issue?.isDuplicate || issue?.isInvalidPhone);
                      const guestLink = buildGuestLink(siteUrl, guest.name || 'Tamu');
                      const waMsg = buildWaMessage(waTemplate, {
                        nama: guest.name || 'Tamu',
                        tautan: guestLink,
                        acara: eventTitle,
                        tanggal: eventDate || 'Tanggal Acara',
                      });
                      const waHref = buildWaShareUrl(guest.phone, waMsg);
                      const isCopied = copiedId === guest.id;

                      return (
                        <tr
                          key={guest.id}
                          className={hasIssue ? 'bg-amber-50/60' : 'bg-white'}
                        >
                          <td className="px-2.5 py-2">
                            <input
                              type="text"
                              aria-label="Nama tamu"
                              value={guest.name}
                              onChange={(e) => handleUpdateGuest(guest.id, { name: e.target.value })}
                              placeholder="Nama tamu"
                              className="w-full rounded border border-zinc-200 bg-white px-2 py-1 text-xs focus:border-zinc-500 focus:outline-none"
                            />
                          </td>
                          <td className="px-2.5 py-2">
                            <input
                              type="text"
                              aria-label="Nomor WhatsApp tamu"
                              value={guest.phone}
                              onChange={(e) => handleUpdateGuest(guest.id, { phone: e.target.value })}
                              onBlur={(e) =>
                                handleUpdateGuest(guest.id, {
                                  phone: normalizePhone(e.target.value),
                                })
                              }
                              placeholder="6281234567890"
                              className="w-36 rounded border border-zinc-200 bg-white px-2 py-1 font-mono text-[11px] focus:border-zinc-500 focus:outline-none"
                            />
                          </td>
                          <td className="px-2.5 py-2">
                            <input
                              type="text"
                              aria-label="Kelompok tamu"
                              value={guest.group}
                              onChange={(e) => handleUpdateGuest(guest.id, { group: e.target.value })}
                              placeholder="Keluarga"
                              className="w-28 rounded border border-zinc-200 bg-white px-2 py-1 text-xs focus:border-zinc-500 focus:outline-none"
                            />
                          </td>
                          <td className="px-2.5 py-2">
                            {hasIssue ? (
                              <span className="inline-block rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                                {issue?.reason}
                              </span>
                            ) : (
                              <span className="text-[11px] text-zinc-500">Siap</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyText(guest.id, guestLink)}
                                disabled={!guest.name.trim()}
                                title={guestLink}
                                className="inline-flex items-center gap-1 rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-700" />
                                    Tersalin
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Salin tautan
                                  </>
                                )}
                              </button>
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Kirim undangan WhatsApp ke ${guest.name || 'tamu'}`}
                                className="inline-flex items-center gap-1 rounded border border-emerald-700 bg-emerald-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-800"
                              >
                                <MessageCircle className="h-3 w-3" />
                                WA
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteGuest(guest.id)}
                                aria-label={`Hapus ${guest.name || 'tamu'}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-400 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-zinc-200 bg-zinc-50 px-4 py-2.5 sm:px-6">
          <p className="text-[11px] text-zinc-500">
            Perubahan daftar tamu tersimpan otomatis ke proyek Anda.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[34px] rounded-md bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
