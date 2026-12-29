import type { InvitationProject } from '../types';

function formatIcsUtc(dateOrIso: Date | string): string {
  const date = dateOrIso instanceof Date ? dateOrIso : new Date(dateOrIso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Menghasilkan isi file kalender acara.ics dalam zona waktu UTC (RFC 5545).
 */
export function buildCalendarIcs(project: InvitationProject): string {
  const stamp = formatIcsUtc(new Date());
  const events: string[] = [];

  for (const section of project.sections) {
    if (!section.visible) continue;
    if (section.type === 'events') {
      section.content.items.forEach((item, idx) => {
        const dtStart = formatIcsUtc(item.start);
        if (!dtStart) return;
        const rawEnd = item.end ? formatIcsUtc(item.end) : '';
        const dtEnd =
          rawEnd ||
          formatIcsUtc(new Date(new Date(item.start).getTime() + 2 * 60 * 60 * 1000));
        const location = [item.venue, item.address].filter(Boolean).join(', ');
        const summary = [project.meta.title, item.name].filter(Boolean).join(' — ');
        const desc = project.meta.description || summary;
        events.push(
          [
            'BEGIN:VEVENT',
            `UID:${project.id}-${section.id}-${idx}@studioundangan`,
            `DTSTAMP:${stamp}`,
            `DTSTART:${dtStart}`,
            `DTEND:${dtEnd}`,
            `SUMMARY:${escapeIcsText(summary)}`,
            `LOCATION:${escapeIcsText(location)}`,
            `DESCRIPTION:${escapeIcsText(desc)}`,
            'END:VEVENT',
          ].join('\r\n'),
        );
      });
    }
  }

  // Cadangan bila tidak ada seksi events tetapi ada hitung mundur
  if (events.length === 0) {
    const countdown = project.sections.find(
      (s) => s.visible && s.type === 'countdown' && s.content.target,
    );
    if (countdown && countdown.type === 'countdown') {
      const dtStart = formatIcsUtc(countdown.content.target);
      if (dtStart) {
        const dtEnd = formatIcsUtc(
          new Date(new Date(countdown.content.target).getTime() + 2 * 60 * 60 * 1000),
        );
        const locationSec = project.sections.find((s) => s.visible && s.type === 'location');
        const loc =
          locationSec && locationSec.type === 'location'
            ? [locationSec.content.venue, locationSec.content.address].filter(Boolean).join(', ')
            : '';
        events.push(
          [
            'BEGIN:VEVENT',
            `UID:${project.id}-main@studioundangan`,
            `DTSTAMP:${stamp}`,
            `DTSTART:${dtStart}`,
            `DTEND:${dtEnd}`,
            `SUMMARY:${escapeIcsText(project.meta.title)}`,
            `LOCATION:${escapeIcsText(loc)}`,
            `DESCRIPTION:${escapeIcsText(project.meta.description || project.meta.title)}`,
            'END:VEVENT',
          ].join('\r\n'),
        );
      }
    }
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Studio Undangan//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
