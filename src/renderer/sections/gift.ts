import type { GiftSection } from '../../types';
import { escapeHtml, sanitizeMediaUrl } from '../escape';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const GIFT_CSS = `
.inv-gift {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
  text-align: center;
}
.inv-gift__wrap {
  width: min(100%, 44rem);
  margin: 0 auto;
}
.inv-gift__heading {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-gift__desc {
  margin: 0.75rem auto 1.5rem;
  max-width: 36ch;
  font-family: var(--font-body);
  font-size: 0.88rem;
  line-height: 1.65;
  opacity: 0.82;
}
.inv-gift__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 0.85rem;
}
.inv-gift__card {
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.5rem 1.25rem;
}
.inv-gift--compact .inv-gift__list {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  overflow: hidden;
  text-align: left;
}
.inv-gift--compact .inv-gift__card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border: 0;
  border-radius: 0;
  padding: 1rem 1.25rem;
}
.inv-gift--compact .inv-gift__card + .inv-gift__card {
  border-top: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
}
.inv-gift--compact .inv-gift__copy {
  margin-top: 0;
}
.inv-gift__bank {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
}
.inv-gift__num {
  margin: 0.35rem 0 0;
  font-family: var(--font-body);
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
}
.inv-gift__name {
  margin: 0.2rem 0 0;
  font-family: var(--font-body);
  font-size: 0.8rem;
  opacity: 0.75;
}
.inv-gift__copy {
  margin-top: 1rem;
  padding: 0.48rem 1rem;
  border-radius: calc(var(--radius) * 0.6);
  border: 1px solid var(--primary);
  background: transparent;
  color: var(--primary);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}
.inv-gift__copy[data-copied="true"] {
  background: var(--primary);
  color: var(--surface);
}
.inv-gift__qris {
  margin: 1.25rem auto 0;
  max-width: 15rem;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1rem;
}
.inv-gift__qris-img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: contain;
  display: block;
}
.inv-gift__qris-cap {
  margin: 0.6rem 0 0;
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary);
}
.inv-gift__address-box {
  margin: 1.25rem auto 0;
  max-width: 28rem;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.15rem 1.25rem;
}
.inv-gift__address-text {
  margin: 0.35rem 0 0;
  font-family: var(--font-body);
  font-size: 0.84rem;
  line-height: 1.55;
  opacity: 0.82;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
`.trim();

export function renderGiftSection(
  section: GiftSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const variantClass = section.variant === 'compact' ? ' inv-gift--compact' : '';

  const accounts = section.content.accounts
    .map(
      (acc) => `<article class="inv-gift__card"${headingAnim}>
        <div>
          <p class="inv-gift__bank">${escapeHtml(acc.bank)}</p>
          <p class="inv-gift__num">${escapeHtml(acc.accountNumber)}</p>
          <p class="inv-gift__name">a.n. ${escapeHtml(acc.accountName)}</p>
        </div>
        <button type="button" class="inv-gift__copy" data-copy-text="${escapeHtml(acc.accountNumber)}">Salin</button>
      </article>`,
    )
    .join('\n');

  const qrisUrl = sanitizeMediaUrl(
    section.content.qrisMediaId ? ctx.assetUrl(section.content.qrisMediaId) : '',
  );
  const qrisHtml = qrisUrl
    ? `<figure class="inv-gift__qris"${headingAnim}>
        <img class="inv-gift__qris-img" src="${escapeHtml(qrisUrl)}" alt="Kode QRIS" width="480" height="480" loading="lazy" decoding="async" />
        <figcaption class="inv-gift__qris-cap">Pindai QRIS</figcaption>
      </figure>`
    : '';

  const addressHtml = section.content.address
    ? `<div class="inv-gift__address-box"${headingAnim}>
        <p class="inv-gift__bank">Kirim Kado</p>
        <p class="inv-gift__address-text">${escapeHtml(section.content.address)}</p>
        <button type="button" class="inv-gift__copy" data-copy-text="${escapeHtml(section.content.address)}">Salin Alamat</button>
      </div>`
    : '';

  const html = `<section class="inv-gift${variantClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-gift__wrap">
    <h2 class="inv-gift__heading"${headingAnim}>${escapeHtml(section.content.heading)}</h2>
    <p class="inv-gift__desc"${headingAnim}>${escapeHtml(section.content.description)}</p>
    <div class="inv-gift__list">
      ${accounts}
    </div>
    ${qrisHtml}
    ${addressHtml}
  </div>
</section>`;

  return { html, css: GIFT_CSS };
}
