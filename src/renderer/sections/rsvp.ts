import type { RsvpSection } from '../../types';
import { escapeHtml, sanitizeUrl } from '../escape';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const RSVP_CSS = `
.inv-rsvp {
  padding: var(--section-py) 1.25rem;
  background: var(--bg);
  color: var(--text);
}
.inv-rsvp__wrap {
  width: min(100%, 54rem);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.inv-rsvp__card,
.inv-rsvp__wishes {
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: var(--radius);
  padding: 1.75rem 1.35rem;
}
.inv-rsvp__preview-badge {
  margin: 0 auto 0.9rem;
  width: fit-content;
  max-width: 100%;
  padding: 0.32rem 0.7rem;
  border-radius: calc(var(--radius) * 0.5);
  border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  background: color-mix(in srgb, var(--accent) 12%, var(--surface));
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-weight: 600;
  text-align: center;
}
.inv-rsvp__heading {
  margin: 0;
  text-align: center;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5vw, 2.3rem);
  font-weight: 500;
}
.inv-rsvp__desc {
  margin: 0.6rem auto 1.4rem;
  text-align: center;
  max-width: 34ch;
  font-family: var(--font-body);
  font-size: 0.86rem;
  line-height: 1.6;
  opacity: 0.8;
}
.inv-rsvp__disabled {
  margin: 0;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.84rem;
  opacity: 0.75;
}
.inv-rsvp__form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  position: relative;
}
.inv-rsvp__row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}
@media (min-width: 420px) {
  .inv-rsvp__row {
    grid-template-columns: 1.4fr 1fr;
  }
}
.inv-rsvp__field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-family: var(--font-body);
  font-size: 0.8rem;
}
.inv-rsvp__input {
  width: 100%;
  padding: 0.65rem 0.8rem;
  border-radius: calc(var(--radius) * 0.5);
  border: 1px solid color-mix(in srgb, var(--text) 20%, transparent);
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.88rem;
}
.inv-rsvp__input:focus {
  outline: 2px solid color-mix(in srgb, var(--primary) 55%, transparent);
  outline-offset: 1px;
}
.inv-rsvp__hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
.inv-rsvp__actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin-top: 0.35rem;
}
.inv-rsvp__submit {
  width: 100%;
  padding: 0.78rem 1.25rem;
  border: 0;
  border-radius: calc(var(--radius) * 0.65);
  background: var(--primary);
  color: var(--surface);
  font-family: var(--font-body);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
}
.inv-rsvp__submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
.inv-rsvp__retry {
  width: 100%;
  padding: 0.62rem 1rem;
  border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent);
  border-radius: calc(var(--radius) * 0.65);
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.inv-rsvp__status {
  margin: 0.25rem 0 0;
  padding: 0.65rem 0.8rem;
  border-radius: calc(var(--radius) * 0.5);
  border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent);
  background: color-mix(in srgb, var(--primary) 10%, var(--surface));
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--text);
}
.inv-rsvp__status[data-state="error"] {
  border-color: color-mix(in srgb, var(--accent) 65%, transparent);
  background: color-mix(in srgb, var(--accent) 14%, var(--surface));
}
.inv-rsvp__wishes-title {
  margin: 0 0 1rem;
  font-family: var(--font-heading);
  font-size: 1.4rem;
  font-weight: 500;
  text-align: center;
}
.inv-rsvp__wishes-loading {
  margin: 0 0 0.75rem;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.78rem;
  opacity: 0.7;
}
.inv-rsvp__wish-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.inv-rsvp__wish {
  padding-bottom: 0.85rem;
  border-bottom: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
}
.inv-rsvp__wish:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.inv-rsvp__wish-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.inv-rsvp__wish-name {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.86rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.inv-rsvp__wish-status {
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--accent);
  white-space: nowrap;
}
.inv-rsvp__wish-msg {
  margin: 0.3rem 0 0;
  font-family: var(--font-body);
  font-size: 0.84rem;
  line-height: 1.55;
  opacity: 0.86;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.inv-rsvp__wish-time {
  margin: 0.3rem 0 0;
  font-family: var(--font-body);
  font-size: 0.7rem;
  opacity: 0.58;
}
.inv-rsvp__empty {
  margin: 0;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.82rem;
  opacity: 0.7;
}
.inv-rsvp__pagination {
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.inv-rsvp__page-btn {
  padding: 0.45rem 0.75rem;
  border-radius: calc(var(--radius) * 0.5);
  border: 1px solid color-mix(in srgb, var(--text) 20%, transparent);
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}
.inv-rsvp__page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.inv-rsvp__page-info {
  font-family: var(--font-body);
  font-size: 0.76rem;
  opacity: 0.75;
  text-align: center;
}
@media (min-width: 768px) {
  .inv-rsvp--split .inv-rsvp__wrap {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
    gap: 1.5rem;
  }
}
`.trim();

function serializeInitialWishes(wishes: RsvpSection['content']['wishes']): string {
  const normalized = (wishes ?? []).map((w) => ({
    nama: w.name,
    hadir: w.status,
    ucapan: w.message,
    waktu: '',
  }));
  return JSON.stringify(normalized)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function renderRsvpSection(
  section: RsvpSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 750, 0);
  const variantClass = section.variant === 'split' ? ' inv-rsvp--split' : '';
  const rsvpConfig = ctx.project.rsvp;
  const endpoint = sanitizeUrl(rsvpConfig.endpoint || '');
  const maxGuests = Math.max(1, Math.min(10, Math.round(rsvpConfig.maxGuests || 2)));
  const isPreview = ctx.mode === 'preview';

  const countOptions = Array.from({ length: maxGuests }, (_, i) => i + 1)
    .map((n) => `<option value="${n}">${n} orang</option>`)
    .join('');

  const msgField = section.content.showMessageField
    ? `<label class="inv-rsvp__field"><span>Ucapan / Doa</span><textarea class="inv-rsvp__input" name="ucapan" rows="3" maxlength="500" placeholder="Tulis doa atau ucapan hangat"></textarea></label>`
    : '';

  const previewBadge = isPreview
    ? `<p class="inv-rsvp__preview-badge">Mode pratinjau — pengiriman RSVP disimulasikan</p>`
    : '';

  const formMarkup = rsvpConfig.enabled
    ? `<form class="inv-rsvp__form" data-rsvp-form data-rsvp-state="idle" novalidate>
        <div class="inv-rsvp__hp" aria-hidden="true">
          <label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label>
        </div>
        <label class="inv-rsvp__field">
          <span>Nama lengkap</span>
          <input class="inv-rsvp__input" type="text" name="nama" maxlength="80" required placeholder="Nama lengkap Anda" autocomplete="name" />
        </label>
        <div class="inv-rsvp__row">
          <label class="inv-rsvp__field">
            <span>Kehadiran</span>
            <select class="inv-rsvp__input" name="hadir">
              <option value="hadir">Hadir</option>
              <option value="ragu">Belum pasti</option>
              <option value="tidak">Berhalangan</option>
            </select>
          </label>
          <label class="inv-rsvp__field">
            <span>Jumlah tamu</span>
            <select class="inv-rsvp__input" name="jumlah">
              ${countOptions}
            </select>
          </label>
        </div>
        ${msgField}
        <div class="inv-rsvp__actions">
          <button type="submit" class="inv-rsvp__submit">${escapeHtml(section.content.buttonText || 'Kirim Konfirmasi')}</button>
          <button type="button" class="inv-rsvp__retry" data-rsvp-retry hidden>Coba lagi</button>
        </div>
        <p class="inv-rsvp__status" data-rsvp-status data-state="idle" role="status" aria-live="polite" hidden></p>
      </form>`
    : `<p class="inv-rsvp__disabled">Formulir konfirmasi kehadiran sedang dinonaktifkan.</p>`;

  const wishesJson = serializeInitialWishes(section.content.wishes);
  const hasInitialWishes = (section.content.wishes?.length ?? 0) > 0;

  const html = `<section class="inv-rsvp${variantClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}" data-rsvp-section data-endpoint="${escapeHtml(endpoint)}" data-max-guests="${maxGuests}" data-render-mode="${escapeHtml(ctx.mode)}"${safeStyleAttr(bg.inlineStyle)}>
  <div class="inv-rsvp__wrap">
    <div class="inv-rsvp__card"${headingAnim}>
      ${previewBadge}
      <h2 class="inv-rsvp__heading">${escapeHtml(section.content.heading)}</h2>
      <p class="inv-rsvp__desc">${escapeHtml(section.content.description)}</p>
      ${formMarkup}
    </div>
    <div class="inv-rsvp__wishes"${headingAnim}>
      <h3 class="inv-rsvp__wishes-title">Daftar Ucapan</h3>
      <p class="inv-rsvp__wishes-loading" data-rsvp-wishes-loading hidden>Memuat ucapan terbaru...</p>
      <div class="inv-rsvp__wish-list" data-rsvp-list></div>
      <p class="inv-rsvp__empty" data-rsvp-empty${hasInitialWishes ? ' hidden' : ''}>Belum ada ucapan yang ditampilkan.</p>
      <div class="inv-rsvp__pagination" data-rsvp-pagination hidden>
        <button type="button" class="inv-rsvp__page-btn" data-rsvp-prev>Sebelumnya</button>
        <span class="inv-rsvp__page-info" data-rsvp-page-info>Halaman 1 dari 1</span>
        <button type="button" class="inv-rsvp__page-btn" data-rsvp-next>Berikutnya</button>
      </div>
      <script type="application/json" data-rsvp-initial-wishes>${wishesJson}</script>
    </div>
  </div>
</section>`;

  return { html, css: RSVP_CSS };
}
