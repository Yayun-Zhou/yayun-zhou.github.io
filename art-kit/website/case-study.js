'use strict';

// Reuse the real section links. Without JS the table of contents stays expanded.
(() => {
  const menu = document.querySelector('.case-menu');
  const article = document.querySelector('.case-sections');
  const links = [...document.querySelectorAll('.case-menu a[href^="#"]')];
  const chapters = links.map(a => document.getElementById(a.hash.slice(1)));
  if (!menu || !article || !links.length || chapters.includes(null)) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const short = window.matchMedia?.('(max-width: 60rem)');
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'reading-bar';
  bar.innerHTML = '<span class="growth" aria-hidden="true"></span><span class="read-name"></span>' +
    '<span class="read-count"></span><span class="read-arrow" aria-hidden="true"></span>' +
    '<span class="read-track" aria-hidden="true"><span></span></span>';
  const list = document.createElement('div');
  list.className = 'reading-list';
  list.id = 'reading-list';
  list.append(...links);
  menu.prepend(bar,list);
  menu.classList.add('reader');
  const label = bar.querySelector('.read-name');
  const count = bar.querySelector('.read-count');
  const fill = bar.querySelector('.read-track span');
  let current = -1, pending = false, last = -1;
  function setOpen(open) {
    menu.classList.toggle('show-links', open);
    if (short?.matches) {
      bar.setAttribute('aria-controls',list.id);
      bar.setAttribute('aria-expanded',String(open));
    } else {
      bar.removeAttribute('aria-expanded');
      bar.removeAttribute('aria-controls');
    }
  }
  function update() {
    pending = false;
    let i = 0;
    const line = Math.min(145, Math.max(82, innerHeight * .2));
    const rect = article.getBoundingClientRect();
    for (let n=1; n<chapters.length; n++) {
      if (chapters[n].getBoundingClientRect().top > line) break;
      i = n;
    }
    const done = rect.bottom <= innerHeight + 2 && rect.top < line;
    const target = links.findIndex(a => a.hash === location.hash);
    if (done) i = chapters.length-1;
    else if (target >= 0) {
      const t = chapters[target].getBoundingClientRect().top;
      if (t >= 0 && t < line + 8) i = target;
    }
    const percent = done ? 100 : Math.max(0,Math.min(99,
      Math.floor(100 * (line - rect.top) / Math.max(1,rect.height - innerHeight + line))));
    if (percent !== last) {
      fill.style.transform = 'scaleX(' + percent/100 + ')';
      bar.classList.toggle('bloom', done);
      last = percent;
    }
    if (current === i) return;
    current = i;
    links.forEach((a,n) => n === i ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    const title = links[i].textContent.trim();
    const position = (i+1)+' / '+links.length;
    label.textContent = short?.matches ? title : (zh ? '阅读进度' : 'Reading progress');
    count.textContent = (short?.matches ? (zh ? '目录 ' : 'Menu ') : '') + position;
    bar.setAttribute('aria-label', (short?.matches ? (zh ? '章节目录' : 'Chapters') :
      (zh ? '返回页首' : 'Back to top')) + ' · ' + title + ' · ' + position);
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  function layout() {setOpen(false);current=-1;update();}
  bar.addEventListener('click', () => {
    if (!short?.matches) {
      document.querySelector('h1')?.setAttribute('tabindex','-1');
      document.querySelector('h1')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    const open = !menu.classList.contains('show-links');
    setOpen(open);
    if (open) {
      const top = menu.getBoundingClientRect().top;
      if (top > innerHeight * .32) menu.scrollIntoView({block:'start',behavior:'instant'});
      const a = links[current];
      list.scrollTop = a.offsetTop - (list.clientHeight-a.offsetHeight)/2;
    }
  });
  list.addEventListener('click', e => {
    if (e.target.closest('a') && short?.matches) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('show-links')) {
      setOpen(false);
      bar.focus({preventScroll:true});
    }
  });
  function dismiss(e) {
    if (menu.classList.contains('show-links') && !menu.contains(e.target)) setOpen(false);
  }
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('focusin',dismiss);
  if (short?.addEventListener) short.addEventListener('change', layout);
  else short?.addListener(layout);
  ['scroll','resize','hashchange','load','pageshow'].forEach(type => window.addEventListener(type, schedule, {passive:true}));
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(article);
  layout();
})();

// Full-resolution viewer. Keep each normal href as the fallback, including the PDF.
(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const say = (cn,en) => zh ? cn : en;
  const gallery = [];
  const modal = document.createElement('dialog');
  document.querySelectorAll('.case-sections a[href] > img').forEach(img => {
    const a = img.parentElement;
    if (!/\.svg$/i.test(new URL(img.src).pathname)) {
      const cap = () => {
        const w = img.naturalWidth || Number(img.getAttribute('width'));
        if (w) img.style.setProperty('--image-limit', w+'px');
      };
      cap();
      img.addEventListener('load',cap,{once:true});
    }
    if (modal.showModal && /\.(?:svg|webp|png|jpe?g|avif)$/i.test(new URL(a.href).pathname)) {
      a.classList.add('zoom-photo');
      a.setAttribute('aria-haspopup','dialog');
      gallery.push({img,a});
    }
  });
  if (!gallery.length) return;
  modal.className = 'garden-view';
  modal.setAttribute('aria-label',say('查看项目图片','Project images'));
  const control = (id,icon,name) => '<button type="button" class="gv-'+id+'" aria-label="'+name+
    '" title="'+name+'">'+icon+'</button>';
  modal.innerHTML =
    '<div class="gv-tools"><span class="gv-index" role="status"></span>' +
    '<a target="_blank" rel="noopener noreferrer">'+say('打开原图','Original')+' ↗</a>' +
    control('exit','×',say('关闭','Close'))+'</div>' +
    '<div class="gv-stage"><img alt="" draggable="false"></div>' +
    '<div class="gv-label"></div><div class="gv-controls">'+
    control('prev','‹',say('上一张','Previous')) + control('out','−',say('缩小','Zoom out')) +
    control('fit','100%',say('适应屏幕','Fit to screen')) +
    control('in','+',say('放大','Zoom in')) + control('next','›',say('下一张','Next')) + '</div>';
  document.body.append(modal);
  const get = selector => modal.querySelector(selector);
  const stage = get('.gv-stage'), photo = get('img'), fit = get('.gv-fit');
  const pointers = new Map();
  const limit = (v,min,max) => Math.max(min, Math.min(max,v));
  let index=0, owner, scale=1, x=0, y=0, baseW=0, baseH=0, gesture, tap;
  function paint() {
    const maxX=Math.max(0,(baseW*scale-stage.clientWidth)/2);
    const maxY=Math.max(0,(baseH*scale-stage.clientHeight)/2);
    x=limit(x,-maxX,maxX);
    y=limit(y,-maxY,maxY);
    // Resize the actual image to keep vector labels sharp at any zoom.
    photo.style.width=(baseW*scale)+'px';
    photo.style.height=(baseH*scale)+'px';
    photo.style.transform='translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px))';
    stage.classList.toggle('enlarged',scale>1);
    fit.textContent = Math.round(scale*100)+'%';
    get('.gv-out').disabled = scale<=1;
    get('.gv-in').disabled = scale>=8;
  }
  function measure() {
    if (!modal.open || photo.hidden || !photo.naturalWidth || !stage.clientWidth || !stage.clientHeight) return;
    const ratio=Math.min(stage.clientWidth/photo.naturalWidth,stage.clientHeight/photo.naturalHeight,
      /\.svg$/i.test(new URL(photo.src).pathname) ? Infinity : 1);
    baseW=photo.naturalWidth*ratio;
    baseH=photo.naturalHeight*ratio;
    paint();
  }
  function zoom(next,px=0,py=0) {
    next=limit(next,1,8);
    x=px-(px-x)*next/scale;
    y=py-(py-y)*next/scale;
    scale=next;
    paint();
  }
  function show(n) {
    pointers.clear(); gesture=null; tap=null;
    index=(n+gallery.length)%gallery.length;
    const {a,img}=gallery[index];
    scale=1; x=y=0;
    photo.hidden=true;
    // Keep the already decoded preview visible during a large transfer on mobile.
    stage.style.backgroundImage = img.complete && img.naturalWidth ? 'url("'+img.src+'")' : '';
    stage.setAttribute('aria-busy','true');
    get('.gv-out').disabled = get('.gv-in').disabled = true;
    photo.alt=img.alt;
    photo.src=a.href;
    get('a').href=a.href;
    get('.gv-index').textContent=(index+1)+' / '+gallery.length;
    get('.gv-label').textContent=img.alt || a.closest('figure')?.querySelector('figcaption')?.textContent.trim() || '';
    get('.gv-prev').hidden=get('.gv-next').hidden=gallery.length===1;
    fit.textContent='100%';
    if (photo.complete && photo.naturalWidth) ready();
  }
  function ready() {
    if (!modal.open) return;
    stage.removeAttribute('aria-busy');
    stage.style.backgroundImage='';
    photo.hidden=false;
    measure();
  }
  photo.onload = ready;
  photo.onerror = () => {
    if (!modal.open) return;
    const fallback=gallery[index].img.src;
    if (photo.src!==fallback) photo.src=fallback;
    else {
      stage.removeAttribute('aria-busy');
      get('.gv-label').textContent=say('图片未能加载，请打开原图。','Image unavailable. Open the original.');
    }
  };
  gallery.forEach(({a},n) => a.addEventListener('click', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button>0) return;
    try {modal.showModal();} catch {return;}
    e.preventDefault();
    owner=a;
    document.documentElement.classList.add('viewing-photo');
    show(n);
    get('.gv-exit').focus({preventScroll:true});
  }));
  get('.gv-exit').onclick=()=>modal.close();
  get('.gv-next').onclick=()=>show(index+1);
  get('.gv-prev').onclick=()=>show(index-1);
  get('.gv-out').onclick=()=>zoom(scale/1.6);
  get('.gv-in').onclick=()=>zoom(scale*1.6);
  fit.onclick=()=>zoom(1);
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('viewing-photo');
    photo.removeAttribute('src');
    stage.removeAttribute('aria-busy');
    stage.style.backgroundImage='';
    pointers.clear();
    owner?.focus({preventScroll:true});
  });
  modal.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key==='Escape') modal.close();
    else if (e.key==='ArrowLeft') show(index-1);
    else if (e.key==='ArrowRight') show(index+1);
    else if (['+','='].includes(e.key)) zoom(scale*1.6);
    else if (e.key==='-') zoom(scale/1.6);
    else if (e.key==='0') zoom(1);
    else return;
    e.preventDefault();
  });
  function point(e) {
    const r=stage.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  }
  function pair() {
    const [a,b]=pointers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  stage.addEventListener('pointerdown', e => {
    if (photo.hidden || e.button!==0 || pointers.size>=2) return;
    const p=point(e);
    pointers.set(e.pointerId,p);
    stage.setPointerCapture(e.pointerId);
    if (pointers.size===2) tap=null;
    gesture={p:pointers.size===2?pair():p,x,y,scale,multi:pointers.size===2};
  });
  stage.addEventListener('pointermove', e => {
    if (!gesture || !pointers.has(e.pointerId)) return;
    const p=point(e);
    pointers.set(e.pointerId,p);
    const g=gesture;
    if (pointers.size===2) {
      const now=pair();
      scale=limit(g.scale*now.d/g.p.d,1,8);
      x=now.x-(g.p.x-g.x)*scale/g.scale;
      y=now.y-(g.p.y-g.y)*scale/g.scale;
    } else if (scale>1) {
      x=g.x+p.x-g.p.x;
      y=g.y+p.y-g.p.y;
    } else return;
    paint();
  });
  function finish(e) {
    if (!pointers.delete(e.pointerId) || !gesture) return;
    const g=gesture,p=point(e);
    gesture=pointers.size?{p:pointers.values().next().value,x,y,scale,multi:true}:null;
    if (g.multi || e.type!=='pointerup') return;
    const dx=p.x-g.p.x,dy=p.y-g.p.y;
    if (scale===1 && Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5 && gallery.length>1) {
      show(index+(dx<0?1:-1));
    } else if (Math.hypot(dx,dy)<8) {
      if (e.pointerType==='mouse' || (tap && Date.now()-tap.time<330 && Math.hypot(p.x-tap.x,p.y-tap.y)<36)) {
        zoom(scale>1?1:2.5,p.x,p.y);
        tap=null;
      } else tap={...p,time:Date.now()};
    }
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>stage.addEventListener(t,finish));
  if (window.ResizeObserver) new ResizeObserver(measure).observe(stage);
  window.addEventListener('resize',measure);
})();

// Keep the directory's own return links equivalent to the browser Back button.
(() => {
  const query=new URLSearchParams(location.search);
  if(query.get('back')===location.pathname.split('/').at(-2)){
    document.querySelectorAll('[data-directory],.language-switch').forEach(a=>a.search=query.toString());
  }
  document.querySelectorAll('.case-sections figure > a.zoom-photo').forEach(link=>{
    const img=link.querySelector('img');
    const figure=link.closest('figure');
    const caption=figure.querySelector('figcaption');
    if(!caption&&img?.alt&&!link.querySelector('.phone-plot')){
      const label=document.createElement('figcaption');
      label.textContent=img.alt;
      figure.append(label);
    }
  });
})();
