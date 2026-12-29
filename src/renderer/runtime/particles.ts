export const PARTICLES_JS = `
(function initParticlesEngine() {
  var canvas = document.querySelector('[data-particles-canvas]');
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var root = document.querySelector('main[data-particles]');
  var type = root ? (root.getAttribute('data-particles') || 'none') : 'none';
  var rawDensity = root ? parseInt(root.getAttribute('data-particle-density') || '20', 10) : 0;
  var styles = getComputedStyle(document.documentElement);
  var primary = (styles.getPropertyValue('--primary') || '').trim() || 'currentColor';
  var accent = (styles.getPropertyValue('--accent') || '').trim() || primary;
  var textCol = (styles.getPropertyValue('--text') || '').trim() || accent;
  var surfaceCol = (styles.getPropertyValue('--surface') || '').trim() || accent;
  var palette = [accent, primary, surfaceCol, textCol];

  var w = 0;
  var h = 0;
  var dpr = 1;
  var rafId = 0;
  var running = false;
  var ambient = [];
  var bursts = [];

  function maxCount() {
    var cap = window.innerWidth < 768 ? 20 : 40;
    if (isNaN(rawDensity) || rawDensity <= 0) return 0;
    return Math.min(cap, Math.max(4, Math.round((rawDensity / 40) * cap)));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnAmbient(initial) {
    var rise = type === 'balloons' || type === 'hearts' || type === 'bubbles';
    var size = type === 'balloons' ? 9 + Math.random() * 6 :
               type === 'snow' || type === 'stars' || type === 'fireflies' || type === 'sparkles' ? 2 + Math.random() * 3 :
               5 + Math.random() * 5;
    return {
      x: Math.random() * (w || 390),
      y: initial ? Math.random() * (h || 700) : (rise ? h + 20 : -20),
      vx: (Math.random() - 0.5) * (type === 'confetti' ? 1.1 : 0.45),
      vy: rise ? -(0.4 + Math.random() * 0.7) : (type === 'fireflies' ? (Math.random() - 0.5) * 0.35 : 0.45 + Math.random() * 0.85),
      size: size,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.35 + Math.random() * 0.45
    };
  }

  function syncAmbientCount() {
    if (type === 'none') {
      ambient = [];
      return;
    }
    var target = maxCount();
    while (ambient.length < target) ambient.push(spawnAmbient(true));
    if (ambient.length > target) ambient.length = target;
  }

  function drawHeart(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(s, -s * 0.4, s * 0.6, -s, 0, -s * 0.3);
    ctx.bezierCurveTo(-s * 0.6, -s, -s, -s * 0.4, 0, s * 0.35);
    ctx.fill();
  }

  function drawStar(s) {
    ctx.beginPath();
    for (var i = 0; i < 5; i++) {
      var a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      var px = Math.cos(a) * s;
      var py = Math.sin(a) * s;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawParticle(p, t, forcedType) {
    var kind = forcedType || type;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = kind === 'fireflies'
      ? Math.max(0.08, p.alpha * (0.45 + 0.55 * Math.sin(t * 0.004 + p.phase)))
      : p.alpha;

    if (kind === 'petals') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'leaves') {
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.quadraticCurveTo(0, -p.size * 0.85, p.size, 0);
      ctx.quadraticCurveTo(0, p.size * 0.85, -p.size, 0);
      ctx.fill();
    } else if (kind === 'snow' || kind === 'fireflies' || kind === 'sparkles') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'bubbles') {
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 'stars') {
      drawStar(p.size * 1.15);
    } else if (kind === 'confetti') {
      ctx.fillRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
    } else if (kind === 'balloons') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.72, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, p.size);
      ctx.lineTo(0, p.size * 1.75);
      ctx.stroke();
    } else if (kind === 'hearts') {
      drawHeart(p.size);
    }
    ctx.restore();
  }

  function step(t) {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < ambient.length; i++) {
      var p = ambient[i];
      p.x += p.vx + Math.sin(t * 0.001 + p.phase) * 0.25;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > h + 30 || p.y < -30 || p.x < -30 || p.x > w + 30) {
        ambient[i] = spawnAmbient(false);
      }
      drawParticle(ambient[i], t);
    }

    for (var j = bursts.length - 1; j >= 0; j--) {
      var b = bursts[j];
      b.vy += 0.14;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vrot;
      b.life -= 1;
      b.alpha = Math.max(0, b.life / 90);
      drawParticle(b, t, 'confetti');
      if (b.life <= 0) bursts.splice(j, 1);
    }

    if (ambient.length > 0 || bursts.length > 0) {
      rafId = window.requestAnimationFrame(step);
    } else {
      running = false;
    }
  }

  function start() {
    if (running || document.hidden) return;
    if (ambient.length === 0 && bursts.length === 0) return;
    running = true;
    rafId = window.requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  window.__invBurstConfetti = function (originX, originY) {
    var count = window.innerWidth < 768 ? 18 : 30;
    var cx = typeof originX === 'number' ? originX : w * 0.5;
    var cy = typeof originY === 'number' ? originY : h * 0.55;
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2.5 + Math.random() * 5.2;
      bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3.8,
        size: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        phase: 0,
        color: palette[i % palette.length],
        alpha: 0.9,
        life: 65 + Math.floor(Math.random() * 35)
      });
    }
    start();
  };

  resize();
  syncAmbientCount();
  start();

  function onResize() {
    resize();
    syncAmbientCount();
    start();
  }
  function onVisibility() {
    if (document.hidden) stop();
    else start();
  }
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', function () {
    stop();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
  });
})();
`.trim();
