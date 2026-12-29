import { formatEventDateRange } from '../renderer/sections/helpers';
import type { GuestItem, InvitationProject } from '../types';

export interface GuestValidationIssue {
  isDuplicate: boolean;
  isInvalidPhone: boolean;
  reason?: string;
}

/**
 * Rapikan nomor telepon: ubah awalan 08 -> 628, 0 -> 62, dan hapus karakter selain angka.
 */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  if (digits.startsWith('08')) {
    return `628${digits.slice(2)}`;
  }
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function isValidPhone(normalized: string): boolean {
  if (!normalized) {
    return true; // nomor opsional
  }
  if (!/^\d{9,15}$/.test(normalized)) {
    return false;
  }
  if (normalized.startsWith('62') && normalized.length < 10) {
    return false;
  }
  return true;
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function detectDelimiter(line: string): string {
  if (line.includes('\t')) return '\t';
  if (line.includes(';') && !line.includes(',')) return ';';
  return ',';
}

export function parseGuestLines(rawText: string): GuestItem[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const items: GuestItem[] = [];
  const baseId = Date.now().toString(36);

  lines.forEach((line, idx) => {
    const delim = detectDelimiter(line);
    const cols = splitDelimitedLine(line, delim);
    const rawName = (cols[0] ?? '').trim();
    const rawPhone = (cols[1] ?? '').trim();
    const rawGroup = (cols[2] ?? '').trim();

    if (!rawName) {
      return;
    }
    // Lewati baris tajuk CSV seperti "Nama, Nomor, Kelompok"
    if (
      idx === 0 &&
      rawName.toLowerCase() === 'nama' &&
      (rawPhone.toLowerCase().includes('nomor') ||
        rawPhone.toLowerCase().includes('hp') ||
        rawPhone.toLowerCase().includes('telp'))
    ) {
      return;
    }

    items.push({
      id: `gst_${baseId}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      name: rawName,
      phone: normalizePhone(rawPhone),
      group: rawGroup,
    });
  });

  return items;
}

export function validateGuests(
  guests: ReadonlyArray<GuestItem>,
): Record<string, GuestValidationIssue> {
  const nameCounts = new Map<string, number>();
  const phoneCounts = new Map<string, number>();

  for (const guest of guests) {
    const normName = guest.name.trim().toLowerCase();
    if (normName) {
      nameCounts.set(normName, (nameCounts.get(normName) ?? 0) + 1);
    }
    const normPhone = normalizePhone(guest.phone);
    if (normPhone) {
      phoneCounts.set(normPhone, (phoneCounts.get(normPhone) ?? 0) + 1);
    }
  }

  const map: Record<string, GuestValidationIssue> = {};
  for (const guest of guests) {
    const normName = guest.name.trim().toLowerCase();
    const normPhone = normalizePhone(guest.phone);
    const dupName = Boolean(normName && (nameCounts.get(normName) ?? 0) > 1);
    const dupPhone = Boolean(normPhone && (phoneCounts.get(normPhone) ?? 0) > 1);
    const isDuplicate = dupName || dupPhone;
    const isInvalidPhone = Boolean(guest.phone.trim() && !isValidPhone(normPhone));
    const reasons: string[] = [];
    if (dupName) reasons.push('Nama ganda');
    if (dupPhone) reasons.push('Nomor ganda');
    if (isInvalidPhone) reasons.push('Format nomor tidak valid');
    map[guest.id] = {
      isDuplicate,
      isInvalidPhone,
      reason: reasons.join(', ') || undefined,
    };
  }
  return map;
}

export function buildGuestLink(siteUrl: string, guestName: string): string {
  const rawBase = siteUrl.trim();
  const safeBase =
    rawBase && !/^javascript:/i.test(rawBase) ? rawBase : 'https://situsanda.com/';
  const sep = safeBase.includes('?') ? '&' : '?';
  return `${safeBase}${sep}to=${encodeURIComponent(guestName.trim())}`;
}

export function getProjectDateLabel(project: InvitationProject): string {
  const eventSec = project.sections.find((s) => s.type === 'events');
  const firstEvent =
    eventSec && eventSec.type === 'events' ? eventSec.content.items[0] : undefined;
  if (firstEvent?.start) {
    return formatEventDateRange(firstEvent.start, firstEvent.end, firstEvent.zoneLabel);
  }
  return project.meta.description || '';
}

export function buildWaMessage(
  template: string,
  vars: { nama: string; tautan: string; acara: string; tanggal: string },
): string {
  return template
    .replaceAll('{nama}', vars.nama)
    .replaceAll('{tautan}', vars.tautan)
    .replaceAll('{acara}', vars.acara)
    .replaceAll('{tanggal}', vars.tanggal);
}

export function buildWaShareUrl(phone: string, message: string): string {
  const norm = normalizePhone(phone);
  const encodedMsg = encodeURIComponent(message);
  if (norm && isValidPhone(norm)) {
    return `https://wa.me/${norm}?text=${encodedMsg}`;
  }
  return `https://wa.me/?text=${encodedMsg}`;
}

function escapeCsvCell(value: string): string {
  const safeFormula = /^[=+\-@]/.test(value) ? `'${value}` : value;
  const escaped = safeFormula.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadGuestsCsv(
  guests: ReadonlyArray<GuestItem>,
  siteUrl: string,
  template: string,
  eventTitle: string,
  eventDate: string,
): void {
  const header = ['Nama', 'Nomor', 'Kelompok', 'Tautan', 'Pesan WhatsApp'];
  const rows = guests.map((g) => {
    const link = buildGuestLink(siteUrl, g.name);
    const msg = buildWaMessage(template, {
      nama: g.name,
      tautan: link,
      acara: eventTitle,
      tanggal: eventDate,
    });
    return [g.name, normalizePhone(g.phone), g.group, link, msg]
      .map(escapeCsvCell)
      .join(',');
  });
  const csv = [header.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'daftar-tamu.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
