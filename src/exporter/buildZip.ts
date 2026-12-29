import JSZip from 'jszip';
import {
  buildExternalInvitationHtml,
  buildInvitationDocument,
  renderInvitation,
} from '../renderer';
import type { InvitationProject } from '../types';
import { buildCalendarIcs } from './ics';
import { collectUsedMedia } from './mediaCollector';
import { buildFaviconSvg, ensureExportWebp, generateShareJpg } from './shareImage';
import { runExportChecklist } from './validate';

export interface BuildExportResult {
  blob: Blob;
  filename: string;
  fileList: string[];
  totalBytes: number;
  withoutMusicBytes: number;
}

export function buildProjectSlug(title: string): string {
  const cleaned = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned ? `undangan-${cleaned}` : 'undangan-digital';
}

/**
 * Pastikan daftar tamu & nomor telepon tidak pernah masuk ke mesin render maupun file ekspor.
 */
export function sanitizeProjectForExport(project: InvitationProject): InvitationProject {
  return {
    ...project,
    guests: [],
  };
}

function buildAbsoluteOgImageUrl(siteUrl: string): string {
  const trimmed = siteUrl.trim();
  if (!/^https:\/\/.+/i.test(trimmed)) {
    return '';
  }
  try {
    return new URL('assets/img/share.jpg', trimmed.endsWith('/') ? trimmed : `${trimmed}/`).href;
  } catch {
    return '';
  }
}

export function buildPanduanText(project: InvitationProject): string {
  const title = project.meta.title || 'Undangan Digital';
  const siteUrl = project.meta.siteUrl.trim() || 'https://alamat-situs-anda.com/';
  return `PANDUAN PEMASANGAN — ${title}
========================================

1. ISI PAKET EKSPOR
   - index.html      : Halaman utama undangan (bisa dibuka langsung dengan klik dua kali).
   - style.css       : Gaya, tema, dan animasi yang dipakai undangan ini.
   - script.js       : Logika interaksi (sampul, animasi, hitung mundur, galeri, RSVP).
   - assets/img/     : Seluruh foto teroptimalkan (WebP) dan share.jpg (1200 x 630).
   - assets/audio/   : Musik latar (jika ditambahkan).
   - assets/icons/   : Ikon tab peramban (favicon.svg).
   - acara.ics       : File kalender dalam zona waktu UTC.
   - PANDUAN.txt     : Dokumen panduan ini.

2. CARA MEMASANG DI HOSTING GRATIS
   Opsi A — Netlify Drop (paling mudah):
   - Buka https://app.netlify.com/drop
   - Seret folder hasil ekstrak ZIP ini ke kotak unggahan.
   - Setelah selesai, salin alamat https://... yang diberikan.

   Opsi B — Vercel / Cloudflare Pages / GitHub Pages:
   - Unggah seluruh isi folder (index.html berada di paling luar) ke repositori Anda.
   - Aktifkan deploy statis tanpa perintah build.

3. MENYAPA NAMA TAMU (?to=)
   Tambahkan parameter ?to=Nama+Tamu di belakang alamat situs:
   Contoh: ${siteUrl}?to=Budi%20Santoso

4. MENGATUR RSVP GOOGLE SHEETS
   - Buka Google Sheets baru, pilih Ekstensi > Apps Script.
   - Tempel kode Apps Script dari tombol "RSVP" di editor Studio Undangan.
   - Klik Terapkan > Deployment baru > Aplikasi web.
   - Jalankan sebagai: Saya, Yang memiliki akses: Siapa saja.
   - Salin URL /exec lalu tempel di menu RSVP sebelum mengekspor ulang ZIP.

5. PRIVASI & KEAMANAN
   - Daftar tamu dan nomor telepon TIDAK disertakan di dalam paket ZIP ini.
   - File ini sudah dilengkapi <meta name="robots" content="noindex"> agar tidak mudah
     muncul di mesin pencari.
   - Simpan file proyek JSON secara pribadi untuk cadangan atau pengeditan ulang.
`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Gagal membaca aset'));
    reader.readAsDataURL(blob);
  });
}

function utf8ToDataUrl(text: string, mimeType: string): string {
  return `data:${mimeType};charset=utf-8,${encodeURIComponent(text)}`;
}

/**
 * Membangun paket ZIP siap unggah: index.html, style.css, script.js, assets/, acara.ics, PANDUAN.txt.
 */
export async function buildZip(
  project: InvitationProject,
  mediaBlobs: Record<string, Blob>,
): Promise<BuildExportResult> {
  const safeProject = sanitizeProjectForExport(project);

  // 1. Validasi data wajib
  const mediaSizes: Record<string, number> = {};
  for (const [id, blob] of Object.entries(mediaBlobs)) {
    mediaSizes[id] = blob.size;
  }
  const checklist = runExportChecklist(safeProject, mediaSizes);
  const blocker = checklist.find((item) => item.blocksZip && item.level === 'error');
  if (blocker) {
    throw new Error(`${blocker.title}: ${blocker.detail}`);
  }

  // 2. Kumpulkan hanya mediaId yang benar-benar dipakai
  const collected = collectUsedMedia(safeProject);
  const zip = new JSZip();
  const fileList: string[] = [];
  let audioBytes = 0;
  let withoutMusicBytes = 0;

  // 3. Perkecil foto ke WebP 1600px mutu 0,8 & siapkan share.jpg 1200x630
  for (const entry of collected.entries) {
    const sourceBlob = mediaBlobs[entry.mediaId];
    if (!sourceBlob) continue;
    if (entry.kind === 'image') {
      const optimized = await ensureExportWebp(sourceBlob);
      zip.file(entry.zipPath, optimized);
      fileList.push(entry.zipPath);
      withoutMusicBytes += optimized.size;
    } else {
      zip.file(entry.zipPath, sourceBlob);
      fileList.push(entry.zipPath);
      audioBytes += sourceBlob.size;
    }
  }

  const primaryBlob = collected.primaryImageId ? mediaBlobs[collected.primaryImageId] : null;
  const shareBlob = await generateShareJpg(safeProject, primaryBlob);
  if (shareBlob) {
    zip.file('assets/img/share.jpg', shareBlob);
    fileList.push('assets/img/share.jpg');
    withoutMusicBytes += shareBlob.size;
  }

  const faviconSvg = buildFaviconSvg(safeProject);
  zip.file('assets/icons/favicon.svg', faviconSvg);
  fileList.push('assets/icons/favicon.svg');
  withoutMusicBytes += new Blob([faviconSvg]).size;

  // 4. Render undangan dengan mode export & peta path relatif
  const rendered = renderInvitation(safeProject, {
    mode: 'export',
    assetUrl: (mediaId) => collected.pathById[mediaId] ?? '',
  });

  const ogImageUrl = shareBlob ? buildAbsoluteOgImageUrl(safeProject.meta.siteUrl) : '';
  const html = buildExternalInvitationHtml(rendered, {
    title: safeProject.meta.title,
    description: safeProject.meta.description || safeProject.meta.title,
    siteUrl: safeProject.meta.siteUrl,
    ogImage: ogImageUrl,
    faviconHref: './assets/icons/favicon.svg',
    fonts: [safeProject.theme.fonts.heading, safeProject.theme.fonts.body],
  });

  zip.file('index.html', html);
  zip.file('style.css', `${rendered.css}\n`);
  zip.file('script.js', `${rendered.js}\n`);
  fileList.push('index.html', 'style.css', 'script.js');
  withoutMusicBytes += new Blob([html, rendered.css, rendered.js]).size;

  // 5. Buat acara.ics (UTC) & PANDUAN.txt
  const ics = buildCalendarIcs(safeProject);
  zip.file('acara.ics', ics);
  const panduan = buildPanduanText(safeProject);
  zip.file('PANDUAN.txt', panduan);
  fileList.push('acara.ics', 'PANDUAN.txt');
  withoutMusicBytes += new Blob([ics, panduan]).size;

  // 6. Susun arsip ZIP
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${buildProjectSlug(safeProject.meta.title)}.zip`;

  return {
    blob,
    filename,
    fileList: fileList.sort(),
    totalBytes: withoutMusicBytes + audioBytes,
    withoutMusicBytes,
  };
}

/**
 * Alternatif "Satu file HTML" dengan CSS, JS, dan semua aset media tertanam sebagai data URL.
 */
export async function buildSingleFileHtml(
  project: InvitationProject,
  mediaBlobs: Record<string, Blob>,
): Promise<BuildExportResult> {
  const safeProject = sanitizeProjectForExport(project);

  // Validasi nama, tanggal, lokasi (siteUrl tidak wajib untuk berkas lokal tunggal)
  const checklist = runExportChecklist(safeProject);
  const blocker = checklist.find(
    (item) => item.blocksZip && item.level === 'error' && item.id !== 'siteUrl',
  );
  if (blocker) {
    throw new Error(`${blocker.title}: ${blocker.detail}`);
  }

  const collected = collectUsedMedia(safeProject);
  const dataUrlById: Record<string, string> = {};
  let audioBytes = 0;

  for (const entry of collected.entries) {
    const sourceBlob = mediaBlobs[entry.mediaId];
    if (!sourceBlob) continue;
    const finalBlob =
      entry.kind === 'image' ? await ensureExportWebp(sourceBlob) : sourceBlob;
    if (entry.kind === 'audio') {
      audioBytes += finalBlob.size;
    }
    dataUrlById[entry.mediaId] = await blobToDataUrl(finalBlob);
  }

  const rendered = renderInvitation(safeProject, {
    mode: 'export',
    assetUrl: (mediaId) => dataUrlById[mediaId] ?? '',
  });

  const faviconHref = utf8ToDataUrl(buildFaviconSvg(safeProject), 'image/svg+xml');
  const html = buildInvitationDocument(
    rendered,
    safeProject.meta.title,
    [safeProject.theme.fonts.heading, safeProject.theme.fonts.body],
    {
      description: safeProject.meta.description || safeProject.meta.title,
      siteUrl: safeProject.meta.siteUrl,
      faviconHref,
    },
  );

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `${buildProjectSlug(safeProject.meta.title)}.html`;

  return {
    blob,
    filename,
    fileList: [filename],
    totalBytes: blob.size,
    withoutMusicBytes: Math.max(0, blob.size - Math.round(audioBytes * 1.34)),
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Unduh file proyek JSON secara terpisah agar nomor telepon tamu tidak ikut terunggah ke hosting.
 */
export function exportProjectJsonFile(project: InvitationProject): void {
  const json = JSON.stringify(project, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  downloadBlob(blob, `${buildProjectSlug(project.meta.title)}.json`);
}
