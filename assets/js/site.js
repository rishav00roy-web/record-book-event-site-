// Paste the WhatsApp channel invite link between the quotes to show the "Open the channel" button.
const CHANNEL_URL = '';

(function () {
  'use strict';

  const channel = document.querySelector('[data-channel]');
  if (channel && CHANNEL_URL) {
    channel.href = CHANNEL_URL;
    channel.hidden = false;
    const ask = document.querySelector('[data-channel-ask]');
    if (ask) ask.hidden = true;
  }

  const header = document.querySelector('.top');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const form = document.getElementById('reg');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const d = new FormData(form);
      const text = [
        'Hello Record Book of India, I want to register a record.',
        'Name: ' + d.get('name'),
        'Mobile: ' + d.get('phone'),
        'City and state: ' + d.get('place'),
        'Category: ' + d.get('category'),
        'Achievement: ' + d.get('feat'),
      ].join('\n');
      const url = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text);
      const status = document.getElementById('status');
      status.textContent = 'If WhatsApp did not open, ';
      const link = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'tap here to send your details.' });
      status.appendChild(link);
      window.open(url, '_blank', 'noopener');
    });
  }

  if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const hero = document.querySelector('.hero');
    if (hero) {
      gsap.timeline({ defaults: { ease: 'power4.out', duration: 0.9 } })
        .from('.hero-copy > *', { y: 36, autoAlpha: 0, stagger: 0.1 })
        .from('.hero-art img', { y: 70, autoAlpha: 0, duration: 1.2 }, 0.1)
        .from('.ghost', { scale: 1.12, autoAlpha: 0, duration: 1.4 }, 0);
      if (window.ScrollTrigger) {
        gsap.to('.ghost', { yPercent: 35, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
      }
    }
  }
})();
