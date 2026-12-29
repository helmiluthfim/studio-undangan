import { Check, Copy, RefreshCw, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APPS_SCRIPT_CODE, sendRsvpClient } from '../data';
import type { RsvpConfig } from '../types';

interface RsvpModalProps {
  rsvp: RsvpConfig;
  onUpdateRsvp: (patch: Partial<RsvpConfig>, coalesceKey?: string) => void;
  onClose: () => void;
}

interface RemoteWish {
  waktu?: string;
  nama?: string;
  hadir?: string;
  ucapan?: string;
}

export function RsvpModal({ rsvp, onUpdateRsvp, onClose }: RsvpModalProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [testState, setTestState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [checkState, setCheckState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [checkMessage, setCheckMessage] = useState('');
  const [remoteWishes, setRemoteWishes] = useState<RemoteWish[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const trimmedEndpoint = (rsvp.endpoint || '').trim();
  const isUnsafeScheme = /^javascript:/i.test(trimmedEndpoint);
  const isValidExecUrl =
    Boolean(trimmedEndpoint) &&
    !isUnsafeScheme &&
    /^https?:\/\/.+/i.test(trimmedEndpoint);
  const looksLikeExec = /\/exec(\?.*)?$/i.test(trimmedEndpoint);

  const handleCopyCode = () => {
    const done = () => {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(APPS_SCRIPT_CODE)
        .then(done)
        .catch(() => {
          try {
            const ta = document.createElement('textarea');
            ta.value = APPS_SCRIPT_CODE;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            done();
          } catch {
            // abaikan kegagalan clipboard
          }
        });
    }
  };

  const handleSendTest = async () => {
    if (!isValidExecUrl) {
      setTestState('error');
      setTestMessage('Masukkan alamat Web App Google Apps Script (/exec) yang valid terlebih dahulu.');
      return;
    }
    setTestState('sending');
    setTestMessage('Mengirim RSVP tes ke Google Sheets...');
    try {
      await sendRsvpClient(trimmedEndpoint, {
        nama: 'Tes Studio Undangan',
        hadir: 'hadir',
        jumlah: 1,
        ucapan: 'Tes koneksi RSVP dari Studio Undangan.',
        website: '',
      });
      setTestState('success');
      setTestMessage('Berhasil! Baris tes terkirim ke sheet "Tamu".');
    } catch (err) {
      setTestState('error');
      setTestMessage(
        err instanceof Error
          ? `Gagal mengirim tes: ${err.message}`
          : 'Gagal mengirim tes. Periksa izin deployment "Siapa saja".',
      );
    }
  };

  const handleCheckWishes = async () => {
    if (!isValidExecUrl) {
      setCheckState('error');
      setCheckMessage('Masukkan alamat /exec yang valid terlebih dahulu.');
      return;
    }
    setCheckState('loading');
    setCheckMessage('Mengambil daftar ucapan dari Google Sheets...');
    try {
      const res = await fetch(trimmedEndpoint, { method: 'GET' });
      const out = (await res.json()) as { ok?: boolean; ucapan?: RemoteWish[] };
      if (!out.ok || !Array.isArray(out.ucapan)) {
        throw new Error('Respons tidak sesuai format { ok: true, ucapan: [] }');
      }
      setRemoteWishes(out.ucapan);
      setCheckState('success');
      setCheckMessage(`Berhasil memuat ${out.ucapan.length} ucapan dari Google Sheets.`);
    } catch (err) {
      setCheckState('error');
      setCheckMessage(
        err instanceof Error
          ? `Gagal membaca ucapan: ${err.message}`
          : 'Gagal membaca daftar ucapan.',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-6">
          <div>
            <h2 id="rsvp-modal-title" className="text-base font-semibold tracking-tight text-zinc-900">
              Pengaturan RSVP &amp; Google Sheets
            </h2>
            <p className="text-xs text-zinc-500">
              Hubungkan formulir konfirmasi kehadiran langsung ke Google Sheets Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan RSVP"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <section className="space-y-4 rounded-md border border-zinc-200 bg-zinc-50/70 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-semibold text-zinc-900">
                  Aktifkan formulir RSVP
                </span>
                <span className="text-[11px] text-zinc-500">
                  Jika dimatikan, formulir diganti pemberitahuan singkat pada undangan.
                </span>
              </div>
              <input
                type="checkbox"
                checked={rsvp.enabled}
                onChange={(e) => onUpdateRsvp({ enabled: e.target.checked })}
                className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
              />
            </label>

            <div className="space-y-1">
              <label htmlFor="rsvp-endpoint" className="text-xs font-semibold text-zinc-800">
                Alamat Web App Apps Script (/exec)
              </label>
              <input
                id="rsvp-endpoint"
                type="url"
                value={rsvp.endpoint}
                onChange={(e) => onUpdateRsvp({ endpoint: e.target.value }, 'rsvp:endpoint')}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-800 focus:border-zinc-500 focus:outline-none"
              />
              {isUnsafeScheme ? (
                <p className="text-[11px] font-medium text-red-700">
                  Skema javascript: ditolak. Masukkan URL https:// dari Google Apps Script.
                </p>
              ) : trimmedEndpoint && !looksLikeExec ? (
                <p className="text-[11px] text-amber-800">
                  Pastikan URL berakhiran <code>/exec</code> (bukan <code>/dev</code>).
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-zinc-700">
                <span className="font-medium">Maksimal jumlah tamu</span>
                <select
                  value={Math.max(1, Math.min(10, rsvp.maxGuests || 2))}
                  onChange={(e) =>
                    onUpdateRsvp({
                      maxGuests: Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)),
                    })
                  }
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs focus:border-zinc-500 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} orang
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCheckWishes()}
                  disabled={!isValidExecUrl || checkState === 'loading'}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${checkState === 'loading' ? 'animate-spin' : ''}`} />
                  Cek daftar ucapan
                </button>
                <button
                  type="button"
                  onClick={() => void handleSendTest()}
                  disabled={!isValidExecUrl || testState === 'sending'}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {testState === 'sending' ? 'Mengirim...' : 'Kirim tes'}
                </button>
              </div>
            </div>

            {testMessage ? (
              <p
                role="status"
                className={`rounded-md border px-3 py-2 text-xs ${
                  testState === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : testState === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                {testMessage}
              </p>
            ) : null}

            {checkMessage ? (
              <div className="space-y-2">
                <p
                  role="status"
                  className={`rounded-md border px-3 py-2 text-xs ${
                    checkState === 'error'
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : checkState === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-zinc-200 bg-white text-zinc-700'
                  }`}
                >
                  {checkMessage}
                </p>
                {remoteWishes.length > 0 ? (
                  <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-md border border-zinc-200 bg-white p-2.5 text-xs">
                    {remoteWishes.slice(0, 5).map((item, idx) => (
                      <div key={idx} className="border-b border-zinc-100 pb-1.5 last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-zinc-900">{item.nama || 'Tamu'}</span>
                          <span className="text-[11px] text-zinc-500">{item.hadir || '-'}</span>
                        </div>
                        <p className="text-zinc-600">{item.ucapan || ''}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-900">
              Panduan pasang langkah demi langkah
            </h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-zinc-700">
              <li>Buat spreadsheet baru di Google Sheets.</li>
              <li>Buka menu <strong>Ekstensi → Apps Script</strong>.</li>
              <li>Hapus seluruh isi editor bawaan, lalu tempel kode Apps Script di bawah ini.</li>
              <li>Klik <strong>Terapkan → Deployment baru</strong>, pilih jenis <strong>Aplikasi web</strong>.</li>
              <li>Atur <strong>Jalankan sebagai: Saya</strong> dan <strong>Yang memiliki akses: Siapa saja</strong>, lalu klik <strong>Terapkan</strong> dan izinkan akses.</li>
              <li>Salin URL berakhiran <code>/exec</code> yang muncul, tempel di kolom di atas, lalu tekan <strong>Kirim tes</strong>.</li>
            </ol>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-zinc-900">
                Kode Google Apps Script
              </h3>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin kode
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-64 overflow-auto rounded-md border border-zinc-200 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-100">
              <code>{APPS_SCRIPT_CODE}</code>
            </pre>
            <p className="text-[11px] text-zinc-500">
              Di dalam pratinjau editor, pengiriman formulir disimulasikan dan diberi label &ldquo;Mode pratinjau&rdquo;. Setelah diunduh sebagai HTML/CSS/JS, formulir akan mengirim langsung ke Google Sheets.
            </p>
          </section>
        </div>

        <div className="flex shrink-0 items-center justify-end border-t border-zinc-200 bg-zinc-50 px-4 py-2.5 sm:px-6">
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
