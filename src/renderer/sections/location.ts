import type { LocationSection } from '../../types';
import { escapeHtml, sanitizeUrl } from '../escape';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const LOCATION_CSS = `
.inv-location {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-location__wrap {
  width: min(100%, 54rem);
  margin: 0 auto;
}
.inv-location__card {
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.75rem 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.inv-location--split .inv-location__card {
  text-align: center;
}
.inv-location__info {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.inv-location__heading {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-location__venue {
  margin: 0.9rem 0 0.35rem;
  font-family: var(--font-body);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--primary);
  overflow-wrap: anywhere;
}
.inv-location__address {
  margin: 0;
  max-width: 34ch;
  font-family: var(--font-body);
  font-style: normal;
  font-size: 0.86rem;
  line-height: 1.6;
  opacity: 0.82;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.inv-location__notes {
  margin: 0.7rem 0 0;
  max-width: 32ch;
  font-family: var(--font-body);
  font-size: 0.8rem;
  opacity: 0.72;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.inv-location__map {
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: calc(var(--radius) * 0.75);
  border: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
  background: color-mix(in srgb, var(--bg) 75%, var(--surface));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  padding: 1rem;
  overflow: hidden;
}
.inv-location__map-icon {
  width: 1.65rem;
  height: 1.65rem;
  color: var(--primary);
}
.inv-location__map-btn {
  padding: 0.55rem 1.1rem;
  border-radius: calc(var(--radius) * 0.6);
  border: 1px solid var(--primary);
  background: var(--surface);
  color: var(--primary);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}
.inv-location__iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.inv-location__link {
  display: inline-block;
  margin-top: 1.15rem;
  padding: 0.65rem 1.4rem;
  border-radius: calc(var(--radius) * 0.65);
  background: var(--primary);
  color: var(--surface);
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}
@media (min-width: 768px) {
  .inv-location--split .inv-location__card {
    display: grid;
    grid-template-columns: 1fr 1.15fr;
    align-items: center;
    gap: 2rem;
    padding: 2rem;
    text-align: left;
  }
  .inv-location--split .inv-location__info {
    align-items: flex-start;
  }
}
`.trim();

function buildSafeEmbedUrl(section: LocationSection): string {
  const direct = section.content.embedUrl ? sanitizeUrl(section.content.embedUrl) : '';
  if (direct && direct.includes('google.com/maps')) {
    return direct;
  }
  const query = `${section.content.venue}, ${section.content.address}`.trim();
  if (!query) {
    return '';
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function renderLocationSection(
  section: LocationSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const safeMaps = sanitizeUrl(section.content.mapsUrl);
  const embedSrc = sanitizeUrl(buildSafeEmbedUrl(section));
  const variantClass = section.variant === 'split' ? ' inv-location--split' : '';

  const notes = section.content.notes
    ? `<p class="inv-location__notes">${escapeHtml(section.content.notes)}</p>`
    : '';
  const link = safeMaps
    ? `<a class="inv-location__link" href="${escapeHtml(safeMaps)}" target="_blank" rel="noopener noreferrer">Buka Google Maps</a>`
    : '';

  const mapBox = embedSrc
    ? `<div class="inv-location__map" data-map-container>
        <svg class="inv-location__map-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
        <button type="button" class="inv-location__map-btn" data-map-embed data-map-src="${escapeHtml(embedSrc)}">Muat peta interaktif</button>
      </div>`
    : '';

  const html = `<section class="inv-location${variantClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-location__wrap">
    <article class="inv-location__card"${headingAnim}>
      <div class="inv-location__info">
        <h2 class="inv-location__heading">${escapeHtml(section.content.heading)}</h2>
        <p class="inv-location__venue">${escapeHtml(section.content.venue)}</p>
        <address class="inv-location__address">${escapeHtml(section.content.address)}</address>
        ${notes}
        ${link}
      </div>
      ${mapBox}
    </article>
  </div>
</section>`;

  return { html, css: LOCATION_CSS };
}
