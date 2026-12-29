import type { GallerySection } from '../../types';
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

export const GALLERY_CSS = `
.inv-gallery {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-gallery__wrap {
  width: min(100%, 56rem);
  margin: 0 auto;
}
.inv-gallery__heading {
  margin: 0 0 1.5rem;
  text-align: center;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-gallery__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}
.inv-gallery__masonry {
  columns: 2;
  column-gap: 0.7rem;
}
.inv-gallery__masonry .inv-gallery__item {
  break-inside: avoid;
  margin-bottom: 0.7rem;
}
.inv-gallery__carousel-wrap {
  position: relative;
}
.inv-gallery__carousel {
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: 0.5rem;
  scrollbar-width: none;
}
.inv-gallery__carousel::-webkit-scrollbar {
  display: none;
}
.inv-gallery__carousel .inv-gallery__item {
  flex: 0 0 78%;
  scroll-snap-align: center;
}
.inv-gallery__carousel-btn {
  position: absolute;
  top: 42%;
  z-index: 2;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--text) 16%, transparent);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.inv-gallery__carousel-btn--prev { left: 0.35rem; }
.inv-gallery__carousel-btn--next { right: 0.35rem; }
.inv-gallery__item {
  margin: 0;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: calc(var(--radius) * 0.75);
  overflow: hidden;
}
.inv-gallery__trigger {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}
.inv-gallery__img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  display: block;
}
.inv-gallery__masonry .inv-gallery__item:nth-child(even) .inv-gallery__img {
  aspect-ratio: 1 / 1;
}
.inv-gallery__placeholder {
  width: 100%;
  aspect-ratio: 3 / 4;
  background-image: linear-gradient(155deg, var(--primary), var(--accent));
}
.inv-gallery__caption {
  padding: 0.55rem 0.7rem;
  font-family: var(--font-body);
  font-size: 0.74rem;
  text-align: center;
  opacity: 0.8;
}
.inv-gallery__empty {
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.85rem;
  opacity: 0.7;
}
.lb-open body {
  overflow: hidden;
}
.inv-lightbox {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: color-mix(in srgb, var(--text) 92%, transparent);
  color: var(--surface);
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: 1rem;
}
.inv-lightbox[hidden] {
  display: none;
}
.inv-lightbox__top {
  display: flex;
  justify-content: flex-end;
}
.inv-lightbox__stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 0;
}
.inv-lightbox__img {
  min-width: 0;
  max-width: min(calc(100% - 6rem), 900px);
  max-height: 76vh;
  object-fit: contain;
  border-radius: calc(var(--radius) * 0.6);
}
.inv-lightbox__btn {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--surface) 32%, transparent);
  background: color-mix(in srgb, var(--text) 60%, transparent);
  color: var(--surface);
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
}
.inv-lightbox__caption {
  margin: 0.75rem 0 0;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.85rem;
  overflow-wrap: anywhere;
}
@media (min-width: 768px) {
  .inv-gallery__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }
  .inv-gallery__masonry {
    columns: 3;
    column-gap: 1rem;
  }
  .inv-gallery__carousel .inv-gallery__item {
    flex: 0 0 42%;
  }
}
`.trim();

export function renderGallerySection(
  section: GallerySection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const stagger = section.anim.items?.stagger ?? 90;
  const variant =
    section.variant === 'masonry' || section.variant === 'carousel'
      ? section.variant
      : 'grid';

  const items = section.content.items
    .map((item, idx) => {
      const imgUrl = sanitizeMediaUrl(
        item.mediaId ? ctx.assetUrl(item.mediaId) : '',
      );
      const pos = formatObjectPosition(item.focalPoint);
      const safeCap = escapeHtml(item.caption);
      const frameOrn = renderFrameOrnaments(ctx.project.theme.ornament);
      const media = imgUrl
        ? `<button type="button" class="inv-gallery__trigger inv-photo-frame" data-lightbox-open data-src="${escapeHtml(imgUrl)}" data-caption="${safeCap}" aria-label="Lihat foto ${safeCap}"><img class="inv-gallery__img" style="object-position:${pos};" src="${escapeHtml(imgUrl)}" alt="${safeCap}" width="900" height="1200" loading="lazy" decoding="async" />${frameOrn}</button>`
        : `<div class="inv-gallery__placeholder inv-photo-frame" aria-hidden="true">${frameOrn}</div>`;
      const caption = item.caption
        ? `<figcaption class="inv-gallery__caption">${safeCap}</figcaption>`
        : '';

      return `<figure class="inv-gallery__item"${buildAnimAttrs(section.anim, 'items', 'zoom-in', 700, idx * stagger)}>
        ${media}
        ${caption}
      </figure>`;
    })
    .join('\n');

  let body = `<p class="inv-gallery__empty">Belum ada foto di galeri.</p>`;
  if (items) {
    if (variant === 'carousel') {
      body = `<div class="inv-gallery__carousel-wrap" data-carousel-wrap>
        <button type="button" class="inv-gallery__carousel-btn inv-gallery__carousel-btn--prev" data-carousel-prev aria-label="Foto sebelumnya">&#8249;</button>
        <div class="inv-gallery__carousel" data-carousel-track>${items}</div>
        <button type="button" class="inv-gallery__carousel-btn inv-gallery__carousel-btn--next" data-carousel-next aria-label="Foto berikutnya">&#8250;</button>
      </div>`;
    } else if (variant === 'masonry') {
      body = `<div class="inv-gallery__masonry">${items}</div>`;
    } else {
      body = `<div class="inv-gallery__grid">${items}</div>`;
    }
  }

  const lightboxHtml = `<div class="inv-lightbox" data-lightbox hidden role="dialog" aria-modal="true" aria-label="Tampilan penuh foto">
  <div class="inv-lightbox__top">
    <button type="button" class="inv-lightbox__btn" data-lightbox-close aria-label="Tutup">&#10005;</button>
  </div>
  <div class="inv-lightbox__stage">
    <button type="button" class="inv-lightbox__btn" data-lightbox-prev aria-label="Foto sebelumnya">&#8249;</button>
    <img class="inv-lightbox__img" data-lightbox-img width="1200" height="900" alt="" />
    <button type="button" class="inv-lightbox__btn" data-lightbox-next aria-label="Foto berikutnya">&#8250;</button>
  </div>
  <p class="inv-lightbox__caption" data-lightbox-caption></p>
</div>`;

  const divider = renderDividerOrnament(ctx.project.theme.ornament);
  const html = `<section class="inv-gallery" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-gallery__wrap">
    ${divider}
    <h2 class="inv-gallery__heading"${headingAnim}>${escapeHtml(section.content.heading)}</h2>
    ${body}
  </div>
  ${lightboxHtml}
</section>`;

  return { html, css: GALLERY_CSS };
}
