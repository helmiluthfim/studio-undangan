export const EXTRA_ANIM_CSS = `
/* ===== 1. PEMBUKA SAMPUL (7 variasi: CSS transform 3D & clip-path) ===== */
.cover {
  perspective: 1400px;
  overflow: hidden;
  transition:
    transform calc(1100ms * var(--anim-scale, 1)) cubic-bezier(.76, 0, .24, 1),
    opacity calc(900ms * var(--anim-scale, 1)) ease,
    clip-path calc(1100ms * var(--anim-scale, 1)) cubic-bezier(.76, 0, .24, 1),
    visibility 0s calc(1200ms * var(--anim-scale, 1));
}
.cover__panel {
  position: absolute;
  pointer-events: none;
  background: color-mix(in srgb, var(--primary) 24%, var(--bg));
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  z-index: 0;
  transition:
    transform calc(1050ms * var(--anim-scale, 1)) cubic-bezier(.76, 0, .24, 1),
    opacity calc(850ms * var(--anim-scale, 1)) ease;
}
.cover__panel--left,
.cover__panel--right {
  top: 0;
  bottom: 0;
  width: 50%;
}
.cover__panel--left { left: 0; transform-origin: left center; }
.cover__panel--right { right: 0; transform-origin: right center; }
.cover__flap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 46%;
  pointer-events: none;
  background: color-mix(in srgb, var(--primary) 20%, var(--bg));
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform-origin: top center;
  z-index: 0;
  transition:
    transform calc(950ms * var(--anim-scale, 1)) cubic-bezier(.68, 0, .22, 1),
    opacity calc(700ms * var(--anim-scale, 1)) ease;
}
.cover__inner {
  position: relative;
  z-index: 2;
  transition:
    transform calc(900ms * var(--anim-scale, 1)) cubic-bezier(.22, 1, .36, 1),
    opacity calc(700ms * var(--anim-scale, 1)) ease;
}

/* Sembunyikan panel ekstra kecuali mode yang membutuhkannya */
.cover__panel,
.cover__flap {
  opacity: 0;
}
[data-opening="curtain"] .cover__panel,
[data-opening="gate"] .cover__panel {
  opacity: 1;
}
[data-opening="envelope"] .cover__flap {
  opacity: 1;
}

/* Slide up (geser ke atas) */
.is-open [data-opening="slide-up"].cover {
  transform: translateY(-100%);
  visibility: hidden;
}

/* Curtain (tirai kiri-kanan) */
.is-open [data-opening="curtain"].cover {
  transform: none;
  opacity: 0;
  visibility: hidden;
}
.is-open [data-opening="curtain"] .cover__panel--left {
  transform: translateX(-102%);
}
.is-open [data-opening="curtain"] .cover__panel--right {
  transform: translateX(102%);
}
.is-open [data-opening="curtain"] .cover__inner {
  transform: translateY(-28px) scale(0.95);
  opacity: 0;
}

/* Envelope (amplop terbuka 3D) */
.is-open [data-opening="envelope"].cover {
  transform: none;
  opacity: 0;
  visibility: hidden;
}
.is-open [data-opening="envelope"] .cover__flap {
  transform: perspective(1000px) rotateX(175deg);
}
.is-open [data-opening="envelope"] .cover__inner {
  transform: translateY(-60px) scale(0.92);
  opacity: 0;
}

/* Gate (gerbang berayun 3D) */
.is-open [data-opening="gate"].cover {
  transform: none;
  opacity: 0;
  visibility: hidden;
}
.is-open [data-opening="gate"] .cover__panel--left {
  transform: perspective(1200px) rotateY(-105deg);
}
.is-open [data-opening="gate"] .cover__panel--right {
  transform: perspective(1200px) rotateY(105deg);
}
.is-open [data-opening="gate"] .cover__inner {
  transform: scale(1.08);
  opacity: 0;
}

/* Book (buku membuka ke kiri) */
[data-opening="book"].cover {
  transform-origin: left center;
}
.is-open [data-opening="book"].cover {
  transform: perspective(1400px) rotateY(-95deg);
  opacity: 0;
  visibility: hidden;
}

/* Circle (lingkaran membesar/mengecil dengan clip-path) */
[data-opening="circle"].cover {
  clip-path: circle(140% at 50% 50%);
}
.is-open [data-opening="circle"].cover {
  transform: none;
  clip-path: circle(0% at 50% 50%);
  visibility: hidden;
}

/* Fade (pudar lembut) */
.is-open [data-opening="fade"].cover,
.is-open [data-opening="zoom"].cover {
  transform: scale(1.06);
  opacity: 0;
  visibility: hidden;
}
[data-opening="none"].cover {
  transition: none !important;
}

/* ===== 2. MUNCUL SAAT DIGULIR (hanya transform, opacity, clip-path, filter) ===== */
[data-anim="fade-down"] { --a: fade-down; }
[data-anim="fade-right"] { --a: fade-right; }
[data-anim="zoom-out"] { --a: zoom-out; }
[data-anim="flip-y"] { --a: flip-y; }
[data-anim="rotate-in"] { --a: rotate-in; }
[data-anim="bounce-in"] { --a: bounce-in; }
[data-anim="slide-reveal"] { --a: slide-reveal; }

@keyframes fade-down {
  from { opacity: 0; transform: translateY(-36px); }
  to { opacity: 1; transform: none; }
}
@keyframes fade-right {
  from { opacity: 0; transform: translateX(-40px); }
  to { opacity: 1; transform: none; }
}
@keyframes zoom-out {
  from { opacity: 0; transform: scale(1.18); }
  to { opacity: 1; transform: none; }
}
@keyframes flip-y {
  from { opacity: 0; transform: perspective(800px) rotateY(70deg); }
  to { opacity: 1; transform: none; }
}
@keyframes rotate-in {
  from { opacity: 0; transform: rotate(-10deg) scale(0.86); }
  to { opacity: 1; transform: none; }
}
@keyframes bounce-in {
  0% { opacity: 0; transform: scale(0.72) translateY(24px); }
  60% { opacity: 1; transform: scale(1.05) translateY(-4px); }
  80% { transform: scale(0.98) translateY(2px); }
  100% { opacity: 1; transform: none; }
}
@keyframes slide-reveal {
  from { opacity: 0; clip-path: inset(0 100% 0 0); transform: translateX(-16px); }
  to { opacity: 1; clip-path: inset(0 0 0 0); transform: none; }
}

/* ===== 3. ANIMASI TEKS (tidak memutus kata di tengah baris) ===== */
.inv-word {
  display: inline-block;
  white-space: nowrap;
}
.inv-char,
.inv-w-token {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.45em);
}
.js [data-anim="text-char"],
.js [data-anim="text-word"],
.js [data-anim="typewriter"],
.js [data-anim="shimmer"],
.js [data-anim="underline-draw"] {
  opacity: 1;
}
.js [data-anim="text-char"].is-in,
.js [data-anim="text-word"].is-in,
.js [data-anim="typewriter"].is-in,
.js [data-anim="shimmer"].is-in,
.js [data-anim="underline-draw"].is-in {
  animation: none;
}
[data-anim="text-char"].is-in .inv-char {
  animation: char-in calc(520ms * var(--anim-scale, 1)) cubic-bezier(.22, 1, .36, 1) var(--ci-delay, 0ms) both;
}
[data-anim="text-word"].is-in .inv-w-token {
  animation: char-in calc(600ms * var(--anim-scale, 1)) cubic-bezier(.22, 1, .36, 1) var(--ci-delay, 0ms) both;
}
[data-anim="typewriter"].is-in .inv-char {
  animation: type-in calc(140ms * var(--anim-scale, 1)) steps(1, end) var(--ci-delay, 0ms) both;
}
@keyframes char-in {
  from { opacity: 0; transform: translateY(0.45em) scale(0.95); }
  to { opacity: 1; transform: none; }
}
@keyframes type-in {
  from { opacity: 0; transform: none; }
  to { opacity: 1; transform: none; }
}

/* Sapuan kilau emas */
[data-anim="shimmer"] {
  position: relative;
  display: inline-block;
  background: linear-gradient(
    110deg,
    currentColor 25%,
    var(--accent) 50%,
    currentColor 75%
  );
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
[data-anim="shimmer"].is-in {
  animation: shimmer-sweep calc(1800ms * var(--anim-scale, 1)) ease-in-out var(--delay, 0ms) both;
}
@keyframes shimmer-sweep {
  from { opacity: 0; background-position: 180% 0; filter: brightness(0.95); }
  30% { opacity: 1; }
  to { opacity: 1; background-position: -40% 0; filter: brightness(1); }
}

/* Garis bawah tergambar */
[data-anim="underline-draw"] {
  position: relative;
  display: inline-block;
  padding-bottom: 0.2em;
}
[data-anim="underline-draw"]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--accent);
  transform-origin: left center;
  transform: scaleX(0);
  opacity: 0.85;
}
[data-anim="underline-draw"].is-in::after {
  animation: underline-in calc(950ms * var(--anim-scale, 1)) cubic-bezier(.22, 1, .36, 1) var(--delay, 0ms) both;
}
@keyframes underline-in {
  from { transform: scaleX(0); opacity: 0; }
  to { transform: scaleX(1); opacity: 0.9; }
}

/* ===== 4. KANVAS PARTIKEL ===== */
.inv-particles {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 25;
}

/* ===== 5. GERAK TERUS-MENERUS (CSS keyframes infinite) ===== */
[data-idle="float"] .inv-orn-divider svg { animation: idle-float 4.8s ease-in-out infinite; }
[data-idle="sway"] .inv-orn-divider svg { animation: idle-sway 4.2s ease-in-out infinite; transform-origin: center top; }
[data-idle="pulse"] .inv-orn-divider svg,
[data-idle="pulse"] .inv-orn-corner svg { animation: idle-pulse 3.6s ease-in-out infinite; }
[data-idle="spin-slow"] .inv-orn-divider svg { animation: idle-spin 18s linear infinite; }
[data-idle="drift"] .inv-orn-divider svg { animation: idle-drift 9s ease-in-out infinite; }

@keyframes idle-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes idle-sway {
  0%, 100% { transform: rotate(-2.5deg); }
  50% { transform: rotate(2.5deg); }
}
@keyframes idle-pulse {
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.06); opacity: 1; }
}
@keyframes idle-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes idle-drift {
  0%, 100% { transform: translateX(-10px); }
  50% { transform: translateX(10px); }
}

/* ===== 6. ORNAMEN SVG TERGAMBAR BERTAHAP ===== */
.js .inv-orn-divider svg path,
.js .inv-orn-divider svg ellipse,
.js .inv-orn-corner svg path {
  stroke-dasharray: 240;
  stroke-dashoffset: 240;
  transition: stroke-dashoffset calc(1300ms * var(--anim-scale, 1)) cubic-bezier(.22, 1, .36, 1);
}
.is-open .inv-orn-divider svg path,
.is-open .inv-orn-divider svg ellipse,
.is-open .inv-orn-corner svg path,
.inv-orn-divider.is-in svg path,
.inv-orn-divider.is-in svg ellipse {
  stroke-dashoffset: 0;
}

/* ===== 7. EFEK GULIR & KEN BURNS GALERI ===== */
[data-scroll-zoom="true"] .inv-hero__img,
[data-scroll-zoom="true"] .inv-story__img {
  transform: scale(calc(1 + var(--sz, 0) * 0.14));
  will-change: transform;
}
[data-ken-burns="true"] .inv-gallery__img {
  animation: ken-burns 14s ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes ken-burns {
  from { transform: scale(1) translate(0, 0); }
  to { transform: scale(1.1) translate(-1.5%, -1.5%); }
}

/* ===== 8. INTERAKSI (riak tombol, kartu miring 3D, angka flip) ===== */
.inv-ripple-host {
  position: relative;
  overflow: hidden;
}
.inv-ripple {
  position: absolute;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 32%, transparent);
  transform: translate(-50%, -50%) scale(0);
  opacity: 0.7;
  pointer-events: none;
  animation: inv-ripple-anim 550ms cubic-bezier(.22, 1, .36, 1) forwards;
}
@keyframes inv-ripple-anim {
  to { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
}
.inv-countdown__num.is-flip {
  animation: cd-flip 420ms cubic-bezier(.22, 1, .36, 1);
}
@keyframes cd-flip {
  0% { transform: perspective(360px) rotateX(-65deg); opacity: 0.4; }
  100% { transform: perspective(360px) rotateX(0deg); opacity: 1; }
}
[data-tilt-card] {
  transition: transform 220ms ease;
  will-change: transform;
}

/* Transisi halus galeri lightbox */
.inv-lightbox:not([hidden]) {
  animation: lb-fade 220ms ease both;
}
.inv-lightbox__img.is-swap {
  animation: lb-swap 280ms cubic-bezier(.22, 1, .36, 1) both;
}
@keyframes lb-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes lb-swap {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

/* ===== 9. AKSESIBILITAS prefers-reduced-motion ===== */
@media (prefers-reduced-motion: reduce) {
  [data-anim],
  [data-anim].is-in,
  .inv-char,
  .inv-w-token,
  .inv-orn-divider svg,
  .inv-orn-corner svg,
  .inv-gallery__img,
  .inv-lightbox,
  .inv-lightbox__img,
  .inv-countdown__num.is-flip,
  .inv-ripple {
    opacity: 1 !important;
    transform: none !important;
    clip-path: none !important;
    filter: none !important;
    animation: none !important;
    transition: none !important;
  }
  .js .inv-orn-divider svg path,
  .js .inv-orn-divider svg ellipse,
  .js .inv-orn-corner svg path {
    stroke-dashoffset: 0 !important;
    transition: none !important;
  }
  .inv-particles {
    display: none !important;
  }
}
`.trim();
