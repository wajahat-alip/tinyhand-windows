/**
 * TinyHand Windows — Cohesive Motion Layers Engine
 * 1. GravityParticlesBg  : Fixed ambient field with gentle drift & cursor repulsion (paused inside .stage-window)
 * 2. CometInkTrail       : Velocity-adaptive Chaikin cursor ribbon (suppressed over interactive controls & Stage)
 * 3. HeroLetterDrop      : Accessible word-safe H1 character spring drop & subtle scroll lift
 * 4. FooterDotmark       : Full-width halftone "WAJAHAT" dot matrix with water-parting swirl physics
 */

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isCoarsePointer = () =>
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* =================================================================
     1. Gravity Particles Page Background
     ================================================================= */
  class GravityParticlesBg {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.particles = [];
      this.pointer = { x: -9999, y: -9999, active: false };
      this.rafId = null;

      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);

      this.resize();
      this.spawnParticles(86);

      if (prefersReducedMotion()) {
        this.draw();
        return;
      }

      window.addEventListener('resize', this.resize, { passive: true });
      window.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'touch') return;
          const target = e.target && e.target.nodeType === 1 ? e.target : null;
          if (target && target.closest('.stage-window, dialog[open]')) {
            this.pointer.active = false;
            return;
          }
          this.pointer.x = e.clientX;
          this.pointer.y = e.clientY;
          this.pointer.active = true;
        },
        { passive: true }
      );

      document.addEventListener('pointerleave', () => {
        this.pointer.active = false;
      });

      window.addEventListener('blur', () => {
        this.pointer.active = false;
      });

      this.start();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (prefersReducedMotion() && this.particles.length) {
        this.draw();
      }
    }

    spawnParticles(count) {
      this.particles = Array.from({ length: count }, (_, i) => {
        const isLime = i % 7 === 0;
        return {
          bx: Math.random() * this.width,
          by: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.06 - Math.random() * 0.18,
          dx: 0,
          dy: 0,
          r: 1.0 + Math.random() * 1.2,
          baseAlpha: isLime ? 0.24 + Math.random() * 0.22 : 0.16 + Math.random() * 0.28,
          isLime,
          glow: 0,
        };
      });
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = '#090A0F';
      ctx.fillRect(0, 0, w, h);

      for (const p of this.particles) {
        const x = p.bx + p.dx;
        const y = p.by + p.dy;
        const r = p.r + p.glow * 0.55;
        const alpha = Math.min(0.9, p.baseAlpha + p.glow * 0.42);

        ctx.fillStyle = p.isLime
          ? `hsla(75, 100%, 65%, ${alpha.toFixed(3)})`
          : `rgba(238, 240, 245, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    tick() {
      const w = this.width;
      const h = this.height;
      const radius = 110;
      const px = this.pointer.x;
      const py = this.pointer.y;
      const active = this.pointer.active;

      for (const p of this.particles) {
        p.bx += p.vx;
        p.by += p.vy;

        if (p.bx < -10) p.bx = w + 10;
        else if (p.bx > w + 10) p.bx = -10;
        if (p.by < -10) p.by = h + 10;
        else if (p.by > h + 10) p.by = -10;

        let targetDx = 0;
        let targetDy = 0;
        let targetGlow = 0;

        if (active) {
          const rx = p.bx - px;
          const ry = p.by - py;
          const dist = Math.hypot(rx, ry);
          if (dist < radius && dist > 0.01) {
            const norm = 1 - dist / radius;
            const force = norm * norm * 42;
            targetDx = (rx / dist) * force;
            targetDy = (ry / dist) * force;
            targetGlow = norm;
          }
        }

        p.dx += (targetDx - p.dx) * 0.14;
        p.dy += (targetDy - p.dy) * 0.14;
        p.glow += (targetGlow - p.glow) * 0.16;
      }

      this.draw();
      if (!document.hidden) {
        this.rafId = requestAnimationFrame(this.tick);
      } else {
        this.rafId = null;
      }
    }

    start() {
      if (this.rafId) return;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !this.rafId && !prefersReducedMotion()) {
          this.rafId = requestAnimationFrame(this.tick);
        }
      });
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  /* =================================================================
     2. Velocity-Adaptive "Comet Ink" Cursor Trail
     ================================================================= */
  class CometInkTrail {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas || prefersReducedMotion() || isCoarsePointer()) return;

      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.points = [];
      this.suppressed = false;
      this.lastX = 0;
      this.lastY = 0;
      this.rafId = null;

      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);

      this.resize();
      window.addEventListener('resize', this.resize, { passive: true });

      window.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'touch' || prefersReducedMotion()) return;
          const target = e.target && e.target.nodeType === 1 ? e.target : null;
          const interactive = target
            ? target.closest('.stage-window, button, a, input, [role="button"], .hand-tile, dialog[open], .dotmark-canvas')
            : null;

          if (interactive) {
            this.suppressed = true;
            return;
          }

          this.suppressed = false;
          const now = performance.now();
          const dist = Math.hypot(e.clientX - this.lastX, e.clientY - this.lastY);
          if (dist < 2 && this.points.length > 0) return;

          const speed = Math.min(1.6, dist / 24);
          this.lastX = e.clientX;
          this.lastY = e.clientY;
          this.points.push({ x: e.clientX, y: e.clientY, t: now, speed });
          if (this.points.length > 28) {
            this.points.shift();
          }

          if (!this.rafId) {
            this.rafId = requestAnimationFrame(this.tick);
          }
        },
        { passive: true }
      );

      document.addEventListener('pointerleave', () => {
        this.suppressed = true;
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    chaikinPass(pts) {
      if (pts.length < 3) return pts;
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        out.push({
          x: a.x * 0.75 + b.x * 0.25,
          y: a.y * 0.75 + b.y * 0.25,
          t: a.t * 0.75 + b.t * 0.25,
          speed: a.speed * 0.75 + b.speed * 0.25,
        });
        out.push({
          x: a.x * 0.25 + b.x * 0.75,
          y: a.y * 0.25 + b.y * 0.75,
          t: a.t * 0.25 + b.t * 0.75,
          speed: a.speed * 0.25 + b.speed * 0.75,
        });
      }
      out.push(pts[pts.length - 1]);
      return out;
    }

    tick() {
      const now = performance.now();
      const maxAge = 300;
      this.points = this.points.filter((pt) => now - pt.t <= maxAge);

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      if (this.points.length >= 2) {
        const smooth = this.chaikinPass(this.points);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < smooth.length; i++) {
          const prev = smooth[i - 1];
          const curr = smooth[i];
          const age = now - curr.t;
          const life = Math.max(0, 1 - age / maxAge);
          const progress = i / (smooth.length - 1);
          const suppressionFactor = this.suppressed ? 0.55 : 1;
          const alpha = life * progress * 0.72 * suppressionFactor;
          if (alpha <= 0.01) continue;

          const width = (0.7 + progress * (1.8 + curr.speed * 1.1)) * (0.4 + 0.6 * life);
          const nearHead = progress > 0.72;

          ctx.strokeStyle = nearHead
            ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            : `hsla(75, 100%, 65%, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (this.points.length > 0) {
        this.rafId = requestAnimationFrame(this.tick);
      } else {
        this.rafId = null;
      }
    }
  }

  /* =================================================================
     3. Letter Drop Physics Helper + Hero & Section H2 Controllers
     ================================================================= */
  function applyLetterDropMarkup(el, { staggerMs = 18, maxDelayBudget = 900, maxSpinDeg = 5.5 } = {}) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);

    if (prefersReducedMotion()) {
      el.classList.add('is-dropped');
      return;
    }

    const totalChars = text.replace(/\s+/g, '').length;
    const stepMs = totalChars > 1 ? Math.min(staggerMs, maxDelayBudget / (totalChars - 1)) : staggerMs;
    const words = text.split(' ');
    el.textContent = '';

    let charIndex = 0;
    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'ld-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      for (const ch of word) {
        const charSpan = document.createElement('span');
        charSpan.className = 'ld-char';
        const mag = 1.6 + (((charIndex * 7) % 10) / 9) * (maxSpinDeg - 1.6);
        const rot = (charIndex % 2 === 0 ? 1 : -1) * mag;
        charSpan.style.setProperty('--char-delay', `${(charIndex * stepMs).toFixed(1)}ms`);
        charSpan.style.setProperty('--char-rot', `${rot.toFixed(1)}deg`);
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
        charIndex++;
      }

      el.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
    });
  }

  class HeroLetterDrop {
    constructor(selector) {
      this.el = document.querySelector(selector);
      if (!this.el) return;

      applyLetterDropMarkup(this.el, { staggerMs: 18, maxDelayBudget: 900, maxSpinDeg: 5.5 });
      if (prefersReducedMotion()) return;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.el.classList.add('is-dropped');
        });
      });

      // Subtle scroll-lift as page scrolls past the top hero
      let scrollTicking = false;
      const updateLift = () => {
        scrollTicking = false;
        if (prefersReducedMotion()) return;
        const y = Math.max(0, Math.min(360, window.scrollY || 0));
        const liftY = -(y * 0.045);
        const fade = 1 - (y / 360) * 0.35;
        this.el.style.setProperty('--hero-lift-y', `${liftY.toFixed(1)}px`);
        this.el.style.setProperty('--hero-lift-alpha', fade.toFixed(3));
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateLift);
          }
        },
        { passive: true }
      );
    }
  }

  class SectionLetterDrop {
    constructor(selector) {
      const headings = Array.from(document.querySelectorAll(selector));
      if (headings.length === 0) return;

      headings.forEach((h2) => {
        h2.classList.add('ld-scroll-heading');
        applyLetterDropMarkup(h2, { staggerMs: 12, maxDelayBudget: 170, maxSpinDeg: 4 });
      });

      if (prefersReducedMotion()) return;

      if (!('IntersectionObserver' in window)) {
        headings.forEach((h2) => h2.classList.add('is-dropped'));
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              entry.target.classList.add('is-dropped');
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.2, rootMargin: '0px 0px -12% 0px' }
      );

      headings.forEach((h2) => io.observe(h2));
    }
  }

  /* =================================================================
     4. Giant Interactive "Dotmark" Footer Signature ("WAJAHAT")
     ================================================================= */
  class FooterDotmark {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.offscreen = document.createElement('canvas');
      this.octx = this.offscreen.getContext('2d', { willReadFrequently: true });

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = 0;
      this.height = 0;
      this.dots = [];
      this.pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
      this.isVisible = true;
      this.isSettled = true;
      this.rafId = null;

      this.renderFrame = this.renderFrame.bind(this);
      this.rebuild = this.rebuild.bind(this);

      this.observe();
      this.bindEvents();
      this.rebuild();

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          this.width = 0;
          this.rebuild();
        });
      }
    }

    observe() {
      if ('ResizeObserver' in window) {
        this.ro = new ResizeObserver(() => this.rebuild());
        this.ro.observe(this.canvas);
      } else {
        window.addEventListener('resize', this.rebuild, { passive: true });
      }

      if ('IntersectionObserver' in window) {
        this.io = new IntersectionObserver(
          (entries) => {
            this.isVisible = entries[0].isIntersecting;
            if (this.isVisible && (!this.isSettled || this.pointer.active) && !this.rafId) {
              this.startLoop();
            } else if (!this.isVisible && this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
          },
          { threshold: 0 }
        );
        this.io.observe(this.canvas);
      }
    }

    bindEvents() {
      const updatePointer = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        const nx = clientX - rect.left;
        const ny = clientY - rect.top;
        if (this.pointer.active) {
          this.pointer.vx = nx - this.pointer.x;
          this.pointer.vy = ny - this.pointer.y;
        } else {
          this.pointer.vx = 0;
          this.pointer.vy = 0;
        }
        this.pointer.x = nx;
        this.pointer.y = ny;
        this.pointer.active = true;
        this.isSettled = false;
        if (!prefersReducedMotion() && !this.rafId && this.isVisible) {
          this.startLoop();
        }
      };

      this.canvas.addEventListener(
        'pointermove',
        (e) => updatePointer(e.clientX, e.clientY),
        { passive: true }
      );

      this.canvas.addEventListener(
        'pointerdown',
        (e) => updatePointer(e.clientX, e.clientY),
        { passive: true }
      );

      const leave = () => {
        this.pointer.active = false;
        this.pointer.vx = 0;
        this.pointer.vy = 0;
        if (!prefersReducedMotion() && !this.rafId && this.isVisible) {
          this.startLoop();
        }
      };

      this.canvas.addEventListener('pointerleave', leave);
      this.canvas.addEventListener('pointercancel', leave);

      this.canvas.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches && e.touches[0]) {
            updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          }
        },
        { passive: true }
      );
      this.canvas.addEventListener('touchend', leave, { passive: true });
    }

    rebuild() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width || this.canvas.parentElement?.clientWidth || 1000));
      const h = Math.max(130, Math.round(rect.height || 180));
      if (w === this.width && h === this.height && this.dots.length > 0) return;

      this.width = w;
      this.height = h;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Offscreen rasterization scaled cleanly edge-to-edge without clipping on mobile
      this.offscreen.width = w;
      this.offscreen.height = h;
      const octx = this.octx;
      octx.clearRect(0, 0, w, h);

      const word = 'WAJAHAT';
      const fontStack = '700 100px "Familjen Grotesk", "Inter", system-ui, sans-serif';
      octx.font = fontStack;
      const measuredAt100 = Math.max(1, octx.measureText(word).width);
      const maxWidth = w * 0.92;
      const maxHeight = h * 0.78;
      const fontSize = Math.floor(Math.min((100 * maxWidth) / measuredAt100, maxHeight));

      octx.font = `700 ${fontSize}px "Familjen Grotesk", "Inter", system-ui, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText(word, w / 2, h / 2 + fontSize * 0.04);

      const step = w < 540 ? 4.5 : w < 900 ? 6 : 7;
      this.dotRadius = w < 540 ? 1.55 : w < 900 ? 2.1 : 2.55;
      const imgData = octx.getImageData(0, 0, w, h).data;

      const textTop = h / 2 - fontSize * 0.42;
      const dots = [];
      for (let y = 2; y < h - 2; y += step) {
        const yi = Math.floor(y);
        for (let x = 2; x < w - 2; x += step) {
          const xi = Math.floor(x);
          const alpha = imgData[(yi * w + xi) * 4 + 3];
          if (alpha > 110) {
            const topT = Math.max(0, Math.min(1, (y - textTop) / Math.max(1, fontSize * 0.55)));
            const baseAlpha = 0.28 + 0.66 * topT;
            dots.push({
              hx: x,
              hy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              baseAlpha,
              highlight: 0,
            });
          }
        }
      }

      this.dots = dots;
      this.drawDots();
    }

    drawDots() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      const baseR = this.dotRadius || 2.5;
      for (const d of this.dots) {
        const hi = d.highlight;
        const r = baseR + hi * 0.55;
        if (hi > 0.04) {
          const alpha = Math.min(1, d.baseAlpha + hi * 0.4);
          ctx.fillStyle = `hsla(75, 100%, 65%, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(238, 240, 245, ${d.baseAlpha.toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    renderFrame() {
      const swirlRadius = Math.max(66, Math.min(108, this.width * 0.095));
      const active = this.pointer.active;
      const px = this.pointer.x;
      const py = this.pointer.y;
      const pvx = Math.max(-14, Math.min(14, this.pointer.vx));
      const pvy = Math.max(-14, Math.min(14, this.pointer.vy));
      this.pointer.vx *= 0.85;
      this.pointer.vy *= 0.85;

      let moving = false;

      for (const d of this.dots) {
        let targetHi = 0;

        if (active) {
          const rx = d.x - px;
          const ry = d.y - py;
          const dist = Math.hypot(rx, ry);
          if (dist < swirlRadius && dist > 0.01) {
            const norm = 1 - dist / swirlRadius;
            const radialPush = norm * norm * 5.6;
            const inv = 1 / dist;
            // Water parting radially + subtle tangential swirl
            const nx = rx * inv;
            const ny = ry * inv;
            const tx = -ny;
            const ty = nx;
            const swirlSign = pvx + pvy >= 0 ? 1 : -1;
            const swirlPush = norm * 2.1 * swirlSign;

            d.vx += nx * radialPush + tx * swirlPush;
            d.vy += ny * radialPush + ty * swirlPush;
            targetHi = Math.min(1, norm * 1.15);
            moving = true;
          }
        }

        // Spring return to crisp home letterform
        const sx = (d.hx - d.x) * 0.14;
        const sy = (d.hy - d.y) * 0.14;
        d.vx = (d.vx + sx) * 0.78;
        d.vy = (d.vy + sy) * 0.78;
        d.x += d.vx;
        d.y += d.vy;
        d.highlight += (targetHi - d.highlight) * 0.18;

        if (
          Math.abs(d.vx) > 0.03 ||
          Math.abs(d.vy) > 0.03 ||
          Math.abs(d.x - d.hx) > 0.08 ||
          Math.abs(d.y - d.hy) > 0.08 ||
          d.highlight > 0.01
        ) {
          moving = true;
        } else {
          d.x = d.hx;
          d.y = d.hy;
          d.vx = 0;
          d.vy = 0;
          d.highlight = 0;
        }
      }

      this.drawDots();

      if ((moving || active) && this.isVisible && !prefersReducedMotion()) {
        this.isSettled = false;
        this.rafId = requestAnimationFrame(this.renderFrame);
      } else {
        this.isSettled = true;
        this.rafId = null;
      }
    }

    startLoop() {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(this.renderFrame);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    new GravityParticlesBg('gravityParticlesCanvas');
    new CometInkTrail('cometInkCanvas');
    new HeroLetterDrop('#heroTitle');
    new SectionLetterDrop('main > section h2');
    new FooterDotmark('dotmarkCanvas');
  });
})();
