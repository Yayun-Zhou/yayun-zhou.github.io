'use strict';

// Without JavaScript the six links simply jump to six readable entries.
(() => {
  const shelf = document.querySelector('.plant-shelf');
  const journal = document.querySelector('.plant-journal');
  if (!shelf || !journal) return;
  const tabs = [...shelf.querySelectorAll('a')];
  const pages = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || !pages.every(Boolean)) return;

  const fromHash = () => Math.max(0, tabs.findIndex(tab => tab.hash === location.hash));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:960px)');
  const edge = document.createElement('div');
  edge.className = 'journal-page-edge';
  edge.setAttribute('aria-hidden', 'true');
  journal.append(edge);
  let active = -1;
  let motions = [];
  let outgoing;

  function stopTurn() {
    for (const motion of motions) {
      motion.onfinish = null;
      motion.cancel();
    }
    motions = [];
    outgoing?.classList.remove('leaving');
    outgoing = null;
  }

  function turnPage(previous, next) {
    if (!previous || reduceMotion.matches || !next.animate) return;
    const small = compact.matches;
    const timings = {duration: small ? 160 : 250, fill: 'both'};
    if (!small) {
      outgoing = previous;
      outgoing.classList.add('leaving');
      motions.push(outgoing.animate([
        {opacity: 1},
        {opacity: .85, offset: .17},
        {opacity: 0, offset: .46},
        {opacity: 0}
      ], timings));
    }

    motions.push(edge.animate([
      {opacity: 0, transform: 'translateY(2px) scaleY(.25)'},
      {opacity: small ? .55 : 1, transform: small ? 'translateY(-3px) scaleY(.65)' : 'translateY(-10px) scaleY(1)', offset: .38},
      {opacity: 0, transform: 'translateY(-16px) scaleY(.2)'}
    ], {...timings, easing: 'ease-out'}));

    const reveal = next.animate(small ? [
      {opacity: .55}, {opacity: 1}
    ] : [
      {opacity: 0}, {opacity: 0, offset: .27}, {opacity: 1, offset: .9}, {opacity: 1}
    ], timings);
    motions.push(reveal);
    reveal.onfinish = stopTurn;
  }

  function show(index, write = false, animate = true) {
    const previous = active;
    if (previous !== index) stopTurn();
    active = index;
    tabs.forEach((tab,i) => {
      const current = i === index;
      tab.tabIndex = current ? 0 : -1;
      tab.setAttribute('aria-selected', String(current));
      pages[i].hidden = !current;
      pages[i].inert = !current;
    });
    if (write) {
      const hash = tabs[index].hash;
      try { history.replaceState(history.state, '', hash); }
      catch { location.hash = hash; }
      const switcher = document.querySelector('.language-switch');
      if (switcher) switcher.hash = hash;
      if (animate && previous !== index) turnPage(pages[previous], pages[index]);
    }
  }
  shelf.setAttribute('role','tablist');
  tabs.forEach((tab,i) => {
    const page = pages[i];
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',page.id);
    page.setAttribute('role','tabpanel');
    page.setAttribute('aria-labelledby',tab.id);
    page.tabIndex = 0;
    tab.addEventListener('click',event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const top = journal.getBoundingClientRect().top;
      const scrollToPage = compact.matches && top > innerHeight - 200;
      show(i, true, !scrollToPage);
      // Reveal the heading without running a page turn and a scroll together.
      if (scrollToPage) {
        window.scrollBy({top:top - Math.max(innerHeight * .45, innerHeight - 230),
          behavior:reduceMotion.matches ? 'instant' : 'smooth'});
      }
    });
    tab.addEventListener('keydown',event => {
      const n = {ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+3,ArrowUp:i-3,Home:0,End:tabs.length-1}[event.key];
      if (n !== undefined) {
        event.preventDefault();
        const next = (n + tabs.length) % tabs.length;
        tabs[next].focus();
        show(next,true);
      } else if (event.key === ' ') {
        event.preventDefault();
        tab.click();
      }
    });
  });
  reduceMotion.addEventListener('change', stopTurn);
  compact.addEventListener('change', stopTurn);
  show(fromHash());
  window.addEventListener('hashchange', () => {
    if (!location.hash || tabs.some(tab => tab.hash === location.hash)) show(fromHash());
  });
})();
