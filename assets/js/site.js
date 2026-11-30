// Paste the WhatsApp channel invite link between the quotes.
// Phones then get a "Join channel" button; desktop keeps the QR code.
const CHANNEL_URL = '';

(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  // ---- WhatsApp channel
  const channel = document.querySelector('[data-channel]');
  if (channel && CHANNEL_URL) {
    channel.href = CHANNEL_URL;
    channel.hidden = false;
    const ask = document.querySelector('[data-channel-ask]');
    if (ask) ask.hidden = true;
  }

  // ---- Header: shrink on scroll, mobile menu
  const header = document.querySelector('.top');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 16);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = header.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    header.classList.toggle('is-open', open);
    updateDock();
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (header.classList.contains('is-open') && !header.contains(e.target)) setMenu(false); });

  // ---- Bottom bar and floating button: hidden while a main CTA is on screen,
  // while a field has focus, and while the menu is open.
  const visibleCtas = new Set();
  let fieldFocused = false;
  function updateDock() {
    const show = visibleCtas.size === 0 && !fieldFocused && !header.classList.contains('is-open');
    body.classList.toggle('dock-on', show);
  }
  const ctas = document.querySelectorAll('[data-cta]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.isIntersecting ? visibleCtas.add(en.target) : visibleCtas.delete(en.target); });
      updateDock();
    }, { threshold: 0.4 });
    ctas.forEach((c) => io.observe(c));
  }
  document.addEventListener('focusin', (e) => { fieldFocused = !!e.target.closest('input, select, textarea'); updateDock(); });
  document.addEventListener('focusout', () => { setTimeout(() => { fieldFocused = !!document.activeElement.closest('input, select, textarea'); updateDock(); }, 0); });
  updateDock();

  // ---- Fade in below-the-fold headings and cards (transform and opacity only)
  if (!reduce && window.gsap && 'IntersectionObserver' in window) {
    const els = [...document.querySelectorAll('[data-fade], .card, .trust-item, .steps li')].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    gsap.set(els, { autoAlpha: 0, y: 14 });
    const fio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        gsap.to(en.target, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: true });
        fio.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => fio.observe(el));
  }

  // ---- Hero entrance
  if (!reduce && window.gsap && document.querySelector('.hero')) {
    gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.7 } })
      .from('.hero-copy > *', { y: 20, autoAlpha: 0, stagger: 0.07 })
      .from('.hero-art img', { y: 40, autoAlpha: 0, duration: 0.9 }, 0.1)
      .from('.ghost', { autoAlpha: 0, duration: 1 }, 0);
  }

  // ---- Accordion without motion: show every answer
  if (reduce) {
    document.querySelectorAll('[data-anm-accordion-trigger]').forEach((t) => t.setAttribute('aria-expanded', 'true'));
  }

  // ---- Category board: slow auto-advance, pause control, synced cards and link
  const boardRoot = document.querySelector('.board');
  if (boardRoot) {
    const setEls = [...boardRoot.querySelectorAll('[data-anm-sfb-set]')];
    const sets = setEls.map((s) => ({ text: s.dataset.lines.split('|').join(', '), name: s.dataset.name, key: s.dataset.key }));
    const toggle = boardRoot.querySelector('[data-board-toggle]');
    const say = boardRoot.querySelector('[data-board-say]');
    const link = boardRoot.querySelector('[data-board-link]');
    const cards = [...document.querySelectorAll('.card[data-cat]')];
    let current = 0;
    let paused = reduce;
    let timer = null;
    let inView = false;
    let autoStep = false;

    const render = (i, announce) => {
      current = i;
      const s = sets[i];
      boardRoot.querySelector('[data-board-count]').textContent = (i + 1) + ' of ' + sets.length;
      const names = boardRoot.querySelectorAll('[data-board-name]');
      names[0].textContent = s.name;
      names[1].textContent = s.name.toLowerCase();
      link.href = 'register.html?category=' + s.key;
      cards.forEach((c, n) => c.classList.toggle('is-active', n === i));
      const b = boardRoot.querySelector('.sfb_board');
      if (b) b.setAttribute('aria-label', 'Record categories board, showing ' + s.name + '. Press the arrow keys to change category.');
      if (announce) say.textContent = s.name + ', ' + (i + 1) + ' of ' + sets.length;
    };

    const schedule = () => {
      clearTimeout(timer);
      if (!paused && inView && !document.hidden) timer = setTimeout(() => { autoStep = true; window.Anm.SplitFlapBoard.next(); }, 5000);
    };

    const setPaused = (p) => {
      paused = p;
      toggle.textContent = p ? 'Play' : 'Pause';
      toggle.setAttribute('aria-pressed', String(p));
      schedule();
    };
    toggle.addEventListener('click', () => setPaused(!paused));
    if (reduce) { toggle.hidden = true; }

    const ready = () => {
      const live = boardRoot.querySelector('.sfb_live');
      const board = boardRoot.querySelector('.sfb_board');
      if (!live || !board || !window.Anm || !window.Anm.SplitFlapBoard) { setTimeout(ready, 100); return; }
      live.setAttribute('aria-live', 'off');
      boardRoot.querySelectorAll('.sfb_arrow').forEach((b, n) => b.setAttribute('aria-label', n === 0 ? 'Previous category' : 'Next category'));
      boardRoot.querySelector('.sfb_pill').setAttribute('aria-label', 'Category controls');
      // Any direct use of the board stops the auto-advance.
      boardRoot.querySelector('.sfb_wrap').addEventListener('click', () => { if (!paused) setPaused(true); });
      board.addEventListener('keydown', () => { if (!paused) setPaused(true); });
      new MutationObserver(() => {
        const i = sets.findIndex((s) => s.text === live.textContent.trim());
        if (i < 0) return;
        render(i, !autoStep);
        autoStep = false;
        schedule();
      }).observe(live, { childList: true, characterData: true, subtree: true });
      render(0, false);
      new IntersectionObserver((en) => { inView = en[0].isIntersecting; schedule(); }, { threshold: 0.3 }).observe(boardRoot);
      document.addEventListener('visibilitychange', schedule);
    };
    ready();
  }

  // ---- Register form: preselect category, inline errors, open WhatsApp
  const form = document.getElementById('reg');
  if (form) {
    form.noValidate = true;
    const cat = new URLSearchParams(location.search).get('category');
    const select = form.elements.category;
    if (cat && [...select.options].some((o) => o.value === cat)) select.value = cat;

    const checks = {
      name: (v) => v.trim().length >= 2,
      phone: (v) => { const d = v.replace(/[^0-9]/g, ''); return /^[0-9+ ]+$/.test(v.trim()) && d.length >= 10 && d.length <= 13; },
      place: (v) => v.trim().length >= 2,
      feat: (v) => v.trim().length >= 3,
    };
    const validate = (name) => {
      const input = form.elements[name];
      const err = document.getElementById('e-' + name);
      const ok = checks[name](input.value);
      err.hidden = ok;
      input.setAttribute('aria-invalid', String(!ok));
      const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== err.id);
      if (!ok) ids.push(err.id);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' ')); else input.removeAttribute('aria-describedby');
      return ok;
    };
    let tried = false;
    Object.keys(checks).forEach((n) => {
      form.elements[n].addEventListener('blur', () => { if (tried) validate(n); });
      form.elements[n].addEventListener('input', () => { if (tried && checks[n](form.elements[n].value)) validate(n); });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      tried = true;
      const bad = Object.keys(checks).filter((n) => !validate(n));
      const status = document.getElementById('status');
      if (bad.length) {
        status.textContent = bad.length === 1 ? 'Please fix the field marked above.' : 'Please fix the ' + bad.length + ' fields marked above.';
        form.elements[bad[0]].focus();
        return;
      }
      const d = new FormData(form);
      const text = [
        'Hello Record Book of India, I want to register a record.',
        'Name: ' + d.get('name'),
        'Mobile: ' + d.get('phone'),
        'City and state: ' + d.get('place'),
        'Category: ' + select.options[select.selectedIndex].text,
        'Achievement: ' + d.get('feat'),
      ].join('\n');
      const url = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text);
      status.textContent = 'If WhatsApp did not open, ';
      status.appendChild(Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'tap here to send your details.' }));
      window.open(url, '_blank', 'noopener');
    });
  }
})();
