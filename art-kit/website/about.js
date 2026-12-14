'use strict';

// Keep links saved before Experience moved out of the About book working.
function followLegacyExperienceLink() {
  if (/^#(?:experience|academic-year-[1-3](?:-spring)?)$/.test(window.location.hash)) {
    window.location.replace('experience.html' + window.location.hash);
  }
}

window.addEventListener('hashchange', followLegacyExperienceLink);
followLegacyExperienceLink();

(() => {
  const album = document.querySelector('.achievement-sheet');
  const tabs = [...album.querySelectorAll('.folio-tabs button')];
  const secret = document.querySelector('.secret-book');
  const photo = document.querySelector('.book-photo');

  function makePager(frame, pages, onTurn) {
    const controls = frame.querySelector('.turns');
    const number = controls.querySelector('b');
    let active = 0;
    function select(index, user = false) {
      const previous = active;
      active = (index + pages.length) % pages.length;
      pages.forEach((p, n) => {
        p.hidden = n !== active;
        p.inert = p.hidden;
      });
      number.textContent = active + 1;
      onTurn?.(active, user);
      if (user && active !== previous && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pages[active].animate?.([
          {opacity: .5, transform: 'translateX(' + (index > previous ? 8 : -8) + 'px)'},
          {opacity: 1, transform: 'translateX(0)'}
        ], {duration: 190, easing: 'ease-out'});
      }
    }
    controls.hidden = false;
    controls.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => select(active + Number(btn.dataset.step), true));
    });
    frame.addEventListener('keydown', e => {
      if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      select(active + (e.key === 'ArrowLeft' ? -1 : 1), true);
      if (tabs.includes(e.target)) tabs[active].focus({preventScroll:true});
    });
    let start;
    frame.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    frame.addEventListener('touchend', e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(52, Math.abs(dy)*1.65)) select(active + (dx < 0 ? 1 : -1), true);
    }, {passive:true});
    return select;
  }

  const choose = makePager(album, [...album.querySelectorAll('.folio')], (index, user) => {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
    if (!user) return;
    const hash = '#' + tabs[index].getAttribute('aria-controls');
    try {
      history.replaceState(history.state, '', hash);
    } catch {
      location.hash = hash;
    }
    document.querySelector('.language-switch').hash = hash;
    const heading = album.querySelector('h2');
    if (heading.getBoundingClientRect().top < 0) heading.scrollIntoView({block:'start'});
  });
  album.querySelector('.folio-tabs').hidden = false;
  tabs.forEach((btn, index) => btn.addEventListener('click', () => choose(index, true)));
  function followBookmark() {
    const hash = location.hash;
    const index = tabs.findIndex(b => '#' + b.getAttribute('aria-controls') === hash);
    if (hash === '#finance') choose(2);
    else if (index >= 0 || !hash || hash === '#achievements') choose(Math.max(index, 0));
  }
  choose(0);
  followBookmark();
  window.addEventListener('hashchange', followBookmark);

  const reveal = makePager(secret, [...secret.querySelectorAll('section')]);
  reveal(0);
  photo.disabled = false;
  photo.addEventListener('click', () => secret.showModal());
  secret.querySelector('.secret-close').addEventListener('click', () => secret.close());
  secret.addEventListener('click', e => {
    if (e.target !== secret) return;
    const r = secret.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) secret.close();
  });
})();
