(() => {
  const copy=document.querySelector('.copy-email');
  const address=document.querySelector('a[href^="mailto:"] .contact-link-value');
  if (!copy || !address) return;
  const zh=document.documentElement.lang.startsWith('zh'), label=copy.textContent;
  copy.hidden=false;
  copy.setAttribute('aria-live','polite');
  let reset;
  copy.onclick=async()=>{
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.textContent=zh?'已复制':'Copied';
      copy.classList.add('stamped');
    }catch{
      const range=document.createRange();
      range.selectNodeContents(address);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent=zh?'已选中':'Selected';
    }
    reset=setTimeout(()=>{copy.classList.remove('stamped');copy.textContent=label;},2500);
  };
})();
