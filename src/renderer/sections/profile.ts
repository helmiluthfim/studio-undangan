import type { ProfileSection } from '../../types';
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

export const PROFILE_CSS = `
.inv-profile {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-profile__wrap {
  width: min(100%, 48rem);
  margin: 0 auto;
}
.inv-profile__header {
  text-align: center;
  margin-bottom: 2rem;
}
.inv-profile__heading {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.4rem);
  font-weight: 500;
  line-height: 1.2;
}
.inv-profile__intro {
  margin: 0.75rem auto 0;
  max-width: 36ch;
  font-family: var(--font-body);
  font-size: 0.9rem;
  line-height: 1.65;
  opacity: 0.8;
}
.inv-profile__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}
.inv-profile__card {
  position: relative;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.75rem 1.25rem;
  text-align: center;
}
.inv-profile__figure {
  width: 6.25rem;
  height: 6.25rem;
  margin: 0 auto 1rem;
  border-radius: 999px;
  overflow: hidden;
  border: 2px solid var(--bg);
  background: var(--primary);
  color: var(--surface);
  display: grid;
  place-items: center;
}
.inv-profile__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.inv-profile__initial {
  font-family: var(--font-heading);
  font-size: 2rem;
  font-weight: 500;
}
.inv-profile__role {
  margin: 0 0 0.35rem;
  font-family: var(--font-body);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
}
.inv-profile__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.inv-profile__desc {
  margin: 0.6rem 0 0;
  font-family: var(--font-body);
  font-size: 0.86rem;
  line-height: 1.6;
  opacity: 0.82;
  overflow-wrap: anywhere;
}
.inv-profile__parents {
  margin: 0.5rem 0 0;
  font-family: var(--font-body);
  font-size: 0.8rem;
  color: var(--primary);
  overflow-wrap: anywhere;
}
`.trim();

export function renderProfileSection(
  section: ProfileSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const heading = escapeHtml(section.content.heading);
  const intro = escapeHtml(section.content.intro);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const baseStagger = section.anim.items?.stagger ?? 120;

  const cards = section.content.items
    .map((item, idx) => {
      const imgUrl = sanitizeMediaUrl(
        item.photoMediaId ? ctx.assetUrl(item.photoMediaId) : '',
      );
      const figureInner = imgUrl
        ? `<img class="inv-profile__img" style="object-position:${formatObjectPosition(item.focalPoint)};" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.name)}" width="200" height="200" loading="lazy" decoding="async" />`
        : `<span class="inv-profile__initial" aria-hidden="true">${escapeHtml(item.name.slice(0, 1).toUpperCase())}</span>`;
      const parents = item.parents
        ? `<p class="inv-profile__parents">${escapeHtml(item.parents)}</p>`
        : '';
      const itemAnim = buildAnimAttrs(
        section.anim,
        'items',
        idx % 2 === 0 ? 'fade-up' : 'fade-left',
        800,
        idx * baseStagger,
      );

      const frameOrn = renderFrameOrnaments(ctx.project.theme.ornament);
      return `<article class="inv-profile__card inv-photo-frame"${itemAnim}>
        ${frameOrn}
        <figure class="inv-profile__figure">${figureInner}</figure>
        <p class="inv-profile__role">${escapeHtml(item.role)}</p>
        <h3 class="inv-profile__name">${escapeHtml(item.name)}</h3>
        <p class="inv-profile__desc">${escapeHtml(item.description)}</p>
        ${parents}
      </article>`;
    })
    .join('\n');

  const divider = renderDividerOrnament(ctx.project.theme.ornament);
  const html = `<section class="inv-profile" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-profile__wrap">
    <header class="inv-profile__header">
      ${divider}
      <h2 class="inv-profile__heading"${headingAnim}>${heading}</h2>
      <p class="inv-profile__intro"${headingAnim}>${intro}</p>
    </header>
    <div class="inv-profile__list">
      ${cards}
    </div>
  </div>
</section>`;

  return { html, css: PROFILE_CSS };
}
