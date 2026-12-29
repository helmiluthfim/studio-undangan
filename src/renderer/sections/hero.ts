import type { HeroSection } from '../../types';
import { escapeHtml, sanitizeMediaUrl } from '../escape';
import { renderDividerOrnament, renderFrameOrnaments } from '../ornaments';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  formatObjectPosition,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const HERO_CSS = `
.inv-hero {
  padding: calc(var(--section-py) + 0.75rem) 1.5rem var(--section-py);
  background: var(--bg);
  color: var(--text);
  text-align: center;
}
.inv-hero--media {
  color: var(--on-media);
}
.inv-hero__wrap {
  width: min(100%, 42rem);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.inv-hero__eyebrow {
  margin: 0 0 0.75rem;
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent);
}
.inv-hero--media .inv-hero__eyebrow {
  color: currentColor;
  opacity: 0.9;
}
.inv-hero__heading {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(2rem, 6vw, 3.1rem);
  line-height: 1.15;
  font-weight: 500;
  text-wrap: balance;
}
.inv-hero__subheading {
  margin: 1rem auto 0;
  max-width: 38ch;
  font-family: var(--font-body);
  font-size: 0.94rem;
  line-height: 1.7;
  opacity: 0.85;
}
.inv-hero__date {
  margin: 1.5rem 0 0;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--primary);
}
.inv-hero--media .inv-hero__date {
  color: currentColor;
}
.inv-hero__figure {
  position: relative;
  margin: 2rem 0 0;
  width: 100%;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  aspect-ratio: 16 / 10;
}
.inv-hero__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
`.trim();

export function renderHeroSection(
  section: HeroSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const eyebrow = escapeHtml(section.content.eyebrow);
  const heading = escapeHtml(section.content.heading);
  const subheading = escapeHtml(section.content.subheading);
  const dateLabel = escapeHtml(section.content.dateLabel);
  const imgUrl = sanitizeMediaUrl(
    section.content.mediaId ? ctx.assetUrl(section.content.mediaId) : '',
  );
  const imgPos = formatObjectPosition(section.content.focalPoint);

  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 850, 0);
  const bodyAnim = buildAnimAttrs(section.anim, 'subheading', 'fade', 850, 120);
  const mediaAnim = buildAnimAttrs(section.anim, 'media', 'zoom-in', 900, 180);

  const frameOrnament = renderFrameOrnaments(ctx.project.theme.ornament);
  const dividerOrnament = renderDividerOrnament(ctx.project.theme.ornament);
  const figureHtml = imgUrl
    ? `<figure class="inv-hero__figure inv-photo-frame"${mediaAnim}>
      <img class="inv-hero__img" style="object-position:${imgPos};" src="${escapeHtml(imgUrl)}" alt="${heading}" width="1200" height="750" decoding="async" />
      ${frameOrnament}
    </figure>`
    : '';

  const modClass = bg.hasDarkBackdrop ? ' inv-hero--media' : '';
  const html = `<section class="inv-hero${modClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <header class="inv-hero__wrap">
    ${dividerOrnament}
    <p class="inv-hero__eyebrow"${bodyAnim}>${eyebrow}</p>
    <h2 class="inv-hero__heading"${headingAnim}>${heading}</h2>
    <p class="inv-hero__subheading"${bodyAnim}>${subheading}</p>
    <p class="inv-hero__date"${bodyAnim}>${dateLabel}</p>
    ${figureHtml}
  </header>
</section>`;

  return { html, css: HERO_CSS };
}
