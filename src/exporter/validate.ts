import type { InvitationProject } from '../types';
import { collectUsedMedia } from './mediaCollector';

export type CheckLevel = 'ok' | 'warning' | 'error';

export interface ExportCheckItem {
  id: string;
  level: CheckLevel;
  title: string;
  detail: string;
  targetSectionId?: string;
  targetModal?: 'rsvp' | 'guests';
  blocksZip?: boolean;
}

export interface ExportSizeEstimate {
  imageBytes: number;
  audioBytes: number;
  codeBytesEstimate: number;
  withoutMusicBytes: number;
  totalBytes: number;
}

export const MAX_RECOMMENDED_PAGE_BYTES = 3 * 1024 * 1024; // 3 MB

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimateExportSizes(
  project: InvitationProject,
  mediaSizeById: Record<string, number>,
): ExportSizeEstimate {
  const { entries } = collectUsedMedia(project);
  let imageBytes = 0;
  let audioBytes = 0;

  for (const entry of entries) {
    const size = mediaSizeById[entry.mediaId] ?? 0;
    if (entry.kind === 'audio') audioBytes += size;
    else imageBytes += size;
  }

  // Perkiraan kasar HTML + CSS + JS + share.jpg + favicon.svg
  const codeBytesEstimate = 140 * 1024;
  const withoutMusicBytes = imageBytes + codeBytesEstimate;
  return {
    imageBytes,
    audioBytes,
    codeBytesEstimate,
    withoutMusicBytes,
    totalBytes: withoutMusicBytes + audioBytes,
  };
}

/**
 * Daftar pemeriksaan pra-ekspor. Setiap baris dapat ditekan untuk melompat ke bagian terkait.
 */
export function runExportChecklist(
  project: InvitationProject,
  mediaSizeById: Record<string, number> = {},
): ExportCheckItem[] {
  const items: ExportCheckItem[] = [];
  const heroSec = project.sections.find((s) => s.type === 'hero');
  const coverSec = project.sections.find((s) => s.type === 'cover');
  const eventsSec = project.sections.find((s) => s.visible && s.type === 'events');
  const countdownSec = project.sections.find((s) => s.visible && s.type === 'countdown');
  const locationSec = project.sections.find((s) => s.visible && s.type === 'location');
  const rsvpSec = project.sections.find((s) => s.visible && s.type === 'rsvp');

  // 1. Nama acara
  const hasTitle = Boolean(project.meta.title.trim());
  items.push({
    id: 'title',
    level: hasTitle ? 'ok' : 'error',
    title: hasTitle ? 'Nama acara terisi' : 'Nama acara masih kosong',
    detail: hasTitle
      ? project.meta.title.trim()
      : 'Isi judul undangan pada bagian Sampul atau Pembuka sebelum mengekspor.',
    targetSectionId: coverSec?.id ?? heroSec?.id,
    blocksZip: !hasTitle,
  });

  // 2. Tanggal acara & apakah sudah lewat
  const eventItems = eventsSec && eventsSec.type === 'events' ? eventsSec.content.items : [];
  const firstEventStart = eventItems.find((e) => Boolean(e.start))?.start ?? '';
  const countdownTarget =
    countdownSec && countdownSec.type === 'countdown' ? countdownSec.content.target : '';
  const primaryDateStr = firstEventStart || countdownTarget;

  if (!primaryDateStr) {
    items.push({
      id: 'date',
      level: 'error',
      title: 'Tanggal acara belum diisi',
      detail: 'Tambahkan minimal satu tanggal mulai pada bagian Rangkaian Acara atau Hitung Mundur.',
      targetSectionId: eventsSec?.id ?? countdownSec?.id ?? project.sections[0]?.id,
      blocksZip: true,
    });
  } else {
    const parsedDate = new Date(primaryDateStr);
    if (Number.isNaN(parsedDate.getTime())) {
      items.push({
        id: 'date',
        level: 'error',
        title: 'Format tanggal tidak valid',
        detail: `Periksa kembali tanggal "${primaryDateStr}".`,
        targetSectionId: eventsSec?.id ?? countdownSec?.id,
        blocksZip: true,
      });
    } else if (parsedDate.getTime() < Date.now()) {
      items.push({
        id: 'date',
        level: 'warning',
        title: 'Tanggal acara sudah lewat',
        detail: 'Hitung mundur akan menampilkan "Acara telah berlangsung". Pastikan ini memang sesuai.',
        targetSectionId: eventsSec?.id ?? countdownSec?.id,
      });
    } else {
      items.push({
        id: 'date',
        level: 'ok',
        title: 'Tanggal acara siap',
        detail: parsedDate.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        targetSectionId: eventsSec?.id ?? countdownSec?.id,
      });
    }
  }

  // 3. Lokasi acara
  const eventVenue = eventItems.find((e) => e.venue.trim() || e.address.trim());
  const hasLocationSec =
    locationSec &&
    locationSec.type === 'location' &&
    Boolean(locationSec.content.venue.trim() || locationSec.content.address.trim());
  const hasLocation = Boolean(eventVenue || hasLocationSec);

  items.push({
    id: 'location',
    level: hasLocation ? 'ok' : 'error',
    title: hasLocation ? 'Lokasi acara terisi' : 'Lokasi acara belum diisi',
    detail: hasLocation
      ? eventVenue?.venue || (locationSec && locationSec.type === 'location' ? locationSec.content.venue : '')
      : 'Isi nama tempat atau alamat pada bagian Rangkaian Acara atau Lokasi.',
    targetSectionId: locationSec?.id ?? eventsSec?.id,
    blocksZip: !hasLocation,
  });

  // 4. siteUrl (https:// untuk og:image WhatsApp)
  const trimmedSiteUrl = project.meta.siteUrl.trim();
  const isValidHttpsSiteUrl = /^https:\/\/.+/i.test(trimmedSiteUrl);
  items.push({
    id: 'siteUrl',
    level: isValidHttpsSiteUrl ? 'ok' : 'error',
    title: isValidHttpsSiteUrl
      ? 'Alamat situs (og:image) siap'
      : 'Alamat situs (siteUrl) belum diisi https://',
    detail: isValidHttpsSiteUrl
      ? trimmedSiteUrl
      : 'Wajib diisi dengan awalan https:// agar kartu pratinjau WhatsApp (og:image) tampil sempurna.',
    targetSectionId: heroSec?.id,
    blocksZip: !isValidHttpsSiteUrl,
  });

  // 5. Status RSVP
  if (rsvpSec && project.rsvp.enabled) {
    const endpoint = project.rsvp.endpoint.trim();
    const validEndpoint = /^https:\/\/.+\/exec(\?.*)?$/i.test(endpoint);
    items.push({
      id: 'rsvp',
      level: validEndpoint ? 'ok' : 'warning',
      title: validEndpoint ? 'RSVP terhubung ke Google Sheets' : 'RSVP belum diatur',
      detail: validEndpoint
        ? 'Formulir siap menerima konfirmasi ke Google Sheets.'
        : 'Tekan untuk membuka pengaturan RSVP dan menempel URL /exec Apps Script.',
      targetModal: 'rsvp',
    });
  }

  // 6. Total ukuran halaman tanpa musik (batas anjuran 3 MB)
  const sizes = estimateExportSizes(project, mediaSizeById);
  const overLimit = sizes.withoutMusicBytes > MAX_RECOMMENDED_PAGE_BYTES;
  items.push({
    id: 'size',
    level: overLimit ? 'warning' : 'ok',
    title: overLimit
      ? `Ukuran halaman melebihi 3 MB (${formatBytes(sizes.withoutMusicBytes)})`
      : `Ukuran halaman ringan (${formatBytes(sizes.withoutMusicBytes)} tanpa musik)`,
    detail: sizes.audioBytes > 0
      ? `Total termasuk musik latar: ${formatBytes(sizes.totalBytes)}.`
      : 'Seluruh foto akan dioptimalkan ke WebP maks 1600 px saat ekspor.',
    targetSectionId: project.sections.find((s) => s.visible && s.type === 'gallery')?.id,
  });

  // 7. Privasi daftar tamu
  items.push({
    id: 'privacy',
    level: 'ok',
    title: 'Daftar tamu tidak disertakan di ekspor',
    detail:
      project.guests.length > 0
        ? `${project.guests.length} nama dan nomor telepon tamu aman disimpan lokal saja (unduh lewat tombol JSON terpisah).`
        : 'Nomor telepon tamu tidak akan pernah masuk ke file hosting.',
    targetModal: 'guests',
  });

  return items;
}
