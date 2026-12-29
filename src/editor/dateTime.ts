export type IndonesiaZone = 'WIB' | 'WITA' | 'WIT';

export const ZONE_OFFSETS: Record<IndonesiaZone, string> = {
  WIB: '+07:00',
  WITA: '+08:00',
  WIT: '+09:00',
};

export interface ParsedDateTimeZone {
  date: string;
  time: string;
  zone: IndonesiaZone;
}

export function offsetToZone(offset: string | undefined): IndonesiaZone {
  if (offset === '+08:00') return 'WITA';
  if (offset === '+09:00') return 'WIT';
  return 'WIB';
}

export function normalizeZone(label: string | undefined): IndonesiaZone {
  const upper = (label ?? '').trim().toUpperCase();
  if (upper === 'WITA') return 'WITA';
  if (upper === 'WIT') return 'WIT';
  return 'WIB';
}

export function parseIsoWithZone(iso: string, fallbackZone?: string): ParsedDateTimeZone {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?([+-]\d{2}:\d{2}|Z)?$/.exec(
    iso.trim(),
  );
  if (match) {
    const [, date = '2027-06-12', time = '08:00', offset] = match;
    return {
      date,
      time,
      zone: offset ? offsetToZone(offset) : normalizeZone(fallbackZone),
    };
  }
  return {
    date: '2027-06-12',
    time: '08:00',
    zone: normalizeZone(fallbackZone),
  };
}

export function buildIsoWithZone(date: string, time: string, zone: IndonesiaZone): string {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '2027-06-12';
  const safeTime = /^\d{2}:\d{2}$/.test(time) ? time : '08:00';
  return `${safeDate}T${safeTime}:00${ZONE_OFFSETS[zone]}`;
}
