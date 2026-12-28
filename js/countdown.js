(function () {
  'use strict';
  // Midnight, 1 January 2027, Indian Standard Time (UTC+05:30). Same instant on every device.
  const TARGET = Date.parse('2027-01-01T00:00:00+05:30');
  const ids = ['days', 'hours', 'minutes', 'seconds'];
  let timer;

  function tick() {
    const left = Math.max(0, TARGET - Date.now());
    const s = Math.floor(left / 1000);
    const values = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    ids.forEach((id, i) => { document.getElementById(id).textContent = App.pad(values[i]); });
    if (left === 0) {
      document.getElementById('count-label').textContent = "It's 2027! Happy New Year, Aarshia ✨";
      clearInterval(timer);
    }
  }
  timer = setInterval(tick, 1000);
  tick();
})();
