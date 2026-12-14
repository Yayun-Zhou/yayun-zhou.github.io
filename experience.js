'use strict';

function openLinkedSemester() {
  const semester = document.getElementById(window.location.hash.slice(1));
  if (semester instanceof HTMLDetailsElement) {
    semester.open = true;
    semester.scrollIntoView();
  }
}

window.addEventListener('hashchange', openLinkedSemester);
openLinkedSemester();
