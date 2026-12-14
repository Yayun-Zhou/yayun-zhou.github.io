'use strict';

document.querySelectorAll('[data-featured-shelf]').forEach(shelf => {
  const controls = shelf.querySelector('.featured-choices');
  const buttons = [...controls.querySelectorAll('button[aria-controls]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  if (!panels.length || panels.some(panel => !panel || !shelf.contains(panel))) return;

  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => show(index));
  });

  show(0);
  shelf.classList.add('is-interactive');
  controls.hidden = false;

  controls.addEventListener('keydown', event => {
    const i = buttons.indexOf(event.target.closest('button'));
    if (i < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 :
      (i + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    show(next);
    buttons[next].focus({preventScroll:true});
  });
  const details = shelf.querySelector('.featured-details');
  if (!details) return;
  const hint = document.createElement('div');
  hint.className = 'shelf-cue';
  hint.textContent = document.documentElement.lang.startsWith('zh') ? '←  左右滑动切换  →' : '←  Swipe to browse  →';
  details.before(hint);
  const note = document.createElement('span');
  note.className = 'shelf-status';
  note.setAttribute('role','status');
  details.append(note);
  let start, lastSwipe = 0;
  details.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  details.addEventListener('touchcancel', () => {start=null;}, {passive:true});
  details.addEventListener('touchend', event => {
    const from = start;
    start = null;
    if (!from || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - from.clientX;
    const dy = event.changedTouches[0].clientY - from.clientY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)*1.6) return;
    const i = panels.findIndex(p => !p.hidden);
    const next = (i + (dx < 0 ? 1 : -1) + panels.length) % panels.length;
    lastSwipe = Date.now();
    show(next);
    note.textContent = panels[next].querySelector('h3').textContent;
  }, {passive:true});
  details.addEventListener('click', event => {
    if (event.detail && Date.now() - lastSwipe < 320) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

});
