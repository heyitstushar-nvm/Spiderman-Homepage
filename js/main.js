/* Shared by every page. EDIT PHOTO CAPTIONS HERE. */
(function () {
  'use strict';

  // One caption per photo: the first is for photo01, the last for photo30.
  const CAPTIONS = [
    'A little moment worth remembering.', 'Some moments just deserve to stay.', 'A smile that deserves its own spotlight.',
    'Some pictures really do say everything.', 'Just another reason to appreciate the little things.', 'Proof that good days happen.',
    'Camera roll favourite, officially.', 'Frame this one in your head.', 'Main character energy, casually.',
    'The kind of picture you scroll back to.', 'Effortless, as usual.', 'A tiny chapter of a big year.',
    'Good vibes, fully documented.', 'This one needed no filter.', 'Saved for a happy replay.',
    'Ordinary day, memorable frame.', 'A little sunshine, stored.', 'Unapologetically you.',
    'Worth a second look.', 'Collecting moments, not just photos.', 'A soft, happy kind of memory.',
    'Right place, right smile.', 'One for the highlights.', 'Small moment, big mood.',
    'The year had its good parts.', 'Keep this energy for 2027.', 'Certified keeper.',
    'Still smiling about this one.', "Here's to more beautiful moments ahead.", 'And the story keeps going.'
  ];
  const TOTAL = CAPTIONS.length;            // 30 photos
  const PHOTO_DUMP = [1, 2, 3, 4, 5];       // photos shown on page 3
  const FLOW = ['index', 'introduction', 'photodump', 'appreciation', 'challenge', 'wishes', 'countdown-finale', 'grand-finale', 'music-finale'];
  const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];

  const pad = n => String(n).padStart(2, '0');

  // Loads assets/images/photoNN.(jpg|png|...) into an <img>.
  function loadPhoto(img, n, done) {
    let i = 0;
    img.onload = () => done && done(true);
    img.onerror = () => {
      i += 1;
      if (i < EXTENSIONS.length) img.src = `assets/images/photo${pad(n)}.${EXTENSIONS[i]}`;
      else if (done) done(false);
    };
    img.src = `assets/images/photo${pad(n)}.${EXTENSIONS[0]}`;
  }

  window.App = { CAPTIONS, TOTAL, PHOTO_DUMP, pad, loadPhoto };

  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const page = document.body.dataset.page;
  const at = FLOW.indexOf(page);

  // Background orbs and particles
  const orbs = el('div', 'orbs');
  orbs.setAttribute('aria-hidden', 'true');
  orbs.append(el('i'), el('i'), el('i'));
  document.body.prepend(orbs);
  for (let i = 0; i < 18; i++) {
    const p = el('span', 'particle');
    const size = 4 + Math.random() * 7;
    p.setAttribute('aria-hidden', 'true');
    p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;background:${i % 2 ? '#F7C9D8' : '#B9D9F5'};animation-duration:${12 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s`;
    document.body.append(p);
  }

  // Floating navigation
  if (at > 0) {
    const nav = el('nav', 'nav glass');
    nav.setAttribute('aria-label', 'Pages');
    const link = (i, symbol, label) => {
      if (i < 0 || i >= FLOW.length) { const s = el('span', 'ghost'); s.textContent = symbol; s.setAttribute('aria-hidden', 'true'); return s; }
      const a = el('a'); a.href = `${FLOW[i]}.html`; a.textContent = symbol; a.setAttribute('aria-label', label); return a;
    };
    const dots = el('div', 'dots');
    dots.setAttribute('role', 'img');
    dots.setAttribute('aria-label', `Page ${at + 1} of ${FLOW.length}`);
    FLOW.forEach((_, i) => dots.append(el('i', i === at ? 'on' : '')));
    nav.append(link(at - 1, '‹', 'Previous page'), dots, link(at + 1, '›', 'Next page'));
    document.body.prepend(nav);
  }

  // Soft fade between pages
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => { window.location.href = a.getAttribute('href'); }, 280);
  });
  window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));

  // Expandable cards (appreciation and wishes)
  document.querySelectorAll('.reveal').forEach(card => {
    card.addEventListener('click', () => card.setAttribute('aria-expanded', card.getAttribute('aria-expanded') !== 'true'));
  });

  // Hidden greeting
  const spark = document.getElementById('spark');
  if (spark) spark.addEventListener('click', () => {
    document.getElementById('secret').hidden = false;
    spark.textContent = '🌸';
  });
})();
