export const APPS_SCRIPT_CODE = `const SHEET_NAME = 'Tamu';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return reply({ ok: true }); // kolom jebakan bot
    const nama = clean(d.nama, 80);
    if (!nama) return reply({ ok: false, error: 'Nama wajib diisi' });
    const hadir = ['hadir', 'tidak', 'ragu'].includes(d.hadir) ? d.hadir : 'ragu';
    const jumlah = Math.min(Math.max(parseInt(d.jumlah, 10) || 1, 1), 10);
    getSheet().appendRow([new Date(), nama, hadir, jumlah, clean(d.ucapan, 500), true]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: 'Data tidak dapat diproses' });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const rows = getSheet().getDataRange().getValues().slice(1);
  const ucapan = rows
    .filter((r) => r[5] === true && r[4])
    .slice(-50)
    .reverse()
    .map((r) => ({ waktu: r[0], nama: r[1], hadir: r[2], ucapan: r[4] }));
  return reply({ ok: true, ucapan });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Waktu', 'Nama', 'Hadir', 'Jumlah', 'Ucapan', 'Tampil']);
  }
  return sh;
}

function clean(value, max) {
  const s = String(value || '').trim().slice(0, max);
  return /^[=+\\-@]/.test(s) ? "'" + s : s; // cegah teks menjadi rumus
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export const DEFAULT_WA_TEMPLATE = `Halo {nama},

Kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara {acara} pada {tanggal}.

Informasi lengkap dan konfirmasi kehadiran dapat dibuka melalui tautan berikut:
{tautan}

Terima kasih atas doa dan kehadirannya.`;

export async function sendRsvpClient(
  endpoint: string,
  data: {
    nama: string;
    hadir: 'hadir' | 'tidak' | 'ragu';
    jumlah: number;
    ucapan: string;
    website: string;
  },
): Promise<void> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(data),
  });
  const out = (await res.json()) as { ok?: boolean; error?: string };
  if (!out.ok) {
    throw new Error(out.error || 'Gagal mengirim');
  }
}
