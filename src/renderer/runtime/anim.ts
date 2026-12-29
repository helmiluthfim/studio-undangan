import type { SectionType } from '../../types';
import { PARTICLES_JS } from './particles';
import { buildRsvpJs } from './rsvp';

export interface RuntimeFeatures {
  usedSections: ReadonlySet<SectionType>;
  hasMusic: boolean;
  hasNav: boolean;
  hasParticles: boolean;
  hasInteractions: boolean;
  hasScrollFx: boolean;
}

const DEFAULT_FEATURES: RuntimeFeatures = {
  usedSections: new Set<SectionType>([
    'cover',
    'hero',
    'profile',
    'events',
    'countdown',
    'location',
    'story',
    'gallery',
    'gift',
    'rsvp',
    'closing',
  ]),
  hasMusic: true,
  hasNav: true,
  hasParticles: true,
  hasInteractions: true,
  hasScrollFx: true,
};

export const BASE_ANIM_CSS = `
.js [data-anim]{opacity:0}
.js [data-anim].is-in{
  animation:var(--a) var(--dur,800ms) cubic-bezier(.22,1,.36,1) var(--delay,0ms) both}
[data-anim="fade"]{--a:fade}
[data-anim="fade-up"]{--a:fade-up}
[data-anim="fade-left"]{--a:fade-left}
[data-anim="zoom-in"]{--a:zoom-in}
[data-anim="flip-x"]{--a:flip-x}
[data-anim="blur-in"]{--a:blur-in}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes fade-up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes fade-left{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
@keyframes zoom-in{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@keyframes flip-x{from{opacity:0;transform:perspective(800px) rotateX(70deg)}to{opacity:1;transform:none}}
@keyframes blur-in{from{opacity:0;filter:blur(12px)}to{opacity:1;filter:none}}

.cover{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:#f4ede4;
  transition:transform 1.2s cubic-bezier(.76,0,.24,1),visibility 0s 1.2s}
.is-open .cover{transform:translateY(-100%);visibility:hidden}
.js body:not(.is-open){overflow:hidden}
html:not(.js) .cover{display:none}
.cover.no-transition{transition:none !important}

@media (prefers-reduced-motion:reduce){
  .js [data-anim],.js [data-anim].is-in{opacity:1;animation:none}
  .cover{transition:none}
}
`.trim();

function buildCountdownModule(): string {
  return `
  document.querySelectorAll('[data-countdown-target]').forEach((el) => {
    const expiredEl = el.parentElement?.querySelector('[data-cd-expired]');
    const update = () => {
      const target = new Date(el.getAttribute('data-countdown-target') || '').getTime();
      if (isNaN(target)) return;
      const diff = target - Date.now();
      if (diff <= 0) {
        el.hidden = true;
        if (expiredEl) expiredEl.hidden = false;
        return;
      }
      el.hidden = false;
      if (expiredEl) expiredEl.hidden = true;
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      const set = (k, v) => {
        const node = el.querySelector('[data-cd="' + k + '"]');
        if (!node) return;
        const formatted = String(v).padStart(2, '0');
        if (node.textContent !== formatted) {
          node.textContent = formatted;
          if (interactionsEnabled) {
            node.classList.remove('is-flip');
            void node.offsetWidth;
            node.classList.add('is-flip');
          }
        }
      };
      set('days', days);
      set('hours', hours);
      set('minutes', minutes);
      set('seconds', seconds);
    };
    update();
    registerCleanup(((id) => () => window.clearInterval(id))(window.setInterval(update, 1000)));
  });

  function formatIcsUtc(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().replace(/[-:]/g, '').replace(/\\.\\d{3}Z$/, 'Z');
  }
  function escapeIcs(text) {
    return String(text || '').replace(/\\\\/g, '\\\\\\\\').replace(/;/g, '\\\\;').replace(/,/g, '\\\\,').replace(/\\r?\\n/g, '\\\\n');
  }
  document.querySelectorAll('[data-download-ics]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-ics-title') || 'Acara';
      const start = formatIcsUtc(btn.getAttribute('data-ics-start') || '');
      const end = formatIcsUtc(btn.getAttribute('data-ics-end') || '') || start;
      const location = btn.getAttribute('data-ics-location') || '';
      const desc = btn.getAttribute('data-ics-desc') || '';
      if (!start) return;
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Studio Undangan//ID',
        'BEGIN:VEVENT',
        'UID:' + Date.now() + '@studioundangan',
        'DTSTAMP:' + formatIcsUtc(new Date().toISOString()),
        'DTSTART:' + start,
        'DTEND:' + end,
        'SUMMARY:' + escapeIcs(title),
        'LOCATION:' + escapeIcs(location),
        'DESCRIPTION:' + escapeIcs(desc),
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\\r\\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'undangan.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });`.trim();
}

function buildLocationModule(): string {
  return `
  document.querySelectorAll('[data-map-embed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const url = btn.getAttribute('data-map-src') || '';
      const holder = btn.closest('[data-map-container]');
      if (!url || !holder) return;
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('title', 'Peta lokasi acara');
      iframe.className = 'inv-location__iframe';
      holder.textContent = '';
      holder.appendChild(iframe);
    });
  });`.trim();
}

function buildStoryModule(): string {
  return `
  const storyTimelines = document.querySelectorAll('[data-story-progress]');
  if (storyTimelines.length) {
    let storyRaf = 0;
    const updateStories = () => {
      storyRaf = 0;
      const vh = window.innerHeight || 600;
      storyTimelines.forEach((tl) => {
        const rect = tl.getBoundingClientRect();
        const start = vh * 0.72;
        const raw = (start - rect.top) / Math.max(1, rect.height * 0.9);
        const clamped = Math.max(0, Math.min(1, raw));
        tl.style.setProperty('--story-progress', clamped.toFixed(3));
      });
    };
    const onStoryScroll = () => {
      if (!storyRaf) storyRaf = window.requestAnimationFrame(updateStories);
    };
    window.addEventListener('scroll', onStoryScroll, { passive: true });
    registerCleanup(() => {
      window.removeEventListener('scroll', onStoryScroll);
      if (storyRaf) window.cancelAnimationFrame(storyRaf);
    });
    updateStories();
  }`.trim();
}

function buildGalleryModule(): string {
  return `
  document.querySelectorAll('[data-carousel-wrap]').forEach((wrap) => {
    const track = wrap.querySelector('[data-carousel-track]');
    const prev = wrap.querySelector('[data-carousel-prev]');
    const next = wrap.querySelector('[data-carousel-next]');
    if (!track) return;
    if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -260, behavior: 'smooth' }));
    if (next) next.addEventListener('click', () => track.scrollBy({ left: 260, behavior: 'smooth' }));
  });

  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const lbImg = lightbox.querySelector('[data-lightbox-img]');
    const lbCap = lightbox.querySelector('[data-lightbox-caption]');
    const lbPrev = lightbox.querySelector('[data-lightbox-prev]');
    const lbNext = lightbox.querySelector('[data-lightbox-next]');
    const lbClose = lightbox.querySelector('[data-lightbox-close]');
    const triggers = Array.from(document.querySelectorAll('[data-lightbox-open]'));
    let activeIdx = 0;
    let touchStartX = 0;

    const showAt = (idx) => {
      if (!triggers.length || !lbImg) return;
      activeIdx = (idx + triggers.length) % triggers.length;
      const item = triggers[activeIdx];
      lbImg.src = item.getAttribute('data-src') || '';
      lbImg.alt = item.getAttribute('data-caption') || '';
      lbImg.classList.remove('is-swap');
      void lbImg.offsetWidth;
      lbImg.classList.add('is-swap');
      if (lbCap) lbCap.textContent = item.getAttribute('data-caption') || '';
    };
    const closeLb = () => {
      lightbox.hidden = true;
      document.documentElement.classList.remove('lb-open');
    };
    triggers.forEach((el, idx) => {
      el.addEventListener('click', () => {
        showAt(idx);
        lightbox.hidden = false;
        document.documentElement.classList.add('lb-open');
      });
    });
    if (lbPrev) lbPrev.addEventListener('click', () => showAt(activeIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showAt(activeIdx + 1));
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.clientX || 0;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0]?.clientX || 0;
      const dx = endX - touchStartX;
      if (Math.abs(dx) > 40) showAt(dx < 0 ? activeIdx + 1 : activeIdx - 1);
    }, { passive: true });
    const onLbKeyDown = (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') showAt(activeIdx - 1);
      else if (e.key === 'ArrowRight') showAt(activeIdx + 1);
    };
    document.addEventListener('keydown', onLbKeyDown);
    registerCleanup(() => document.removeEventListener('keydown', onLbKeyDown));
  }`.trim();
}

function buildGiftModule(): string {
  return `
  function copyFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (e) {
      return false;
    }
  }
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy-text') || '';
      if (!text) return;
      const markDone = () => {
        const prev = btn.getAttribute('data-orig-label') || btn.textContent;
        btn.setAttribute('data-orig-label', prev || 'Salin');
        btn.textContent = 'Tersalin';
        btn.setAttribute('data-copied', 'true');
        window.setTimeout(() => {
          btn.textContent = prev;
          btn.removeAttribute('data-copied');
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markDone).catch(() => {
          if (copyFallback(text)) markDone();
        });
      } else if (copyFallback(text)) {
        markDone();
      }
    });
  });`.trim();
}

function buildMusicModule(): string {
  return `
  const musicEl = document.querySelector('#music');
  const musicBtn = document.querySelector('[data-music-toggle]');
  let wasPlayingBeforeHide = false;
  if (musicEl && musicBtn) {
    const vol = parseFloat(musicBtn.getAttribute('data-volume') || '0.6');
    if (!isNaN(vol)) musicEl.volume = Math.max(0, Math.min(1, vol));
    const syncBtn = () => musicBtn.setAttribute('aria-pressed', String(!musicEl.paused));
    musicEl.addEventListener('play', syncBtn);
    musicEl.addEventListener('pause', syncBtn);
    musicBtn.addEventListener('click', () => {
      if (musicEl.paused) musicEl.play().catch(() => {});
      else musicEl.pause();
    });
    const onMusicVis = () => {
      if (document.hidden) {
        wasPlayingBeforeHide = !musicEl.paused;
        if (wasPlayingBeforeHide) musicEl.pause();
      } else if (wasPlayingBeforeHide) {
        musicEl.play().catch(() => {});
        wasPlayingBeforeHide = false;
      }
    };
    document.addEventListener('visibilitychange', onMusicVis);
    registerCleanup(() => document.removeEventListener('visibilitychange', onMusicVis));
  }`.trim();
}

function buildNavModule(): string {
  return `
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  if (navLinks.length && typeof IntersectionObserver !== 'undefined') {
    const linkMap = new Map(navLinks.map((a) => [a.getAttribute('data-nav-link'), a]));
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        navLinks.forEach((a) => a.classList.remove('is-active'));
        const active = linkMap.get(id);
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    linkMap.forEach((_, id) => {
      const target = id ? document.getElementById(id) : null;
      if (target) navIo.observe(target);
    });
    registerCleanup(() => navIo.disconnect());
  }`.trim();
}

function buildInteractionsModule(): string {
  return `
  if (interactionsEnabled && !reducedMotion) {
    document.querySelectorAll('.cover__button, .inv-rsvp__submit, .inv-countdown__btn, .inv-location__link, .inv-gift__copy').forEach((btn) => {
      btn.classList.add('inv-ripple-host');
      btn.addEventListener('pointerdown', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'inv-ripple';
        const d = Math.max(rect.width, rect.height);
        ripple.style.width = d + 'px';
        ripple.style.height = d + 'px';
        ripple.style.left = (e.clientX - rect.left) + 'px';
        ripple.style.top = (e.clientY - rect.top) + 'px';
        btn.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 600);
      });
    });

    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      document.querySelectorAll('.inv-profile__card, .inv-events__card, .inv-gift__card').forEach((card) => {
        card.setAttribute('data-tilt-card', '1');
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = 'perspective(700px) rotateY(' + (px * 6).toFixed(2) + 'deg) rotateX(' + (-py * 6).toFixed(2) + 'deg)';
        });
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      });
    }
  }`.trim();
}

function buildScrollFxModule(): string {
  return `
  if ((parallaxEnabled || scrollZoomEnabled) && !reducedMotion) {
    let effRaf = 0;
    const zoomTargets = scrollZoomEnabled ? Array.from(document.querySelectorAll('.inv-hero__img, .inv-story__img')) : [];
    const parallaxTargets = parallaxEnabled ? Array.from(document.querySelectorAll('.inv-hero, .inv-closing')) : [];
    const applyScrollFx = () => {
      effRaf = 0;
      const vh = window.innerHeight || 600;
      zoomTargets.forEach((img) => {
        const rect = img.getBoundingClientRect();
        const prog = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, vh + rect.height)));
        img.style.setProperty('--sz', prog.toFixed(3));
      });
      parallaxTargets.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const offset = Math.round(((rect.top + rect.height / 2 - vh / 2) / vh) * 28);
        const bgPosY = 50 + Math.max(-18, Math.min(18, offset));
        if (sec.style.backgroundImage) {
          sec.style.backgroundPositionY = bgPosY + '%';
        }
      });
    };
    const onEffScroll = () => {
      if (!effRaf) effRaf = window.requestAnimationFrame(applyScrollFx);
    };
    window.addEventListener('scroll', onEffScroll, { passive: true });
    registerCleanup(() => {
      window.removeEventListener('scroll', onEffScroll);
      if (effRaf) window.cancelAnimationFrame(effRaf);
    });
    applyScrollFx();
  }`.trim();
}

export function buildRuntimeJs(
  mode: 'preview' | 'export',
  features: RuntimeFeatures = DEFAULT_FEATURES,
): string {
  const { usedSections, hasMusic, hasNav, hasParticles, hasInteractions, hasScrollFx } =
    features;

  const extraBlocks: string[] = [];
  if (usedSections.has('countdown') || usedSections.has('events')) {
    extraBlocks.push(buildCountdownModule());
  }
  if (usedSections.has('location')) {
    extraBlocks.push(buildLocationModule());
  }
  if (usedSections.has('story')) {
    extraBlocks.push(buildStoryModule());
  }
  if (usedSections.has('gallery')) {
    extraBlocks.push(buildGalleryModule());
  }
  if (usedSections.has('gift')) {
    extraBlocks.push(buildGiftModule());
  }
  if (hasMusic) {
    extraBlocks.push(buildMusicModule());
  }
  if (hasNav) {
    extraBlocks.push(buildNavModule());
  }
  if (hasInteractions) {
    extraBlocks.push(buildInteractionsModule());
  }
  if (hasScrollFx) {
    extraBlocks.push(buildScrollFxModule());
  }

  const extrasBody = extraBlocks.length
    ? `\n\n${extraBlocks.join('\n\n')}`
    : '';

  const coreJs = `
document.documentElement.classList.add('js');

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    /* localStorage dapat diblokir di iframe sandbox atau mode privat */
  }
}

var __activeObserver = null;
var __invCleanups = [];
function registerCleanup(fn) {
  if (typeof fn === 'function') __invCleanups.push(fn);
}
window.addEventListener('pagehide', function () {
  while (__invCleanups.length) {
    try { __invCleanups.pop()(); } catch (e) {}
  }
  if (__activeObserver) {
    __activeObserver.disconnect();
    __activeObserver = null;
  }
});

function startAnimations() {
  if (__activeObserver) {
    __activeObserver.disconnect();
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) {
        el.classList.add('is-in');
        if (!el.hasAttribute('data-repeat')) io.unobserve(el);
      } else if (el.hasAttribute('data-repeat')) {
        el.classList.remove('is-in');
      }
    });
  }, { threshold: 0.15 });
  __activeObserver = io;

  document.querySelectorAll('[data-anim]').forEach((el) => {
    if (el.dataset.dur) el.style.setProperty('--dur', el.dataset.dur + 'ms');
    if (el.dataset.delay) el.style.setProperty('--delay', el.dataset.delay + 'ms');
    io.observe(el);
  });
}

function initGuestName() {
  const name = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 80);
  const el = document.querySelector('[data-guest]');
  if (el) el.textContent = name || 'Tamu Undangan';
}

function initCover() {
  const btn = document.querySelector('[data-open]');
  const music = document.querySelector('#music');
  const open = () => {
    document.body.classList.add('is-open');
    safeStorageSet('inv_cover_open', '1');
    if (music) music.play().catch(() => {});${
      mode === 'preview'
        ? `\n    if (window.parent && window.parent !== window) {\n      window.parent.postMessage({ type: 'preview:open' }, '*');\n    }`
        : ''
    }
    const t = setTimeout(startAnimations, 600);
    registerCleanup(() => clearTimeout(t));
  };
  if (btn) btn.addEventListener('click', open, { once: true });
  else open();
}

function initTextSplits() {
  document.querySelectorAll('[data-anim="text-char"], [data-anim="text-word"], [data-anim="typewriter"]').forEach((el) => {
    if (el.getAttribute('data-split-done') === '1') return;
    const raw = (el.textContent || '').trim();
    if (!raw) return;
    const modeType = el.getAttribute('data-anim');
    el.setAttribute('aria-label', raw);
    el.setAttribute('data-split-done', '1');
    const dur = parseInt(el.getAttribute('data-dur') || '900', 10) || 900;
    const baseDelay = parseInt(el.getAttribute('data-delay') || '0', 10) || 0;

    el.textContent = '';
    const words = raw.split(/\\s+/);
    let idx = 0;
    const totalChars = raw.replace(/\\s+/g, '').length || 1;
    const stepMs = modeType === 'text-word'
      ? Math.max(45, Math.min(180, Math.round(dur / Math.max(1, words.length))))
      : Math.max(16, Math.min(75, Math.round((dur * 0.65) / totalChars)));

    words.forEach((word, wIdx) => {
      const wSpan = document.createElement('span');
      wSpan.className = modeType === 'text-word' ? 'inv-word inv-w-token' : 'inv-word';
      wSpan.setAttribute('aria-hidden', 'true');
      if (modeType === 'text-word') {
        wSpan.textContent = word;
        wSpan.style.setProperty('--ci-delay', (baseDelay + idx * stepMs) + 'ms');
        idx += 1;
      } else {
        Array.from(word).forEach((ch) => {
          const cSpan = document.createElement('span');
          cSpan.className = 'inv-char';
          cSpan.textContent = ch;
          cSpan.style.setProperty('--ci-delay', (baseDelay + idx * stepMs) + 'ms');
          wSpan.appendChild(cSpan);
          idx += 1;
        });
      }
      el.appendChild(wSpan);
      if (wIdx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
    });
  });
}

function initExtras() {
  const mainRoot = document.querySelector('main');
  const interactionsEnabled = mainRoot ? mainRoot.getAttribute('data-interactions') !== 'false' : true;
  const parallaxEnabled = mainRoot ? mainRoot.getAttribute('data-parallax') === 'true' : false;
  const scrollZoomEnabled = mainRoot ? mainRoot.getAttribute('data-scroll-zoom') === 'true' : false;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;${extrasBody}
}

initTextSplits();
initGuestName();
initCover();
initExtras();
`.trim();

  const parts: string[] = [coreJs];
  if (hasParticles) {
    parts.push(PARTICLES_JS);
  }
  if (usedSections.has('rsvp')) {
    parts.push(buildRsvpJs(mode));
  }

  if (mode !== 'preview') {
    return parts.join('\n\n');
  }

  const previewBridgeJs = `
(function initPreviewBridge() {
  var scrollRaf = 0;

  function reportScroll() {
    scrollRaf = 0;
    window.parent.postMessage({
      type: 'preview:scroll',
      scrollY: window.scrollY || document.documentElement.scrollTop || 0
    }, '*');
  }

  window.addEventListener('scroll', function () {
    if (!scrollRaf) {
      scrollRaf = window.requestAnimationFrame(reportScroll);
    }
  }, { passive: true });

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var section = target.closest('[data-section-id]');
    if (!section) return;
    var sectionId = section.getAttribute('data-section-id');
    if (!sectionId) return;
    window.parent.postMessage({
      type: 'preview:select-section',
      sectionId: sectionId
    }, '*');
  }, true);

  function replayAnimations() {
    var items = document.querySelectorAll('[data-anim]');
    items.forEach(function (el) {
      el.classList.remove('is-in');
    });
    void document.body.offsetHeight;
    startAnimations();
  }

  function restoreState(payload) {
    var cover = document.querySelector('.cover');
    if (payload.isOpen) {
      if (cover) cover.classList.add('no-transition');
      document.body.classList.add('is-open');
      if (typeof payload.scrollY === 'number' && isFinite(payload.scrollY)) {
        window.scrollTo(0, Math.max(0, payload.scrollY));
      }
      startAnimations();
      window.requestAnimationFrame(function () {
        if (cover) cover.classList.remove('no-transition');
      });
    } else if (cover) {
      document.body.classList.remove('is-open');
    }
  }

  function applyHighlight(sectionId) {
    document.querySelectorAll('[data-section-id]').forEach(function (el) {
      if (sectionId && el.getAttribute('data-section-id') === sectionId) {
        el.setAttribute('data-selected', 'true');
      } else {
        el.removeAttribute('data-selected');
      }
    });
  }

  function testElement(sectionId, elementKey) {
    var sec = null;
    if (sectionId) {
      var allSections = document.querySelectorAll('[data-section-id]');
      for (var i = 0; i < allSections.length; i++) {
        if (allSections[i].getAttribute('data-section-id') === sectionId) {
          sec = allSections[i];
          break;
        }
      }
    }
    if (!sec) return;
    if (typeof sec.scrollIntoView === 'function' && !sec.classList.contains('cover')) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    var targets = [];
    if (elementKey) {
      var keyed = sec.querySelectorAll('[data-anim-key]');
      for (var j = 0; j < keyed.length; j++) {
        if (keyed[j].getAttribute('data-anim-key') === elementKey) {
          targets.push(keyed[j]);
        }
      }
    }
    if (!targets.length) {
      targets = Array.from(sec.querySelectorAll('[data-anim]'));
    }
    targets.forEach(function (el) {
      el.classList.remove('is-in');
      void el.offsetWidth;
    });
    window.setTimeout(function () {
      targets.forEach(function (el) {
        if (el.dataset.dur) el.style.setProperty('--dur', el.dataset.dur + 'ms');
        if (el.dataset.delay) el.style.setProperty('--delay', el.dataset.delay + 'ms');
        el.classList.add('is-in');
      });
    }, 60);
  }

  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'preview:restore') {
      restoreState(data);
    } else if (data.type === 'preview:replay') {
      replayAnimations();
    } else if (data.type === 'preview:highlight') {
      applyHighlight(typeof data.sectionId === 'string' ? data.sectionId : '');
    } else if (data.type === 'preview:test-element') {
      testElement(
        typeof data.sectionId === 'string' ? data.sectionId : '',
        typeof data.elementKey === 'string' ? data.elementKey : ''
      );
    }
  });

  window.parent.postMessage({ type: 'preview:ready' }, '*');
})();
`.trim();

  parts.push(previewBridgeJs);
  return parts.join('\n\n');
}
