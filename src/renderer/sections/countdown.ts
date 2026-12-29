import type { CountdownSection } from '../../types';
import { escapeHtml, sanitizeUrl } from '../escape';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const COUNTDOWN_CSS = `
.inv-countdown {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
  text-align: center;
}
.inv-countdown__wrap {
  width: min(100%, 38rem);
  margin: 0 auto;
}
.inv-countdown__heading {
  margin: 0 0 1.5rem;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-countdown__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}
.inv-countdown__box {
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: calc(var(--radius) * 0.75);
  padding: 1rem 0.25rem;
}
.inv-countdown--minimal .inv-countdown__grid {
  gap: 0;
  border-top: 1px solid color-mix(in srgb, var(--text) 14%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--text) 14%, transparent);
  padding: 0.75rem 0;
}
.inv-countdown--minimal .inv-countdown__box {
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 0.5rem 0.25rem;
}
.inv-countdown--minimal .inv-countdown__box + .inv-countdown__box {
  border-left: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
}
.inv-countdown__num {
  display: block;
  font-family: var(--font-heading);
  font-size: clamp(1.4rem, 5vw, 2rem);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--primary);
}
.inv-countdown__label {
  display: block;
  margin-top: 0.2rem;
  font-family: var(--font-body);
  font-size: 0.68rem;
  opacity: 0.75;
}
.inv-countdown__expired {
  margin: 0.5rem auto;
  padding: 1.25rem;
  border-radius: var(--radius);
  border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
  background: var(--surface);
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 500;
  color: var(--primary);
}
.inv-countdown__note {
  margin: 1.25rem auto 0;
  max-width: 34ch;
  font-family: var(--font-body);
  font-size: 0.85rem;
  line-height: 1.6;
  opacity: 0.78;
}
.inv-countdown__actions {
  margin-top: 1.5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}
.inv-countdown__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.62rem 1.05rem;
  border-radius: calc(var(--radius) * 0.65);
  border: 1px solid var(--primary);
  background: var(--primary);
  color: var(--surface);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
}
.inv-countdown__btn--ghost {
  background: transparent;
  color: var(--primary);
}
`.trim();

function toGoogleCalendarStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function renderCountdownSection(
  section: CountdownSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade', 750, 0);
  const variantClass = section.variant === 'minimal' ? ' inv-countdown--minimal' : '';

  const firstEventSection = ctx.project.sections.find((s) => s.type === 'events');
  const firstEvent =
    firstEventSection && firstEventSection.type === 'events'
      ? firstEventSection.content.items[0]
      : undefined;

  const calTitle = firstEvent ? `${ctx.project.meta.title} - ${firstEvent.name}` : ctx.project.meta.title;
  const calStartIso = section.content.target;
  const startDate = new Date(calStartIso);
  const fallbackEndIso = Number.isNaN(startDate.getTime())
    ? calStartIso
    : new Date(startDate.getTime() + 2 * 3600000).toISOString();
  const calEndIso = firstEvent?.end || fallbackEndIso;
  const calLocation = firstEvent ? `${firstEvent.venue}, ${firstEvent.address}` : '';
  const calDesc = ctx.project.meta.description || section.content.note || '';

  const gStart = toGoogleCalendarStamp(calStartIso);
  const gEnd = toGoogleCalendarStamp(calEndIso) || gStart;
  const gcalRaw = gStart
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(calTitle)}&dates=${gStart}/${gEnd}&details=${encodeURIComponent(calDesc)}&location=${encodeURIComponent(calLocation)}`
    : '';
  const safeGcal = sanitizeUrl(gcalRaw);

  const note = section.content.note
    ? `<p class="inv-countdown__note">${escapeHtml(section.content.note)}</p>`
    : '';

  const gcalBtn = safeGcal
    ? `<a class="inv-countdown__btn" href="${escapeHtml(safeGcal)}" target="_blank" rel="noopener noreferrer">Google Calendar</a>`
    : '';

  const icsBtn = gStart
    ? `<button type="button" class="inv-countdown__btn inv-countdown__btn--ghost" data-download-ics data-ics-title="${escapeHtml(calTitle)}" data-ics-start="${escapeHtml(calStartIso)}" data-ics-end="${escapeHtml(calEndIso)}" data-ics-location="${escapeHtml(calLocation)}" data-ics-desc="${escapeHtml(calDesc)}">Unduh .ics</button>`
    : '';

  const html = `<section class="inv-countdown${variantClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-countdown__wrap">
    <h2 class="inv-countdown__heading"${headingAnim}>${escapeHtml(section.content.heading)}</h2>
    <div class="inv-countdown__grid" data-countdown-target="${escapeHtml(section.content.target)}"${headingAnim}>
      <div class="inv-countdown__box"><span class="inv-countdown__num" data-cd="days">00</span><span class="inv-countdown__label">Hari</span></div>
      <div class="inv-countdown__box"><span class="inv-countdown__num" data-cd="hours">00</span><span class="inv-countdown__label">Jam</span></div>
      <div class="inv-countdown__box"><span class="inv-countdown__num" data-cd="minutes">00</span><span class="inv-countdown__label">Menit</span></div>
      <div class="inv-countdown__box"><span class="inv-countdown__num" data-cd="seconds">00</span><span class="inv-countdown__label">Detik</span></div>
    </div>
    <p class="inv-countdown__expired" data-cd-expired hidden>Acara telah berlangsung</p>
    ${note}
    <div class="inv-countdown__actions">
      ${gcalBtn}
      ${icsBtn}
    </div>
  </div>
</section>`;

  return { html, css: COUNTDOWN_CSS };
}
