/* Music finale: player, visualizer and photo slideshow synced to the song. */
(function () {
  'use strict';

  /* ---- MANUAL TIMESTAMPS: edit to match your song -------------------
     at    : "1:05" (minute:second), 65 (seconds) or "50%" of the song
     photo : which photo MUST be on screen from that moment
     Between these points, changes happen on strong beats.
     "end-12" means 12 seconds before the song ends.                   */
  const CUES = [
    { at: 0, photo: 1 },
    { at: '25%', photo: 8 },
    { at: '50%', photo: 16 },
    { at: '75%', photo: 24 },
    { at: 'end-12', photo: 30 }
  ];

  const $ = id => document.getElementById(id);
  const audio = $('audio'), playBtn = $('play'), seek = $('seek'), volume = $('volume');
  const canvas = $('visualizer'), g = canvas.getContext('2d');
  const frame = $('frame'), layers = [...frame.querySelectorAll('.layer')], empty = $('empty');
  const caption = $('caption'), notice = $('notice'), finale = $('finale');

  let ctx = null, analyser = null, gain = null, data = null;
  let index = 0, changedAt = 0, active = 0, requestId = 0, raf = 0, dragging = false;
  let history = [], lastBeat = 0, shortAvg = 0, longAvg = 0, accentTimer = 0;

  /* ---- slideshow ---- */
  function show(i) {
    index = Math.max(0, Math.min(App.TOTAL - 1, i));
    changedAt = audio.currentTime || 0;
    const n = index + 1, mine = ++requestId;
    const next = layers[1 - active];
    const front = next.querySelector('.front'), back = next.querySelector('.back');
    App.loadPhoto(front, n, ok => {
      if (mine !== requestId) return; // a newer photo was asked for
      caption.textContent = App.CAPTIONS[index];
      $('counter').textContent = `${n} / ${App.TOTAL}`;
      front.hidden = back.hidden = !ok;
      empty.hidden = ok;
      if (ok) { back.src = front.src; front.alt = App.CAPTIONS[index]; }
      else empty.textContent = `Add photo${App.pad(n)}.jpg to assets/images`;
      layers[active].classList.remove('on');
      next.classList.toggle('alt', n % 2 === 0);
      next.classList.add('on');
      active = 1 - active;
    });
  }

  function seconds(at, duration) {
    if (typeof at === 'number') return at;
    if (at.startsWith('end-')) return Math.max(0, duration - Number(at.slice(4)));
    if (at.endsWith('%')) return duration * parseFloat(at) / 100;
    const [m, s] = at.split(':').map(Number);
    return m * 60 + s;
  }
  function cuePoints() {
    const d = Number.isFinite(audio.duration) ? audio.duration : 200;
    return CUES.map(c => ({ t: seconds(c.at, d), i: c.photo - 1 })).sort((a, b) => a.t - b.t);
  }
  // Which photo belongs at time t (used after seeking)
  function photoAt(t) {
    const cues = cuePoints();
    let a = cues[0];
    for (const b of cues.slice(1)) {
      if (t < b.t) return Math.floor(a.i + (b.i - a.i) * Math.max(0, t - a.t) / Math.max(1, b.t - a.t));
      a = b;
    }
    return a.i;
  }

  function direct(strongBeat) {
    const t = audio.currentTime;
    const cues = cuePoints();
    const passed = cues.filter(c => c.t <= t).pop();
    if (passed && index < passed.i && changedAt < passed.t) { show(passed.i); return; }
    const goal = cues.find(c => c.t > t);
    if (!goal || index + 1 >= goal.i) return; // wait for the timestamp
    const slot = Math.max(3, (goal.t - changedAt) / (goal.i - index));
    const energy = longAvg ? shortAvg / longAvg : 1;
    const hold = Math.max(3, slot * (energy > 1.08 ? 0.75 : energy < 0.92 ? 1.2 : 1));
    const held = t - changedAt;
    // strong beat after the hold time, or a timed fallback if no beat arrives
    const timed = analyser ? held >= slot * 1.35 : held >= slot;
    if ((held >= hold && strongBeat) || timed) show(index + 1);
  }

  /* ---- Web Audio ---- */
  function setupAudio() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    // Browsers mute analysed audio for pages opened straight from a folder (file://).
    if (!AC || location.protocol === 'file:') {
      notice.textContent = 'Timed slideshow mode. Beat sync switches on when the site is hosted online.';
      return;
    }
    try {
      ctx = new AC();
      const source = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.6;
      gain = ctx.createGain();
      source.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);
      data = new Uint8Array(analyser.frequencyBinCount);
      audio.volume = 1;
      gain.gain.value = Number(volume.value);
    } catch (err) {
      analyser = null;
      notice.textContent = 'Beat detection is unavailable, so photos change on a timer.';
    }
  }

  function detectBeat() {
    if (!analyser) return false;
    analyser.getByteFrequencyData(data);
    let bass = 0;
    for (let k = 1; k <= 5; k++) bass += data[k];
    bass /= 5;
    let all = 0;
    for (let k = 0; k < 200; k++) all += data[k];
    all /= 200;
    shortAvg += (all - shortAvg) * 0.02;
    longAvg += (all - longAvg) * 0.002;
    history.push(bass);
    if (history.length > 60) history.shift();
    const mean = history.reduce((s, v) => s + v, 0) / history.length;
    const sd = Math.sqrt(history.reduce((s, v) => s + (v - mean) ** 2, 0) / history.length);
    const now = performance.now();
    if (history.length < 30 || now - lastBeat < 350 || bass < 60 || bass < mean + Math.max(8, sd)) return false;
    lastBeat = now;
    // small accent on every beat
    frame.classList.add('accent');
    clearTimeout(accentTimer);
    accentTimer = setTimeout(() => frame.classList.remove('accent'), 140);
    return bass > mean + Math.max(14, sd * 1.5); // strong beat
  }

  function draw() {
    const w = canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1);
    const h = canvas.height = canvas.clientHeight * (window.devicePixelRatio || 1);
    const bars = 40, step = w / bars;
    for (let b = 0; b < bars; b++) {
      let v = 0.04;
      if (!audio.paused) v = analyser ? data[2 + b * 4] / 255 : 0.2 + 0.25 * Math.abs(Math.sin(audio.currentTime * 3 + b * 0.5));
      const bh = Math.max(4, v * h);
      g.fillStyle = b % 2 ? '#F2AFC6' : '#9CC9EF';
      g.fillRect(b * step + step * 0.2, (h - bh) / 2, step * 0.6, bh);
    }
  }

  function loop() {
    const strong = detectBeat();
    direct(strong);
    draw();
    raf = requestAnimationFrame(loop);
  }

  /* ---- player ---- */
  const time = s => Number.isFinite(s) ? `${Math.floor(s / 60)}:${App.pad(Math.floor(s % 60))}` : '0:00';

  function fail() {
    notice.textContent = 'The song could not be loaded. Check that the file is assets/music.mp3, then reload.';
    playBtn.textContent = '▶ Play';
  }

  playBtn.addEventListener('click', () => {
    if (!audio.paused) { audio.pause(); return; }
    if (audio.error) { fail(); return; }
    setupAudio();
    if (ctx && ctx.state !== 'running') ctx.resume();
    if (audio.ended) restart();
    audio.play().catch(fail);
  });
  function restart() {
    audio.currentTime = 0;
    finale.hidden = true;
    history = []; shortAvg = longAvg = 0;
    show(0);
  }
  $('replay').addEventListener('click', () => {
    restart();
    if (ctx) ctx.resume();
    audio.play().catch(fail);
    frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('prev').addEventListener('click', () => show(index - 1));
  $('next').addEventListener('click', () => show(index + 1));

  audio.addEventListener('play', () => {
    playBtn.textContent = '❚❚ Pause';
    finale.hidden = true;
    frame.classList.add('playing');
    cancelAnimationFrame(raf);
    loop();
  });
  audio.addEventListener('pause', () => {
    playBtn.textContent = '▶ Play';
    cancelAnimationFrame(raf);
    draw();
  });
  audio.addEventListener('ended', () => {
    cancelAnimationFrame(raf);
    show(App.TOTAL - 1);
    draw();
    finale.hidden = false;
    finale.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  audio.addEventListener('error', fail);
  audio.addEventListener('loadedmetadata', () => { $('total').textContent = time(audio.duration); });
  audio.addEventListener('timeupdate', () => {
    $('current').textContent = time(audio.currentTime);
    if (!dragging && audio.duration) seek.value = (audio.currentTime / audio.duration) * 1000;
  });
  seek.addEventListener('input', () => { dragging = true; });
  seek.addEventListener('change', () => {
    dragging = false;
    if (!audio.duration) return;
    audio.currentTime = (seek.value / 1000) * audio.duration;
    finale.hidden = true;
    show(photoAt(audio.currentTime));
  });
  volume.addEventListener('input', () => {
    if (gain) gain.gain.value = Number(volume.value);
    else audio.volume = Number(volume.value);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && ctx && !audio.paused) ctx.resume();
  });

  if (audio.error) fail();
  if (audio.readyState >= 1) $('total').textContent = time(audio.duration);
  show(0);
  draw();
})();
