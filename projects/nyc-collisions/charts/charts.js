'use strict';

document.querySelectorAll('.nyc-live-chart').forEach(chart => {
  const details = chart.querySelector('.nyc-chart-details');
  function describe(event) {
    const mark = event.target.closest('.nyc-mark');
    if (!mark) return;
    if (event.type === 'keydown') {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
    }
    details.textContent = mark.getAttribute('aria-label');
  }
  ['pointerover', 'focusin', 'click', 'keydown'].forEach(event => {
    chart.addEventListener(event, describe);
  });
});

/* Mobile navigation and reading state */
document.querySelectorAll('.nyc-live-chart .nyc-plot').forEach(plot => {
  const zh = document.documentElement.lang.startsWith('zh');
  const viewport = document.createElement('div');
  const message = document.createElement('small');
  message.className = 'plot-guide';
  message.textContent = zh ? '左右滑动看全图 · 轻点看数值' : 'Swipe across · Tap a mark for values';
  viewport.className = 'plot-scroll';
  viewport.setAttribute('role','region');
  viewport.setAttribute('aria-label',plot.getAttribute('aria-label') || (zh ? '图表' : 'Chart'));
  plot.before(message,viewport);
  viewport.append(plot);
  const check = () => {
    const over = viewport.scrollWidth > viewport.clientWidth + 1;
    message.hidden = !over;
    viewport.tabIndex = over ? 0 : -1;
  };
  check();
  window.addEventListener('resize',check);
  if (window.ResizeObserver) new ResizeObserver(check).observe(viewport);
});
