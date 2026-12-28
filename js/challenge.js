/* The quiz. Edit the questions below. "lucky" is the position (0, 1, 2) of the lucky answer. */
(function () {
  'use strict';
  const QUESTIONS = [
    { q: 'Pick a door to open in 2027.', a: ['The pink one', 'The blue one', 'The sparkly one'], lucky: 2 },
    { q: 'You find a ₹100 note in an old pocket. You…', a: ['Buy a snack', 'Save it', 'Tell absolutely everyone'], lucky: 0 },
    { q: 'Choose your New Year superpower.', a: ['Instant good hair days', 'Never-ending phone battery', 'Perfect timing'], lucky: 2 },
    { q: 'Midnight hits. What are you doing?', a: ['Making a wish', 'Already asleep', 'Taking 47 photos'], lucky: 0 },
    { q: 'Pick a number, any number.', a: ['7', '11', '27'], lucky: 2 }
  ];
  const card = document.getElementById('quiz');
  const bar = document.getElementById('bar');
  let i = 0, score = 0;

  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text || ''; return e; };

  function render() {
    bar.style.width = `${(i / QUESTIONS.length) * 100}%`;
    card.innerHTML = '';
    const wrap = make('div', 'slide-in');
    const item = QUESTIONS[i];
    const options = make('div', 'options');
    const feedback = make('p', 'feedback');
    feedback.setAttribute('aria-live', 'polite');
    const next = make('button', 'btn', i === QUESTIONS.length - 1 ? 'See my score' : 'Next');
    next.type = 'button';
    next.hidden = true;
    next.addEventListener('click', () => { i += 1; i < QUESTIONS.length ? render() : finish(); });

    item.a.forEach((text, n) => {
      const b = make('button', 'option', text);
      b.type = 'button';
      b.addEventListener('click', () => {
        const won = n === item.lucky;
        if (won) score += 1;
        options.querySelectorAll('button').forEach((x, k) => {
          x.disabled = true;
          if (k === item.lucky) x.classList.add('lucky');
        });
        b.classList.add('picked');
        feedback.textContent = won ? 'Ooh, lucky pick! The universe approves ✨' : 'Bold choice. The luck was hiding next door 👀';
        bar.style.width = `${((i + 1) / QUESTIONS.length) * 100}%`;
        next.hidden = false;
        next.focus();
      });
      options.append(b);
    });
    wrap.append(make('p', 'label', `Question ${i + 1} of ${QUESTIONS.length}`), make('h2', '', item.q), options, feedback, next);
    card.append(wrap);
  }

  function finish() {
    card.innerHTML = '';
    const wrap = make('div', 'slide-in');
    const verdict = score >= 4 ? 'Ridiculously lucky. Please share some.' : score >= 2 ? 'Nicely lucky. 2027 has plans for you.' : "Saving all your luck for 2027. Smart move.";
    const again = make('button', 'btn soft', 'Play again');
    again.type = 'button';
    again.addEventListener('click', () => { i = 0; score = 0; render(); });
    wrap.append(make('p', 'label', 'Your luck score'), make('p', 'score', `${score}/${QUESTIONS.length}`), make('p', 'feedback', verdict), again);
    card.append(wrap);
    confetti();
  }

  function confetti() {
    for (let n = 0; n < 36; n++) {
      const p = make('span', 'particle');
      p.style.cssText = `left:${Math.random() * 100}%;width:9px;height:14px;border-radius:4px;z-index:5;background:${['#F7C9D8', '#B9D9F5', '#FADDE7'][n % 3]};animation:rise ${2 + Math.random() * 2}s ease-out forwards`;
      document.body.append(p);
      setTimeout(() => p.remove(), 4200);
    }
  }
  render();
})();
