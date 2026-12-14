'use strict';

const languageLink = document.querySelector('.language-switch');
const translatedPage = new URL(languageLink.href);

function preserveSection() {
  translatedPage.hash = window.location.hash;
  translatedPage.search = languageLink.search;
  languageLink.href = translatedPage.href;
}

window.addEventListener('hashchange', preserveSection);
languageLink.addEventListener('pointerdown', preserveSection);
languageLink.addEventListener('click', preserveSection);
preserveSection();

// Keep the language switch reachable with the site menu closed.
(() => {
  const header = document.querySelector('.site-header .header-inner');
  const nav = header?.querySelector('nav');
  if (!nav || !window.matchMedia || !nav.contains(languageLink)) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const small = matchMedia('(max-width: 60rem)');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'garden-toggle';
  button.setAttribute('aria-label', zh ? '主菜单' : 'Main menu');
  nav.id ||= 'garden-nav';
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = '<span aria-hidden="true"></span>';
  const origin = document.createComment('language');
  languageLink.before(origin);
  const setOpen = open => {
    header.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  function layout() {
    setOpen(false);
    header.classList.toggle('compact', small.matches);
    document.body.classList.toggle('compact-top', small.matches);
    if (small.matches) nav.before(languageLink,button);
    else {
      origin.after(languageLink);
      button.remove();
    }
  }
  button.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      setOpen(false);
      button.focus({preventScroll:true});
    }
  });
  function dismiss(e) {
    if (header.classList.contains('menu-open') && !header.contains(e.target)) setOpen(false);
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  nav.addEventListener('click', () => setOpen(false));
  window.addEventListener('pageshow', layout);
  if (small.addEventListener) small.addEventListener('change', layout);
  else small.addListener(layout);
  layout();
})();

// Activate the original link from the cover or heading without duplicating tab stops.
(() => {
  document.querySelectorAll('.featured-folio,.project-catalog-page .catalog-card').forEach(card => {
    const link = card.querySelector('a.project-action,.featured-folio a');
    if (!link) return;
    card.classList.add('cover-active');
    card.addEventListener('click', event => {
      if (event.defaultPrevented || event.target.closest('a,button') ||
          !event.target.closest('.catalog-art,.featured-folio > img,h2,h3') ||
          window.getSelection()?.toString()) return;
      if (event.ctrlKey || event.metaKey) window.open(link.href,'_blank','noopener');
      else link.click();
    });
  });
})();
