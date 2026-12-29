import type { StorySection } from '../../types';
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

export const STORY_CSS = `
.inv-story {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-story__wrap {
  width: min(100%, 52rem);
  margin: 0 auto;
}
.inv-story__heading {
  margin: 0 0 2rem;
  text-align: center;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-story__timeline {
  --story-progress: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-left: 1.5rem;
}
.inv-story__line {
  position: absolute;
  left: 0.45rem;
  top: 0.25rem;
  bottom: 0.25rem;
  width: 2px;
  background: color-mix(in srgb, var(--text) 14%, transparent);
  overflow: hidden;
}
.inv-story__line-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  transform-origin: top center;
  transform: scaleY(var(--story-progress));
}
.inv-story__item {
  position: relative;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: calc(var(--radius) * 0.85);
  overflow: hidden;
}
.inv-story__dot {
  position: absolute;
  left: -1.35rem;
  top: 1.35rem;
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 999px;
  background: var(--accent);
  border: 2px solid var(--bg);
}
.inv-story__figure {
  margin: 0;
  aspect-ratio: 16 / 10;
  overflow: hidden;
}
.inv-story__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.inv-story__content {
  padding: 1.15rem 1.25rem;
}
.inv-story__date {
  margin: 0 0 0.25rem;
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
}
.inv-story__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.3rem;
  font-weight: 600;
}
.inv-story__body {
  margin: 0.45rem 0 0;
  font-family: var(--font-body);
  font-size: 0.86rem;
  line-height: 1.65;
  opacity: 0.84;
}
@media (min-width: 768px) {
  .inv-story--alternating .inv-story__timeline {
    padding-left: 0;
    gap: 1.75rem;
  }
  .inv-story--alternating .inv-story__line {
    left: 50%;
    transform: translateX(-50%);
  }
  .inv-story--alternating .inv-story__item {
    width: calc(50% - 1.5rem);
  }
  .inv-story--alternating .inv-story__item:nth-of-type(odd) {
    align-self: flex-start;
  }
  .inv-story--alternating .inv-story__item:nth-of-type(even) {
    align-self: flex-end;
  }
  .inv-story--alternating .inv-story__dot {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .inv-story__line-fill {
    transform: scaleY(1);
  }
}
`.trim();

export function renderStorySection(
  section: StorySection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const stagger = section.anim.items?.stagger ?? 100;
  const variantClass = section.variant === 'alternating' ? ' inv-story--alternating' : '';

  const items = section.content.items
    .map((item, idx) => {
      const imgUrl = sanitizeMediaUrl(
        item.mediaId ? ctx.assetUrl(item.mediaId) : '',
      );
      const pos = formatObjectPosition(item.focalPoint);
      const frameOrn = renderFrameOrnaments(ctx.project.theme.ornament);
      const figure = imgUrl
        ? `<figure class="inv-story__figure inv-photo-frame"><img class="inv-story__img" style="object-position:${pos};" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" width="960" height="600" loading="lazy" decoding="async" />${frameOrn}</figure>`
        : '';

      return `<article class="inv-story__item"${buildAnimAttrs(section.anim, 'items', 'fade-up', 750, idx * stagger)}>
        <span class="inv-story__dot" aria-hidden="true"></span>
        ${figure}
        <div class="inv-story__content">
          <p class="inv-story__date">${escapeHtml(item.date)}</p>
          <h3 class="inv-story__title">${escapeHtml(item.title)}</h3>
          <p class="inv-story__body">${escapeHtml(item.body)}</p>
        </div>
      </article>`;
    })
    .join('\n');

  const divider = renderDividerOrnament(ctx.project.theme.ornament);
  const html = `<section class="inv-story${variantClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-story__wrap">
    ${divider}
    <h2 class="inv-story__heading"${headingAnim}>${escapeHtml(section.content.heading)}</h2>
    <div class="inv-story__timeline" data-story-progress>
      <div class="inv-story__line" aria-hidden="true"><span class="inv-story__line-fill"></span></div>
      ${items}
    </div>
  </div>
</section>`;

  return { html, css: STORY_CSS };
}
