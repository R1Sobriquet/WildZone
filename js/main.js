/* ============================================================
   WildZone — main.js
   Vanilla ES6+ · No dependencies
   ============================================================ */

(() => {
  'use strict';

  /* ──────────────────────────────────────────────────────────
     CANVAS PARTICLE SYSTEM
     Firefly / water-sparkle effect for the hero section
  ────────────────────────────────────────────────────────── */
  class ParticleSystem {
    constructor(canvas) {
      this.canvas  = canvas;
      this.ctx     = canvas.getContext('2d');
      this.particles = [];
      this.raf     = null;
      this.running = false;

      this._resize();
      this._populate();

      window.addEventListener('resize', () => {
        this._resize();
        this._populate();
      }, { passive: true });
    }

    _resize() {
      this.w = this.canvas.width  = this.canvas.offsetWidth;
      this.h = this.canvas.height = this.canvas.offsetHeight;
    }

    _make(scatterY = false) {
      const rand  = (a, b) => a + Math.random() * (b - a);
      const types = ['gold', 'gold', 'gold', 'forest', 'white'];

      return {
        x:            rand(0, this.w),
        y:            scatterY ? rand(0, this.h) : this.h + rand(0, 60),
        r:            rand(0.6, 2.8),
        vx:           rand(-0.3, 0.3),
        vy:           -rand(0.25, 0.85),
        opacity:      rand(0.08, 0.55),
        opacityDir:   Math.random() < 0.5 ? 1 : -1,
        opacitySpeed: rand(0.003, 0.012),
        opacityMax:   rand(0.25, 0.72),
        type:         types[Math.floor(Math.random() * types.length)],
        glow:         Math.random() < 0.28,
      };
    }

    _populate() {
      const count = Math.max(40, Math.floor(this.w / 14));
      this.particles = Array.from({ length: count }, () => this._make(true));
    }

    _color(p) {
      switch (p.type) {
        case 'gold':   return `rgba(201,168,76,${p.opacity})`;
        case 'forest': return `rgba(61,122,53,${p.opacity * 0.7})`;
        default:       return `rgba(240,222,160,${p.opacity * 0.35})`;
      }
    }

    _tick() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.opacity += p.opacitySpeed * p.opacityDir;

        if (p.opacity >= p.opacityMax || p.opacity <= 0.04) {
          p.opacityDir *= -1;
        }

        if (p.y < -12) {
          this.particles[i] = this._make(false);
          continue;
        }

        ctx.beginPath();

        if (p.glow) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          g.addColorStop(0, this._color(p));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = this._color(p);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }

        ctx.fill();
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = () => {
        if (!this.running) return;
        this._tick();
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
    }
  }


  /* ──────────────────────────────────────────────────────────
     NAVIGATION
     Scroll state, hide-on-scroll-down, mobile menu toggle
  ────────────────────────────────────────────────────────── */
  class Navigation {
    constructor() {
      this.nav    = document.getElementById('nav');
      this.toggle = document.getElementById('navToggle');
      this.menu   = document.getElementById('navMenu');
      this.links  = document.querySelectorAll('.nav__link');
      this.open   = false;
      this.lastY  = 0;

      if (!this.nav) return;
      this._bind();
    }

    _bind() {
      window.addEventListener('scroll', () => this._onScroll(), { passive: true });

      this.toggle.addEventListener('click', () => this._toggle());

      this.links.forEach(l => l.addEventListener('click', () => this._close()));

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.open) this._close();
      });

      document.addEventListener('click', (e) => {
        if (this.open && !this.nav.contains(e.target)) this._close();
      });
    }

    _onScroll() {
      const y = window.scrollY;
      this.nav.classList.toggle('nav--scrolled', y > 40);
      this.nav.classList.toggle('nav--hidden', y > this.lastY + 6 && y > 220);
      this.lastY = Math.max(0, y);
    }

    _toggle() { this.open ? this._close() : this._open(); }

    _open() {
      this.open = true;
      this.toggle.setAttribute('aria-expanded', 'true');
      this.toggle.setAttribute('aria-label', 'Fermer le menu');
      this.menu.classList.add('nav__menu--open');
      this.toggle.classList.add('nav__hamburger--open');
      document.body.style.overflow = 'hidden';
    }

    _close() {
      this.open = false;
      this.toggle.setAttribute('aria-expanded', 'false');
      this.toggle.setAttribute('aria-label', 'Ouvrir le menu');
      this.menu.classList.remove('nav__menu--open');
      this.toggle.classList.remove('nav__hamburger--open');
      document.body.style.overflow = '';
    }
  }


  /* ──────────────────────────────────────────────────────────
     ACTIVE NAV LINK
     Highlights the nav link matching the visible section
  ────────────────────────────────────────────────────────── */
  class ActiveSection {
    constructor() {
      this.sections = document.querySelectorAll('section[id]');
      this.links    = document.querySelectorAll('.nav__link');
      if (!this.sections.length) return;

      const io = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            this.links.forEach(l => {
              l.classList.toggle(
                'nav__link--active',
                l.getAttribute('href') === `#${e.target.id}`
              );
            });
          }
        }),
        { threshold: 0.35 }
      );

      this.sections.forEach(s => io.observe(s));
    }
  }


  /* ──────────────────────────────────────────────────────────
     SCROLL REVEAL
     Intersection Observer — adds .is-revealed to trigger CSS
  ────────────────────────────────────────────────────────── */
  class ScrollReveal {
    constructor() {
      const targets = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-card');
      if (!targets.length) return;

      const io = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-revealed');
            io.unobserve(e.target);
          }
        }),
        { threshold: 0.1, rootMargin: '0px 0px -64px 0px' }
      );

      targets.forEach(el => io.observe(el));
    }
  }


  /* ──────────────────────────────────────────────────────────
     HERO PARALLAX
     Subtle mouse-tracking depth shift + scroll parallax
  ────────────────────────────────────────────────────────── */
  class HeroParallax {
    constructor() {
      this.hero    = document.querySelector('.hero');
      this.content = document.getElementById('heroContent');
      this.mx = 0; this.my = 0;
      this.tx = 0; this.ty = 0;

      if (!this.hero) return;

      document.addEventListener('mousemove', e => {
        this.mx = (e.clientX / window.innerWidth  - 0.5) * 2;
        this.my = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });

      window.addEventListener('scroll', () => {
        this.hero.style.setProperty(
          '--scroll-offset',
          `${window.scrollY * 0.42}px`
        );
      }, { passive: true });

      this._loop();
    }

    _loop() {
      // Lerp for silky smooth following
      this.tx += (this.mx - this.tx) * 0.04;
      this.ty += (this.my - this.ty) * 0.04;

      if (this.content) {
        this.content.style.transform =
          `translate(${this.tx * 9}px, ${this.ty * 9}px)`;
      }

      requestAnimationFrame(() => this._loop());
    }
  }


  /* ──────────────────────────────────────────────────────────
     COUNTER ANIMATION
     Eased numeric count-up triggered on scroll visibility
  ────────────────────────────────────────────────────────── */
  class CounterAnimation {
    constructor() {
      const counters = document.querySelectorAll('[data-target]');
      if (!counters.length) return;

      const io = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            this._run(e.target);
            io.unobserve(e.target);
          }
        }),
        { threshold: 0.6 }
      );

      counters.forEach(c => io.observe(c));
    }

    _run(el) {
      const target   = parseInt(el.dataset.target, 10);
      const duration = 2200;
      const start    = performance.now();

      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };

      requestAnimationFrame(step);
    }
  }


  /* ──────────────────────────────────────────────────────────
     PRODUCT FILTER
     Category filter with opacity/scale transition
  ────────────────────────────────────────────────────────── */
  class ProductFilter {
    constructor() {
      this.btns  = document.querySelectorAll('.filter-btn');
      this.cards = document.querySelectorAll('.product-card[data-category]');
      if (!this.btns.length) return;
      this._bind();
    }

    _bind() {
      this.btns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.btns.forEach(b => {
            b.classList.remove('filter-btn--active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('filter-btn--active');
          btn.setAttribute('aria-pressed', 'true');
          this._filter(btn.dataset.filter);
        });
      });
    }

    _filter(cat) {
      this.cards.forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.style.opacity       = match ? '1' : '0.18';
        card.style.transform     = match ? '' : 'scale(0.96)';
        card.style.pointerEvents = match ? '' : 'none';
        card.style.transition    = 'opacity 0.4s ease, transform 0.4s ease';
      });
    }
  }


  /* ──────────────────────────────────────────────────────────
     SMOOTH SCROLL
     Offset-aware smooth anchor navigation
  ────────────────────────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const id = link.getAttribute('href').slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;

        e.preventDefault();
        const navH = document.getElementById('nav')?.offsetHeight ?? 80;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;

        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }


  /* ──────────────────────────────────────────────────────────
     CONTACT FORM
     Simulated submission with visual feedback
  ────────────────────────────────────────────────────────── */
  function initForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn     = form.querySelector('button[type="submit"]');
      const original = btn.textContent;

      btn.textContent = 'Message envoyé ✓';
      btn.disabled    = true;
      btn.classList.add('btn--success');

      setTimeout(() => {
        btn.textContent = original;
        btn.disabled    = false;
        btn.classList.remove('btn--success');
        form.reset();
      }, 3500);
    });
  }


  /* ──────────────────────────────────────────────────────────
     PAGE ENTRANCE
     Visibility-aware canvas pause (IntersectionObserver)
  ────────────────────────────────────────────────────────── */
  function initEntrance(particles) {
    document.body.classList.add('is-loaded');

    // Pause particles when hero is off-screen (perf)
    const canvas = document.getElementById('heroCanvas');
    if (!canvas || !particles) return;

    new IntersectionObserver(
      ([entry]) => entry.isIntersecting ? particles.start() : particles.stop(),
      { threshold: 0 }
    ).observe(canvas);
  }


  /* ──────────────────────────────────────────────────────────
     INIT
  ────────────────────────────────────────────────────────── */
  function init() {
    let particles = null;

    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
      particles = new ParticleSystem(canvas);
      particles.start();
    }

    new Navigation();
    new ActiveSection();
    new ScrollReveal();
    new HeroParallax();
    new CounterAnimation();
    new ProductFilter();

    initSmoothScroll();
    initForm();
    initEntrance(particles);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
