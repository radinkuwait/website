/* ==========================================================================
   RADIN Kuwait — behaviour
   --------------------------------------------------------------------------
   Plain JavaScript, no dependencies, shared by every page. Each feature is its own
   small function that quietly does nothing on pages that don't have its markup:

     1. Intro overlay ........ logo-draw splash, once per session, skippable
     2. Header ............... mobile menu, scrolled-state fallback
     3. Hero ................. tab rail, autoplay driven by the CSS timer,
                               keyboard + swipe support, pause control
     4. Counters ............. numbers count up when scrolled into view
     5. Category cards ....... pointer spotlight (home)
     6. Products page ........ filter + ?cat= deep links, View Transitions, lightbox
     7. Contact .............. copy-to-clipboard buttons
     8. Footer year
   ========================================================================== */
(() => {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Storage can throw (private mode, blocked cookies): always wrap it */
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------- 1. Intro overlay -------------------------------------------- */
  function initIntro() {
    const intro = $('#intro');
    if (!intro) return;

    const finish = () => {
      if (intro.classList.contains('is-done')) return;
      intro.classList.add('is-done');
      intro.setAttribute('aria-hidden', 'true');
      intro.setAttribute('inert', '');
      document.body.classList.remove('is-locked');
      store.set('radin-intro', '1');
      document.dispatchEvent(new Event('intro-done'));   // hero restarts its entrance now
    };

    // Already seen this session: skip straight to the page
    if (store.get('radin-intro')) { intro.classList.add('is-done'); intro.hidden = true; return; }

    document.body.classList.add('is-locked');
    $('.intro__skip', intro).addEventListener('click', finish);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); });
    setTimeout(finish, reduceMotion.matches ? 500 : 2500);
  }

  /* ---------- 2. Header --------------------------------------------------- */
  function initHeader() {
    const header = $('.header');
    const toggle = $('.nav__toggle');
    const links  = $('#site-nav');

    // Mobile menu
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      links.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    // Shadow fallback for browsers without scroll-driven animations
    if (!CSS.supports('animation-timeline: scroll()')) {
      const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 40);
      onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  /* ---------- 3. Hero ----------------------------------------------------- */
  function initHero() {
    const hero = $('.hero');
    if (!hero) return;
    const slides = $$('.slide', hero);
    const tabs   = $$('.rail__tab', hero);
    const pause  = $('.rail__pause', hero);
    let current  = 0;

    function show(i, { focus = false } = {}) {
      current = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
      tabs.forEach((t, n) => {
        const on = n === current;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        // Restart the CSS timer animation by forcing reflow on the new active fill
        const fill = $('.rail__fill', t);
        fill.style.animation = 'none'; void fill.offsetWidth; fill.style.animation = '';
      });
      if (focus) tabs[current].focus();
    }

    // The rail's CSS animation IS the autoplay timer; when it ends, go to the next slide.
    // (Pausing the animation pauses autoplay; reduced-motion removes it entirely.)
    hero.addEventListener('animationend', (e) => {
      if (e.animationName === 'rail-fill' && e.target.matches('.rail__fill')) show(current + 1);
    });

    tabs.forEach((tab, n) => tab.addEventListener('click', () => show(n)));
    $('.rail', hero).addEventListener('keydown', (e) => {
      const map = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: slides.length - 1 };
      if (e.key in map) { e.preventDefault(); show(map[e.key], { focus: true }); }
    });

    // Swipe on touch screens
    let startX = null;
    hero.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') startX = e.clientX; });
    hero.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    });

    // Pause / play (WCAG 2.2.2: moving content must be pausable)
    pause.addEventListener('click', () => {
      const paused = hero.classList.toggle('is-paused');
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    });

    document.addEventListener('intro-done', () => show(0));
    show(0);
  }

  /* ---------- 4. Counters ------------------------------------------------- */
  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length) return;
    const fmt = new Intl.NumberFormat('en-US');
    const run = (el) => {
      const target = Number(el.dataset.count);
      if (reduceMotion.matches) { el.textContent = fmt.format(target); return; }
      const t0 = performance.now(), dur = 1400;
      const tick = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = fmt.format(Math.round(target * (1 - Math.pow(1 - p, 4)))); // ease-out quart
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- 5. Category cards (home): pointer spotlight ------------------ */
  function initSpotlight() {
    $$('.cat').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* ---------- 6. Products page: filter, deep links, lightbox ---------------- */
  function initProducts() {
    const grid = $('.product-grid');
    if (!grid) return;
    const chips = $$('.chip');
    const items = $$('.product', grid);
    const count = $('#showcount');
    const empty = $('.empty');
    const valid = new Set(chips.map((c) => c.dataset.filter));
    const visible = () => items.filter((el) => !el.hidden);

    function applyFilter(cat, { push = true } = {}) {
      if (!valid.has(cat)) cat = 'all';
      const apply = () => {
        items.forEach((el) => { el.hidden = !(cat === 'all' || el.dataset.cat === cat); });
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)));
        const n = visible().length;
        count.textContent = `Showing ${n} of ${items.length}`;
        if (empty) empty.hidden = n > 0;
      };
      if (push) {                                   // keep the URL shareable: products.html?cat=electrical
        const url = new URL(location.href);
        cat === 'all' ? url.searchParams.delete('cat') : url.searchParams.set('cat', cat);
        history.replaceState(null, '', url);
      }
      // View Transitions animate cards sliding into their new positions. Names are only
      // assigned while a transition runs, so they never interfere with page-to-page fades.
      if (document.startViewTransition && !reduceMotion.matches && push) {
        items.forEach((el, n) => { el.style.viewTransitionName = `p${n}`; });
        const vt = document.startViewTransition(apply);
        vt.finished.finally(() => items.forEach((el) => { el.style.viewTransitionName = ''; }));
      } else apply();
    }
    chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
    applyFilter(new URLSearchParams(location.search).get('cat') || 'all', { push: false });

    // Lightbox
    const dlg = $('#lightbox');
    if (!dlg) return;
    const dImg = $('img', dlg), dCap = $('.lightbox__cap', dlg);
    let cur = 0;
    function open(i) {
      const v = visible(); if (!v.length) return;
      cur = (i + v.length) % v.length;
      const el = v[cur], im = $('img', el);
      dImg.src = im.currentSrc || im.src; dImg.alt = im.alt;
      dCap.textContent = `${$('h2', el).textContent} (${cur + 1} / ${v.length})`;
      if (!dlg.open) dlg.showModal();
    }
    items.forEach((el) => $('.product__open', el).addEventListener('click', () => open(visible().indexOf(el))));
    $('[data-lb="prev"]', dlg).addEventListener('click', () => open(cur - 1));
    $('[data-lb="next"]', dlg).addEventListener('click', () => open(cur + 1));
    $('[data-lb="close"]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });   // click on backdrop
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') open(cur + 1);
      if (e.key === 'ArrowLeft') open(cur - 1);
    });
  }

  /* ---------- 7. Copy buttons -------------------------------------------- */
  function initCopy() {
    const live = $('#copy-status');
    $$('.copy').forEach((btn) => btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = 'Copied'; btn.classList.add('is-done');
        if (live) live.textContent = `${btn.dataset.label} copied to clipboard`;
        setTimeout(() => { btn.textContent = old; btn.classList.remove('is-done'); }, 1800);
      } catch {
        if (live) live.textContent = 'Copy is not available in this browser. Select the text instead.';
      }
    }));
  }

  /* ---------- 8. Boot ----------------------------------------------------- */
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();
  initIntro(); initHeader(); initHero(); initCounters(); initSpotlight(); initProducts(); initCopy();
})();
