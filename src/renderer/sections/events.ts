import type { EventsSection } from '../../types';
import { escapeHtml, sanitizeUrl } from '../escape';
import { renderDividerOrnament } from '../ornaments';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  formatEventDateRange,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const EVENTS_CSS = `
.inv-events {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-events__wrap {
  width: min(100%, 48rem);
  margin: 0 auto;
}
.inv-events__heading {
  margin: 0 0 1.75rem;
  text-align: center;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.4rem);
  font-weight: 500;
  line-height: 1.2;
}
.inv-events__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
.inv-events__card {
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.75rem 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.inv-events__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.55rem;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
}
.inv-events__time {
  margin: 0.65rem 0 0.85rem;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--primary);
}
.inv-events__venue {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.9rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.inv-events__address {
  margin: 0.35rem 0 0;
  font-family: var(--font-body);
  font-style: normal;
  font-size: 0.82rem;
  line-height: 1.55;
  opacity: 0.78;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.inv-events__link {
  margin-top: 1.25rem;
  display: inline-block;
  padding: 0.6rem 1.25rem;
  border-radius: calc(var(--radius) * 0.65);
  border: 1px solid var(--primary);
  color: var(--primary);
  background: transparent;
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
}
`.trim();

export function renderEventsSection(
  section: EventsSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const heading = section.content.heading
    ? `<h2 class="inv-events__heading"${headingAnim}>${escapeHtml(section.content.heading)}</h2>`
    : '';
  const baseStagger = section.anim.items?.stagger ?? 120;

  const cards = section.content.items
    .map((item, idx) => {
      const safeMaps = sanitizeUrl(item.mapsUrl);
      const timeLabel = escapeHtml(
        formatEventDateRange(item.start, item.end, item.zoneLabel),
      );
      const itemAnim = buildAnimAttrs(
        section.anim,
        'items',
        'zoom-in',
        800,
        idx * baseStagger,
      );
      const mapsLink = safeMaps
        ? `<a class="inv-events__link" href="${escapeHtml(safeMaps)}" target="_blank" rel="noopener noreferrer">Buka Peta</a>`
        : '';

      return `<article class="inv-events__card"${itemAnim}>
        <h3 class="inv-events__name">${escapeHtml(item.name)}</h3>
        <time class="inv-events__time" datetime="${escapeHtml(item.start)}">${timeLabel}</time>
        <p class="inv-events__venue">${escapeHtml(item.venue)}</p>
        <address class="inv-events__address">${escapeHtml(item.address)}</address>
        ${mapsLink}
      </article>`;
    })
    .join('\n');

  const divider = renderDividerOrnament(ctx.project.theme.ornament);
  const html = `<section class="inv-events" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-events__wrap">
    ${divider}
    ${heading}
    <div class="inv-events__list">
      ${cards}
    </div>
  </div>
</section>`;

  return { html, css: EVENTS_CSS };
}
