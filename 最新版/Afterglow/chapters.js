// Afterglow. The two 3D scenes load only when opened.
(() => {
  'use strict';
  const get=id=>document.getElementById(id), ch=get('chapters'), archive=get('archive-book');
  const $=s=>ch.querySelector(s);
  const store=JSON.parse(get('projects-json').textContent), projects=store.projects;
  let page='home',desk=null,lab=null;
  const mail='yz10488@nyu.edu';
  const project=(n,label='',section='')=>`<button class="ch-link" data-atlas="${projects[n].id}" ${section?'data-to-section="'+section+'"':''}>${label||projects[n].v[+zh].title} →</button>`;
  function skillInfo(){
    return store.pages[+zh].skills.map(s=>{
      const box=document.createElement('div');box.innerHTML=s;
      return {name:box.querySelector('h2').textContent,desc:box.querySelector('p').textContent,
        tags:[...box.querySelectorAll('li')].map(li=>li.textContent).join(' · ')};
    });
  }
  const draft={subject:'',body:''};
  function mountDesk(){
    const restore=desk?.save();
    desk?.dispose();
    desk=window.afDesk($('.af-body'),{mail,tr:t,go:open,restore,draft,copy:store.pages[+zh],
      github:'https://github.com/Yayun-Zhou/',linkedin:'https://www.linkedin.com/in/yayun-zhou-04a3362a4',
      isNY:()=>nyc,changeCity:switchCity,toggleMusic,audioOn:()=>playing
    });
  }
  const sectionKeys=['home','projects','about','experience','skills','contact'];
  const names=()=>t(['Home','Projects','About','Experience','Skills','Contact'],['首页','项目','关于我','经历','技能','联系']);
  const scene=k=>k==='about'?'room':k==='projects'||k==='experience'?'transit':'';
  const alias={tram:'experience',arcade:'projects',work:'projects',room:'about',shop:'projects',resume:'experience'};
  const assets=new Map();
  function ensure(file){
    if(!assets.has(file)){
      const path=document.getElementById(file+'-source').dataset.src;
      assets.set(file,new Promise((resolve,reject)=>{
        const js=document.createElement('script');js.src=path;
        js.onload=resolve;js.onerror=()=>{assets.delete(file);reject(new Error('scene unavailable'))};
        document.head.append(js);
      }));
    }
    return assets.get(file)
  }
  let loading='', serial=0;
  const normal=k=>sectionKeys.includes(k)?k:alias[k]||'home';
  const label=k=>names()[sectionKeys.indexOf(k)];
  let pendingDemo=null;
  window.requestGameDemo=i=>{pendingDemo=i;if(frame?.dataset.ready){tell('demo');pendingDemo=null}};
  let frame=null, quietMode=false, pausedSong=false, synced=zh;
  function nav(){
    const lang=t('中文','EN');
    const tools=scene(page)==='transit'?
     '<button type="button" data-act="mute" aria-pressed="'+quietMode+'" aria-label="'+t('Mute','静音')+'"><svg viewBox="0 0 24 24"><path d="M3 9V15H7L12 19V5L7 9Z"/><path d="'+(quietMode?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg></button>':'';
    return '<button type="button" class="af-home" data-ch="home" aria-label="'+t('Home','首页')+'"><span class="ch-heart"></span>'+pixelText('Afterglow')+'</button>'+
      '<div class="af-links" role="navigation" aria-label="'+t('Portfolio','作品集')+'">'+sectionKeys.map(k=>'<button data-ch="'+k+'" '+(k===page?'aria-current="page"':'')+'>'+label(k)+'</button>').join('')+'</div>'+
      '<div class="af-actions">'+tools+'<button data-act="catalog" aria-label="'+t('Project index','项目目录')+'"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L22 22"/></svg></button>'+
      '<button data-act="language" aria-label="'+t('切换成中文','Switch to English')+'">'+lang+'</button></div>';
  }
  function syncBar(){
    ch.dataset.page=page;
    ch.lang=t('en','zh-CN');synced=zh;
    $('.af-bar').innerHTML=nav();
    if(frame)frame.title=label(page);
  }
  function tell(type){
    frame?.contentWindow?.postMessage({app:'afterglow-host',type,page,zh,demo:pendingDemo,quiet:quietMode,interests:window.yayunInterests},'*')
  }
  function push(k,replace=false){
    if(location.hash==='#'+k||(!location.hash&&k==='home'))return;
    try{history[replace?'replaceState':'pushState']({page:k,pick:history.state?.pick},'','#'+k+(location.hash.includes('?')?'?'+location.hash.split('?')[1]:''))}catch{location.hash=k}
  }
  function refresh(){
    if(!ch.open||loading)return;
    syncBar();
    if(frame){tell('update');return}
    if(page==='contact'){mountDesk();return}
    if(page==='skills'){
      if(lab)lab.refresh();
      else lab=window.afLab($('.af-body'),{t,skillInfo,project});
    }
  }
  function open(k,fromRoute=false){
    k=normal(k);
    if(!fromRoute&&archive.open)archive.close();
    if(dialog.open)closePage();
    if(!fromRoute)push(k);
    const sequence=++serial;loading='';
    const reuse=frame&&scene(k)===scene(page);
    if(desk&&k!=='contact'){desk.dispose();desk=null;if(playing)toggleMusic()}
    if(lab){lab.dispose();lab=null}
    page=k;
    if(k==='home'){
      if(ch.open)ch.close();
      frame=null;pendingDemo=null;ch.replaceChildren();document.documentElement.classList.remove('ch-reading');
      if(pausedSong&&!playing)toggleMusic();pausedSong=false;
      return
    }
    if(!ch.open){
      if(playing){pausedSong=true;toggleMusic()}
      get('bubble').hidden=true;
      ch.className='ch-pixel';ch.setAttribute('aria-label','Afterglow');
      ch.innerHTML='<div class="af-bar"></div><div class="af-body"></div>';
      document.documentElement.classList.add('ch-reading');ch.showModal()
    }
    ch.classList.toggle('af-scene',!!scene(k)||k==='contact');
    const body=$('.af-body');body.scrollTop=ch.scrollTop=0;
    const required=scene(k)&&!window.afterglowScenes?'scenes':k==='contact'&&!window.afDesk?'desk':'';
    if(required){
      loading=required;frame=null;syncBar();
      const status=document.createElement('button');
      status.setAttribute('role','status');status.className='scene-wait';
      status.textContent=t('Loading…','载入中…');body.replaceChildren(status);
      ensure(required).then(()=>{if(sequence===serial)open(k,true)}).catch(()=>{
        if(sequence!==serial)return;
        status.removeAttribute('role');status.textContent=t('Reload scene','重新载入场景');
        status.onclick=()=>open(k,true)
      });
      return
    }
    if(!reuse){
      frame=null;body.replaceChildren();
      if(scene(k)){
        frame=document.createElement('iframe');
        frame.className='af-frame';frame.title=label(page);frame.setAttribute('allowfullscreen','');
        const view=frame;
        view.onload=()=>{if(view===frame){view.dataset.ready='yes';tell('update');if(pendingDemo!==null){tell('demo');pendingDemo=null}if(!archive.open)view.focus({preventScroll:true})}};
        const state=JSON.stringify({page:k,zh,pick:history.state?.pick,quiet:quietMode,interests:window.yayunInterests}).replaceAll('<','\\u003c');
        view.srcdoc=window.afterglowScenes[scene(k)].replace('__INITIAL_STATE__',()=>state);
        body.append(view)
      }
    }
    refresh();
    if(!archive.open&&!frame) $('.af-links [aria-current]').focus({preventScroll:true});
  }
  ch.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.ch){open(d.ch);return}
    if(d.act==='catalog'){window.afIndex('work')}
    if(d.act==='language'){get('lang').click();refresh()}
    if(d.act==='mute'){quietMode=!quietMode;syncBar();tell('update')}
  });
  window.addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||e.data?.app!=='afterglow-scene')return;
    let d=e.data;
    if(d.type==='pick'&&Number.isInteger(d.pick)&&projects[d.pick]){
      history.replaceState({...history.state,pick:d.pick},'');return
    }
    if(d.type==='reader'){window.afIndex(d.key,d.area,d.year,d.badge);return}
    if(d.type==='home')open('home');
    if(d.type==='garden')window.visitGarden(zh);
    if(d.type==='locale'&&zh!==d.zh){get('lang').click();syncBar()}
    if(d.type==='go'&&sectionKeys.includes(d.page))open(d.page)
  });
  ch.addEventListener('cancel',e=>{e.preventDefault();if(!lab?.escape()&&!desk?.escape())open('home')});
  archive.addEventListener('close',()=>{if(ch.open&&synced!==zh)refresh()});
  window.openChapter=open;
  function route(){let k=normal(location.hash.slice(1).split('?')[0]);if(k!==page||(!ch.open&&k!=='home'))open(k,true)}
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);
  if(location.hash==='#skills'&&new URLSearchParams(location.search).get('lang')==='zh'&&!zh)get('lang').click();
  route();
})();

