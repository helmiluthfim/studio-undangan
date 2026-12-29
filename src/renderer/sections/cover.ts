import type { CoverSection } from '../../types';
import { escapeHtml } from '../escape';
import { renderCornerOrnaments, renderDividerOrnament } from '../ornaments';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const COVER_CSS = `
.cover {
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  padding: 2rem 1.25rem;
  text-align: center;
}
.cover--media {
  color: var(--on-media);
}
.cover__inner {
  position: relative;
  width: min(100%, 340px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2.75rem 1.75rem;
  border-radius: var(--radius);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  background: color-mix(in srgb, var(--surface) 14%, transparent);
  backdrop-filter: blur(6px);
}
.cover:not(.cover--media) .cover__inner {
  background: var(--surface);
  border-color: color-mix(in srgb, var(--text) 14%, transparent);
}
.cover__line {
  width: 2.5rem;
  height: 1px;
  background: currentColor;
  opacity: 0.65;
}
.cover__label {
  margin: 0;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent);
  overflow-wrap: anywhere;
}
.cover--media .cover__label {
  color: currentColor;
  opacity: 0.9;
}
.cover__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(2.1rem, 8vw, 3rem);
  line-height: 1.1;
  font-weight: 500;
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.cover__guest {
  margin-top: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.cover__prefix {
  margin: 0;
  font-size: 0.75rem;
  opacity: 0.8;
}
.cover__guest-name {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.cover__button {
  margin-top: 1.25rem;
  padding: 0.75rem 1.65rem;
  border: 1px solid transparent;
  border-radius: calc(var(--radius) * 0.65);
  background: var(--primary);
  color: var(--surface);
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
}
.cover--media .cover__button {
  background: var(--surface);
  color: var(--text);
}
`.trim();

export function renderCoverSection(
  section: CoverSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const label = escapeHtml(section.content.label);
  const heading = escapeHtml(section.content.heading);
  const prefix = escapeHtml(section.content.guestPrefix);
  const buttonText = escapeHtml(section.content.buttonText);
  const modClass = bg.hasDarkBackdrop ? ' cover--media' : '';
  const corners = renderCornerOrnaments(ctx.project.theme.ornament);
  const divider = renderDividerOrnament(ctx.project.theme.ornament);
  const opening = ctx.project.animation.opening || 'slide-up';
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 900, 120);

  const html = `<section class="cover${modClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}" data-opening="${escapeHtml(opening)}" aria-label="${label}"${safeStyleAttr(bg.inlineStyle)}>
  <span class="cover__panel cover__panel--left" aria-hidden="true"></span>
  <span class="cover__panel cover__panel--right" aria-hidden="true"></span>
  <span class="cover__flap" aria-hidden="true"></span>
  <div class="cover__inner inv-ornament-box">
    ${corners}
    ${divider || '<span class="cover__line" aria-hidden="true"></span>'}
    <p class="cover__label">${label}</p>
    <h1 class="cover__title"${headingAnim}>${heading}</h1>
    <div class="cover__guest">
      <p class="cover__prefix">${prefix}</p>
      <p class="cover__guest-name" data-guest>Tamu Undangan</p>
    </div>
    <button type="button" class="cover__button" data-open>${buttonText}</button>
  </div>
</section>`;

  return { html, css: COVER_CSS };
}
