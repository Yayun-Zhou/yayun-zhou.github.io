const frames = [...document.querySelectorAll('iframe[data-poster-demo-frame]')];

window.addEventListener('message', ({ source, data }) => {
  if (data?.type !== 'futures-poster-demo-height') return;
  const frame = frames.find((entry) => entry.contentWindow === source);
  if (!frame || !Number.isFinite(data.height) || data.height < 300 || data.height > 5000) return;
  frame.style.height = `${Math.ceil(data.height) + 2}px`;
});
