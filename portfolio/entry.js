(() => {
  'use strict';
  const root = document.documentElement;
  const intro = document.querySelector('.intro');
  const lines = [...intro.querySelectorAll('[data-line]')];
  const language = document.querySelector('#lang');
  const sound = document.querySelector('#sound');
  const links = [...document.querySelectorAll('.print')];
  const labels = links.map(a => a.querySelector('.caption span'));
  const originals = links.map(a => a.getAttribute('href'));
  const cn = lines.map(el => el.textContent);
  const chineseNames = labels.map(el => el.textContent);
  const en = ['Hi, I’m ', 'Yayun Zhou', '.', 'My personal website’s done. One last question.',
              'I can’t choose between these three. ', 'Will you pick one? ', cn[6]];
  const englishNames = ['Plants vs. Zombies', 'Between Two Cities', 'Afterglow'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const url = new URL(location.href);
  const storageKey = 'yayun.welcome.v1';
  let isEnglish = url.searchParams.get('lang') === 'en';
  let audio, keySound, timer, playing = false, enabled = false;
  function read(key) {
    try { return sessionStorage.getItem(storageKey+key) } catch { return null }
  }
  function remember(key, value) {
    try { sessionStorage.setItem(storageKey+key, value) } catch {}
  }
  function setSoundLabel() {
    const message = enabled ? (isEnglish ? 'Mute typing' : '关闭打字音效')
      : (isEnglish ? 'Replay with typing sounds' : '开启打字音效并重播');
    sound.title = message;
    sound.setAttribute('aria-label', message);
    sound.setAttribute('aria-pressed', String(enabled));
  }
  function languageSetup() {
    root.lang = isEnglish ? 'en' : 'zh-CN';
    document.title = isEnglish ? 'Yayun Zhou · Portfolio' : '周雅芸的个人网站 · Yayun Zhou';
    document.querySelector('nav').setAttribute('aria-label', isEnglish ? 'Preferences' : '偏好设置');
    language.lang = isEnglish ? 'zh-CN' : 'en';
    language.textContent = isEnglish ? '中文' : 'EN';
    language.setAttribute('aria-label', isEnglish ? '切换为中文' : 'Switch to English');
    setSoundLabel();
    const copy = isEnglish ? en : cn;
    lines.forEach((el,i) => { el.textContent=copy[i] });
    lines[0].parentElement.setAttribute('aria-label', copy.slice(0,3).join(''));
    lines[3].parentElement.setAttribute('aria-label', copy.slice(3,6).join(' '));
    links.forEach((a,i) => {
      labels[i].textContent = (isEnglish ? englishNames : chineseNames)[i];
      a.setAttribute('href', isEnglish ?
        (i===0 ? 'art-kit/website/index.html' : originals[i].replace('lang=zh','lang=en')) : originals[i]);
    });
  }
  function stop() {
    clearTimeout(timer);
    playing=false;
    intro.classList.remove('typing');
    lines.forEach((el,i) => {
      el.classList.remove('written');
      el.textContent=(isEnglish ? en : cn)[i];
    });
  }
  function makeKey() {
    const rate = audio.sampleRate;
    keySound = audio.createBuffer(1,Math.round(.045*rate),rate);
    const wave = keySound.getChannelData(0);
    let noise = 0;
    for(let i=0; i<wave.length; i++) {
      const t=i/rate;
      noise = noise*.53 + (Math.random()-.5)*.47;
      wave[i] = (.22*noise + .026*Math.sin(t*3400) + .016*Math.sin(t*5600))
        * Math.exp(-t*129) * Math.min(1, t*1900);
    }
  }
  function clickKey() {
    if (!enabled || !keySound || audio.state!=='running' || document.hidden) return;
    const key=audio.createBufferSource();
    key.buffer=keySound;
    key.playbackRate.value=.88+Math.random()*.28;
    key.connect(audio.destination);
    key.start();
  }
  function type() {
    stop();
    if (reduced.matches) { clickKey(); return }
    const copy = isEnglish ? en : cn;
    playing=true;
    intro.classList.add('typing');
    const spans=lines.map((el,i)=>{
      const typed=document.createElement('span'),rest=document.createElement('span');
      rest.className='rest'; rest.textContent=copy[i];
      el.replaceChildren(typed,rest);
      return {typed,rest};
    });
    let col=0, row=0, lastKey=-Infinity;
    const tick=()=>{
      const s=copy[row], {typed,rest}=spans[row];
      const amount = row===6 ? s.length : 1;
      col+=amount;
      typed.classList.add('cursor');
      typed.textContent=s.slice(0,col); rest.textContent=s.slice(col);
      if(performance.now()-lastKey>78 && /\S/.test(s[col-1])) {
        clickKey();
        lastKey=performance.now();
      }
      let delay=isEnglish ? 16 : 38;
      if(col>=s.length) {
        lines[row].classList.add('written');
        if(row===2 || row===3) delay+=195;
        if(++row>=copy.length) {timer=setTimeout(stop,160);return}
        col=0;
      }
      timer=setTimeout(()=>{typed.classList.remove('cursor');tick()},delay);
    };
    tick();
  }
  language.addEventListener('click',()=>{
    stop();
    isEnglish=!isEnglish;
    remember('lang',isEnglish ? 'en' : 'zh');
    url.searchParams.set('lang', isEnglish ? 'en' : 'zh');
    try { history.replaceState(null,'',url.href) } catch {}
    languageSetup();
  });
  sound.addEventListener('click',async()=>{
    if (enabled) {enabled=false;setSoundLabel();return}
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if(!keySound) makeKey();
      await audio.resume();
      enabled=true; setSoundLabel(); type();
    } catch {
      enabled=false;setSoundLabel();
      sound.hidden=true;type();
    }
  });
  window.addEventListener('pagehide',stop);
  intro.addEventListener('click',stop);
  document.addEventListener('keydown',e=>{if(playing && e.key==='Escape')stop()});
  reduced.addEventListener?.('change',e=>{if(e.matches)stop()});
  if(!url.searchParams.has('lang')) isEnglish=read('lang')==='en';
  languageSetup();
  if (!read('seen') && performance.getEntriesByType('navigation')[0]?.type!=='back_forward') type();
  remember('seen','1');
})();
