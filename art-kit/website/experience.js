'use strict';

function openLinkedSemester() {
  const semester = document.getElementById(window.location.hash.slice(1));
  if (semester?.id === 'hundred-river-review') {
    semester.scrollIntoView({behavior:'instant',block:'start'});
    return;
  }
  if (semester instanceof HTMLDetailsElement) {
    semester.open = true;
    semester.scrollIntoView();
  }
}

window.addEventListener('hashchange', openLinkedSemester);
openLinkedSemester();

if (location.hash === '#hundred-river-review') {
  window.addEventListener('load', () => {
    if(location.hash === '#hundred-river-review') openLinkedSemester();
  }, {once:true});
}
