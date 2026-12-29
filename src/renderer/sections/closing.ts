import type { ClosingSection } from '../../types';
import { escapeHtml } from '../escape';
import { renderCornerOrnaments, renderDividerOrnament } from '../ornaments';
import {
  buildAnimAttrs,
  buildBackgroundStyle,
  safeStyleAttr,
  type RenderedSection,
  type SectionRenderContext,
} from './helpers';

export const CLOSING_CSS = `
.inv-closing {
  position: relative;
  padding: calc(var(--section-py) + 0.5rem) 1.5rem calc(var(--section-py) + 1.5rem);
  background: var(--bg);
  color: var(--text);
  text-align: center;
}
.inv-closing--media {
  color: var(--on-media);
}
.inv-closing__wrap {
  width: min(100%, 34rem);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.inv-closing__ornament {
  width: 2.5rem;
  height: 1px;
  background: var(--accent);
  margin-bottom: 1.5rem;
}
.inv-closing__heading {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(1.85rem, 5vw, 2.5rem);
  font-weight: 500;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.inv-closing__message {
  margin: 1rem auto 0;
  max-width: 34ch;
  font-family: var(--font-body);
  font-size: 0.92rem;
  line-height: 1.7;
  opacity: 0.85;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.inv-closing__signature {
  margin: 1.75rem 0 0;
  font-family: var(--font-heading);
  font-size: 1.75rem;
  font-weight: 500;
  color: var(--primary);
  overflow-wrap: anywhere;
}
.inv-closing--media .inv-closing__signature {
  color: currentColor;
}
`.trim();

export function renderClosingSection(
  section: ClosingSection,
  ctx: SectionRenderContext,
): RenderedSection {
  const { colors } = ctx.project.theme;
  const bg = buildBackgroundStyle(section.style, ctx.assetUrl, colors);
  const heading = escapeHtml(section.content.heading);
  const message = escapeHtml(section.content.message);
  const signature = escapeHtml(section.content.signature);
  const headingAnim = buildAnimAttrs(section.anim, 'heading', 'fade-up', 800, 0);
  const bodyAnim = buildAnimAttrs(section.anim, 'message', 'blur-in', 900, 120);
  const modClass = bg.hasDarkBackdrop ? ' inv-closing--media' : '';
  const corners = renderCornerOrnaments(ctx.project.theme.ornament);
  const divider = renderDividerOrnament(ctx.project.theme.ornament);

  const html = `<section class="inv-closing inv-ornament-box${modClass}" id="${escapeHtml(section.id)}" data-section-id="${escapeHtml(section.id)}"${safeStyleAttr(bg.inlineStyle)}>
  ${corners}
  <footer class="inv-closing__wrap">
    ${divider || '<span class="inv-closing__ornament" aria-hidden="true"></span>'}
    <h2 class="inv-closing__heading"${headingAnim}>${heading}</h2>
    <p class="inv-closing__message"${bodyAnim}>${message}</p>
    <p class="inv-closing__signature"${headingAnim}>${signature}</p>
  </footer>
</section>`;

  return { html, css: CLOSING_CSS };
}
