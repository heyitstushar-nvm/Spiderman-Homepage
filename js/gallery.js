/* Photo grids, full-screen lightbox and slideshow (pages 3 and 8). */
(function () {
  'use strict';
  const grid = document.getElementById('photos');
  const list = grid.dataset.set === 'dump' ? App.PHOTO_DUMP : Array.from({ length: App.TOTAL }, (_, i) => i + 1);
  const loaded = new Map(); // photo number -> working image address

  list.forEach(n => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'photo glass';
    b.setAttribute('aria-label', `Open photo ${n}: ${App.CAPTIONS[n - 1]}`);
    const img = document.createElement('img');
    img.alt = App.CAPTIONS[n - 1];
    img.decoding = 'async';
    App.loadPhoto(img, n, ok => {
      if (ok) loaded.set(n, img.src);
      else { b.classList.add('missing'); b.dataset.missing = `Add photo${App.pad(n)}.jpg`; }
    });
    b.append(img);
    b.addEventListener('click', () => { if (loaded.has(n)) open(n); });
    grid.append(b);
  });

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<img alt=""><p aria-live="polite"></p><div class="row">' +
    '<button type="button" class="btn soft" data-act="prev" aria-label="Previous photo">‹</button>' +
    '<button type="button" class="btn soft" data-act="play">Slideshow</button>' +
    '<button type="button" class="btn soft" data-act="next" aria-label="Next photo">›</button>' +
    '<button type="button" class="btn" data-act="close">Close</button></div>';
  document.body.append(box);
  const big = box.querySelector('img');
  const caption = box.querySelector('p');
  const playBtn = box.querySelector('[data-act="play"]');
  let current = 0, timer = null, opener = null;

  function show(n) {
    current = n;
    big.src = loaded.get(n);
    big.alt = App.CAPTIONS[n - 1];
    caption.textContent = App.CAPTIONS[n - 1];
  }
  function step(dir) {
    const have = list.filter(n => loaded.has(n));
    show(have[(have.indexOf(current) + dir + have.length) % have.length]);
  }
  function slideshow(on) {
    clearInterval(timer);
    timer = on ? setInterval(() => step(1), 3500) : null;
    playBtn.textContent = on ? 'Pause' : 'Slideshow';
  }
  function open(n) {
    opener = document.activeElement;
    show(n);
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('[data-act="close"]').focus();
  }
  function close() {
    slideshow(false);
    box.hidden = true;
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  box.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'prev') step(-1);
    else if (act === 'next') step(1);
    else if (act === 'play') slideshow(!timer);
    else if (act === 'close' || e.target === box) close();
  });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'Tab') { // keep keyboard focus inside the viewer
      const btns = [...box.querySelectorAll('button')];
      const i = btns.indexOf(document.activeElement);
      e.preventDefault();
      btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
    }
  });
  let startX = null;
  box.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  const all = document.getElementById('slideshow');
  if (all) all.addEventListener('click', () => {
    const first = list.find(n => loaded.has(n));
    if (first) { open(first); slideshow(true); }
  });
})();
