(()=>{
'use strict';
const store=JSON.parse(document.querySelector('#projects-json').textContent);
const dlg=document.querySelector('#archive-book'), host=dlg.querySelector('#archive-ui');
const tree=host.attachShadow({mode:'open'}), pixel=dlg.classList.contains('pixel');
host.dataset.edition=document.documentElement.dataset.edition;
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href='../../portfolio/reader.css?v=d738c25802';
const find=s=>tree.querySelector(s),many=s=>[...tree.querySelectorAll(s)];
const projects=store.projects, ordered=store.projectOrder.map(id=>projects.find(p=>p.id===id)), choices=['all','ai','software','data','finance','contest'];
let view='work',locale=0,term='',group='all',project='',restore=null,section=0;
const tr=(en,cn)=>locale?cn:en,normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
const labels=()=>tr(['All','AI & ML','Software','Data','Finance','Competitions'],['全部','AI 与机器学习','软件','数据','金融','竞赛']);
const names=()=>tr(['Projects','Experience','Skills','About','Résumé'],['项目','经历','技能','关于我','简历']);
const areas=()=>store.pages[locale].experienceTabs;
const resumePdf=()=>{
 const link=document.createElement('a');
 link.href='../../art-kit/website/assets/'+tr('resume-en.pdf','resume-zh.pdf');
 link.target='_blank';link.rel='noopener';link.click()
};
const keys=['work','experience','skills','profile','resume'];
const openLabel=()=>tr('All '+ordered.length+' projects','全部 '+ordered.length+' 个项目');
const attrs=(a,b)=>a===b?' aria-current="page"':'';
const star=pixel?'<svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor"><path d="M6 0h4v4h2v2h4v4h-4v2h-2v4H6v-4H4v-2H0V6h4V4h2Z"/></svg>':'<svg width="23" height="27" viewBox="0 0 26 33" fill="currentColor"><path d="M13 0Q14 15 26 16Q14 17 13 33Q12 17 0 16Q12 15 13 0Z"/></svg>';
// Shareable reading links. Keep the scene and its selected item when the dialog closes.
const routed=['book','pixel'].includes(document.documentElement.dataset.edition);
let navigating=false, leaving=false, depth=0, returnLang='';
function goBack(count){
 returnLang=zh?'zh':'en';
 history.go(-count)
}
const params=()=>new URLSearchParams(location.hash.includes('?')?location.hash.split('?')[1]:location.search);
const activeKey=()=>project||view;
function writeRoute(push,read,extras={}){
 if(!routed||navigating||leaving)return;
 const q=params(),lang=zh?'zh':'en';
 q.set('lang',lang);
 if(read)q.set('read',read);else q.delete('read');
 const scene=!pixel&&typeof place!=='undefined'&&place>=0?itinerary[place]:location.hash.slice(1).split('?')[0];
 const state={...history.state,...extras,depth:read?depth:0};
 if(!read)delete state.reader;
 const method=push?'pushState':'replaceState';
 try{history[method](state,'','?'+q.toString()+(scene?'#'+scene:''))}
 catch{history[method](state,'','#'+(scene||'home')+'?'+q.toString())}
}
function saveRoute(push=false){
 if(!routed||navigating||leaving||!dlg.open)return;
 if(push)depth++;
 const flow=find('.flow');
 const reader={view,project,section,group,term,restore,scroll:flow?.scrollTop||0,opened:many('details').map(e=>e.open)};
 writeRoute(push,activeKey(),{reader});
}
function keepPosition(){
 const flow=find('.flow');
 if(!routed||!flow)return;
 let timer;
 const store=()=>{
   if(flow.isConnected&&dlg.open&&!navigating&&!leaving){
     const reader=history.state?.reader;
     if(reader&&activeKey()===(reader.project||reader.view)){
       history.replaceState({...history.state,reader:{...reader,scroll:flow.scrollTop,opened:many('details').map(e=>e.open)}},'');
     }
   }
 };
 flow.onscroll=()=>{clearTimeout(timer);timer=setTimeout(store,180)};
 flow.addEventListener('toggle',store,true);
}
function loadReader(){
 if(!routed)return;
 const q=params(),lang=returnLang||q.get('lang'),key=q.get('read');
 const state=history.state||{};
 navigating=true;leaving=false;
 try{
  if(['en','zh'].includes(lang)&&Boolean(zh)!==(lang==='zh'))document.getElementById('lang').click();
  depth=state.depth||0;
  if(!key||(!keys.includes(key)&&!projects.some(p=>p.id===key))){
   if(dlg.open)dlg.close();
   return;
  }
  if(key==='resume'){
   q.delete('read');
   location.replace('../../art-kit/website/assets/resume-'+(zh?'zh':'en')+'.pdf');
   return
  }
  const item=state.reader;
  if(item&&key===(item.project||item.view)){
   ({view,project,section,group,term,restore}=item);
   locale=Number(zh);
   document.documentElement.classList.add('atlas-on');
   if(!dlg.open)dlg.showModal();
   render(item.scroll);
   const flow=find('.flow');
   many('details').forEach((el,i)=>el.open=!!item.opened?.[i]);
   const position=()=>{if(flow.isConnected)flow.scrollTop=item.scroll};
   if(!sheet.sheet)sheet.addEventListener('load',position,{once:true});
   requestAnimationFrame(position)
  }else start(key);
 }finally{
  navigating=false;
  if(returnLang){returnLang='';writeRoute(false,dlg.open?activeKey():'')}
 }
}
function closeRoute(){
 if(!routed||dlg.open)return;
 if(!params().has('read')){depth=0;return}
 if(depth>0){leaving=true;goBack(depth)}
 else writeRoute(false,'')
}
if(routed){
 window.addEventListener('popstate',()=>queueMicrotask(loadReader));
 window.addEventListener('pagehide',()=>{if(dlg.open)saveRoute()});
 window.addEventListener('pageshow',e=>{if(e.persisted)leaving=false});
 document.getElementById('lang').addEventListener('click',()=>{
  if(!navigating&&!dlg.open)writeRoute(false,params().get('read'));
 });
 window.addEventListener('load',loadReader,{once:true});
}

function match(p){
 const words=normalize(term.trim()).split(/\s+/);
 const hay=normalize([p.id,p.search,p.intro.join(' '),...p.v.map(v=>[v.title,v.by,v.alias,...v.stack,...v.tags].join(' '))].join(' '));
 return (group==='all'||p.cat.includes(group))&&words.every(w=>hay.includes(w));
}
function update(){
 const list=ordered.filter(match);
 find('#total').textContent=tr(list.length+' of '+ordered.length,'共 '+list.length+' 项');
 find('#rows').innerHTML=list.map(p=>{
   const v=p.v[locale];
   return '<button class="entry" data-project-key="'+p.id+'"><span class="thumb" aria-hidden="true"><img loading="lazy" alt="" src="'+covers[projects.indexOf(p)]+'"></span><span class="name">'+v.title+'</span><span class="note">'+p.intro[locale]+'</span><small>'+v.tags.join(' · ')+'</small></button>';
 }).join('')||'<div class="empty">'+tr('No projects found.','没有找到相关项目。')+' <button data-reset>'+tr('Clear filters','清除筛选')+'</button></div>';
 many('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.filter)));
 find('#reset').hidden=!term&&group==='all';
}
function toolbar(){
 return '<div class="top"><div class="tabs">'+keys.map((k,i)=>'<button data-mode="'+k+'"'+attrs(k,view)+'>'+names()[i]+(i===0?'<sup>'+ordered.length+'</sup>':'')+'</button>').join('')+'</div><button data-lang aria-label="'+tr('切换到中文','Switch to English')+'">'+tr('中文','EN')+'</button><button class="quit" data-close aria-label="'+tr('Close','关闭')+'"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M4 4L20 20M4 20L20 4"/></svg></button></div>';
}
function index(){
 return '<div class="tools"><div class="titles"><h1>'+tr('Project index','项目目录')+'</h1><label><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" name="keywords" id="query" autocomplete="off" aria-label="'+tr('Search projects','搜索项目')+'" placeholder="'+tr('Project or technology','项目名或技术关键词')+'"></label></div>'+
 '<div class="facets">'+choices.map((k,i)=>'<button data-filter="'+k+'">'+labels()[i]+'</button>').join('')+'</div><div class="status"><span id="total" role="status"></span><button data-reset id="reset">'+tr('Clear filters','清除筛选')+'</button></div></div><div id="rows"></div>';
}
let zone=4;
const openRoom=()=>!pixel&&typeof place!=='undefined'&&place===4;
const inChapter=()=>!!document.getElementById('chapters')?.open;
const direct=()=>!restore;
function returnLabel(){return direct()?tr('Back','返回'):tr('Back to ','返回')+names()[keys.indexOf(view)]}
const covers=["images/game-shop/covers/01-nyc.webp", "images/game-shop/covers/02-gemma.webp", "images/game-shop/covers/03-posters.webp", "images/game-shop/covers/04-researchhub.webp", "images/game-shop/covers/05-alerts.webp", "images/game-shop/covers/06-parking.webp", "images/game-shop/covers/07-encoder.webp", "images/game-shop/covers/08-chat.webp", "images/game-shop/covers/09-tennis.webp", "images/game-shop/covers/10-gooday.webp", "images/game-shop/covers/11-weekly.webp", "images/game-shop/covers/12-flows.webp", "images/game-shop/covers/13-sunflower.webp", "images/game-shop/covers/nyc-day.webp"].map(url=>pixel?url:url.replace("game-shop","study"));
const essayIndex=projects.findIndex(item=>item.id==='hundred-river-review');
if(essayIndex>=0)covers[essayIndex]="../../art-kit/website/assets/illustrations/experience/chagee-cup.webp";
function tile(i){
 return '<div class="plate" aria-hidden="true" style="background:center/'+(i===essayIndex?'contain':'cover')+' no-repeat url('+covers[i]+')"></div>'
}
function adjacent(p){
 const index=ordered.indexOf(p);
 const adjacentLink=(neighbor,label)=>neighbor?'<button class="adjacent" data-project-key="'+neighbor.id+'">'+tile(projects.indexOf(neighbor))+'<span><small>'+label+'</small>'+neighbor.v[locale].title+'</span></button>':'';
 return '<div class="next-case"><button data-return class="end">'+returnLabel()+'</button>'
   +adjacentLink(ordered[index-1],tr('Previous project','上一篇'))
   +adjacentLink(ordered[index+1],tr('Next project','下一篇'))+'</div>';
}

// Each keepsake has a drawn and a pixel-grid version.
const keepsakes=[
 ['M1 9 12 4 23 9 12 14Z M5 11v6q7 5 14 0v-6M22 10v7','M1 8h4V6h4V4h6v2h4v2h4v3h-4v2h-4v2H9v-2H5v-2H1ZM5 13v5h3v2h8v-2h3v-5M22 11v6'],
 ['M4 17v-5a8 8 0 0116 0v5 M4 13h4v7H5l-2-2v-4ZM20 13h-4v7h3l2-2v-4Z','M3 14V9h2V6h3V4h8v2h3v3h2v5M3 13h5v7H3zM16 13h5v7h-5z'],
 ['M3 4h18v16H3ZM8 12v8m4-8v8m4-8v8M7 4v8m5-8v8m5-8v8','M2 5h20v14H2ZM7 5v14M12 5v14M17 5v14M6 6v6h2V6M11 6v6h2V6M16 6v6h2V6'],
 ['M12 20v-8Q2 14 3 4q9-1 9 8 1-9 10-8 0 10-10 8M6 21q6-5 12 0','M12 21V10H9V7H7V5H2v5h2v2h2v2h6M12 11h3V8h2V6h5v5h-2v2h-2v2h-6M6 21h12'],
 ['M9 7h6Q20 3 22 17q-1 6-7-1H9q-6 7-7 1Q4 3 9 7ZM6 12h4m-2-2v4m7-1h.2m2-2h.2','M2 18v-7h2V7h16v4h2v7h-5v-2H7v2ZM6 11h4M8 9v5M14 13h2m1-3h2'],
 ['M16 10a6.5 6.5 0 11-13 0 6.5 6.5 0 1113 0M15 15l6 6','M3 6h3V3h8v3h3v8h-3v3H6v-3H3zM15 15h2v2h2v2h2v2'],
 ['M3 9h18v12H3zM3 9 2 5l18-3 1 4ZM8 5 6 8m9-4-2 3M10 13l5 2-5 3z','M3 4h18v16H3zM3 9h18M8 4v4m8-4v4M10 12h2v2h2v1h-2v2h-2z'],
 ['M3 4v16h18M6 15l5-6 4 3 6-8m-5 1 5-1v5','M3 3v17h18M6 15v-3h3V9h3v3h4V9h3V5h3'],
 ['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['M12 3v4m-2-4h4M4 8h16v12H4zM1 12v4m22-4v4M9 12v2m6-2v2M10 17h4'],
 ['M7 3h10v4H7zM7 5H4v17h16V5h-3M8 14l3 3 5-6'],
 ['M2 6h8l2 3h10v11H2zM2 12h20','M2 6h8v3h12v11H2zM2 12h20'],
 ['M2 11 22 3 15 21 11 14ZM11 14 22 3','M2 10h5V8h5V6h5V4h5v5h-2v5h-2v6h-4v-3h-3v-3H6v-2H2Z'],
 ['M2 20h20M5 20V7l7-4 7 4v13M10 20v-6h4v6M9 9h6','M3 20V8h3V5h3V3h6v2h3v3h3v12h-7v-6h-4v6z']
];
const tour=host.dataset.edition==='season',arcade=pixel&&!tour;
const number=n=>String(n).padStart(2,'0');
function icon(i){
 const path=keepsakes[i];
 return '<svg class="token" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(arcade?2:1.65)+'" stroke-linejoin="'+(arcade?'miter':'round')+'" stroke-linecap="'+(arcade?'square':'round')+'" '+(arcade?'shape-rendering="crispEdges"':'')+'><path d="'+(arcade&&path[1]||path[0])+'"/></svg>';
}
let currentBadge=-1;
function album(){
 const a=store.pages[locale].about;
 function item([title,body],i){
 const record=i===3?'<div class="score">'+tr('160+ hours · 24 waves in Survival: Endless · 45 ft Tree of Wisdom','160+ 小时 · 无尽模式 24 轮 · 智慧树 45 英尺')+'</div><a class="ink-link" href="'+tr('../../art-kit/website/index.html','../../art-kit/website/zh/index.html')+'" target="_blank" rel="noopener">'+tr('Visit my backyard','去后院看看')+' ↗</a>':'';
 return '<details class="keepsake" id="badge-'+i+'" '+(currentBadge===i?'open':'')+'><summary><span class="seal">'+icon(i)+'</span><span>'+title+'</span><small>'+number(i+1)+'</small></summary><div>'+body+record+'</div></details>'
 }
 return '<div class="album"><div class="identity"><div class="caption">'+(arcade?tr('Player profile','角色档案'):tour?tr('Travel journal','旅人手记'):tr('A letter from Shanghai','上海来信'))+'</div><h1>'+a.greeting+'</h1><div class="marks"><b>GPA &nbsp;3.95 / 4.00</b><span>ISTJ</span><button class="album-link" data-jump-section="collection">'+tr('Collection','收藏')+' ↓</button></div>'+a.profile+'<button class="ink-link" data-mode="resume">'+tr('Résumé','简历')+' ↗</button></div><section class="collection" id="collection"><h2>'+(arcade?tr('Achievements','已解锁成就'):tour?tr('Passport stamps','旅行印章'):tr('My keepsakes','我的收藏册'))+' <small>09</small></h2>'+a.records.slice(0,9).map(item).join('')+'<details class="secret" '+(currentBadge>=9?'open':'')+'><summary>'+tr('Secret collection','隐藏收藏')+' · 05</summary>'+a.records.slice(9).map((b,i)=>item(b,i+9)).join('')+'</details></section></div>';
}
function resume(){
 const a=store.pages[locale];
 return '<section class="cv"><p class="caption">'+tr('Résumé · NYU Shanghai','简历 · 上海纽约大学')+'</p><h1>'+tr('Yayun Zhou','周雅芸')+'</h1><a href="mailto:yz10488@nyu.edu">yz10488@nyu.edu</a> · <a href="https://github.com/Yayun-Zhou" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.linkedin.com/in/yayun-zhou-04a3362a4/" target="_blank" rel="noopener">LinkedIn</a>'+a.about.profile.split('<section>')[0].split('</p>')[0]+'</p><b>GPA 3.95 / 4.00</b><h2>'+tr('CCB Futures · Sep – Nov 2026','建信期货 · 2026.09 – 11')+'</h2><p>'+tr('Quantitative Programming Intern · Research and Development','研究发展部 · 量化编程实习生')+'</p><p>'+a.internship+'</p><h2>'+tr('Selected projects','代表项目')+'</h2>'+ordered.slice(0,4).map(p=>'<button class="ink-link" data-project-key="'+p.id+'">'+p.v[locale].title+' ↗</button><p>'+p.intro[locale]+'</p>').join('')+'<button class="ink-link" data-print>'+tr('Print or save as PDF','打印或另存为 PDF')+'</button></section>'
}
function clock(){
 const row=store.hours[zone], labels=tr(['Crashes','Deaths','Deaths per 1,000 crashes'],['事故起数','死亡人数','每千起事故死亡人数']);
 return '<output class="clockread" aria-live="polite"><strong>'+number(zone)+':00</strong>'+[row[0].toLocaleString('en-US'),row[2],(1000*row[2]/row[0]).toFixed(2)].map((n,i)=>'<span><b>'+n+'</b>'+labels[i]+'</span>').join('')+'</output>'
}
function street(){
 const line=(label,v1,v2,change)=>'<div><span>'+label+'</span><b>'+v1+' → '+v2+'</b><strong>'+change+'</strong></div>';
 return '<section class="research street"><div class="caption">NYC &nbsp; / &nbsp; 2013 → 2025</div><div class="trend">'+line(tr('Recorded crashes','记录在案的事故'),'203,742','85,536','−58%')+line(tr('Deaths per 1,000 crashes','每千起事故死亡人数'),'1.46','2.65','+82%')+'</div><h2>'+tr('Two peaks, twelve hours apart.','两个峰值，相差十二小时。')+'</h2><p>'+tr('Crashes peaked at 4 p.m. (160,298). Deaths peaked at 4 a.m. (199).','下午 4 点事故最多，共 160,298 起。凌晨 4 点死亡人数最多，共 199 人。')+'</p><div class="legend"><i></i>'+tr('Crashes','事故起数')+'<i></i>'+tr('Deaths','死亡人数')+'</div><div class="bars">'+store.hours.map(([n,,f],i)=>'<button data-zone="'+i+'" aria-pressed="'+(i===zone)+'" aria-label="'+number(i)+':00 · '+n+tr(' crashes, ',' 起事故，')+f+tr(' deaths',' 人死亡')+'"><i style="height:'+n/1603+'%"></i><i style="height:'+f/2+'%"></i><span>'+((i%4===0||i===23)?number(i):'')+'</span></button>').join('')+'</div><div id="clock">'+clock()+'</div><small>'+tr('Choose an hour. New York local time, 2012–early 2026. Each series is scaled to its own peak. Counts do not account for traffic volume.','点选时段查看累计数据。纽约当地时间，2012 年至 2026 年初。两组柱形各自以峰值为满高，计数未按车流量校正。')+'</small></section>';
}
const demoState=[0,0,0,0];
function typesetter(){
 const sample=tr('Corn · Monthly outlook','玉米 · 月度市场观察');
 return '<details class="typesetter"><summary>'+tr('Try a longer headline','试试自动排版')+'</summary><label>'+tr('Edit a sample headline','编辑示例标题')+'<input maxlength="65" id="headline" value="'+sample+'"></label><div class="proof"><small>'+tr('Monthly research','月度研究')+'</small><strong>'+sample+'</strong><span aria-hidden="true"></span><span aria-hidden="true"></span></div></details>'
}
function skills(data){
 const box=document.createElement('div');
 box.className='skills';
 box.innerHTML=data.skills.join('');
 const rank=new Map(ordered.map((p,index)=>[p.id,index]));
 box.querySelectorAll('article').forEach(article=>{
  const links=[...article.querySelectorAll('[data-project-key]')];
  if(links.length>1&&links.every(link=>link.parentElement===links[0].parentElement)){
   const sorted=[...links].sort((a,b)=>rank.get(a.dataset.projectKey)-rank.get(b.dataset.projectKey));
   const markers=links.map(link=>{const marker=document.createComment('');link.replaceWith(marker);return marker});
   markers.forEach((marker,index)=>marker.replaceWith(sorted[index]));
  }
 });
 box.querySelectorAll('article').forEach((article,i)=>{
  const badge=document.createElement('span');
  badge.className='seal';
  badge.innerHTML=icon([9,7,11,13,10,8][i]);
  article.prepend(badge);
  article.querySelectorAll('[data-project-key]').forEach(btn=>{
   const n=projects.findIndex(p=>p.id===btn.dataset.projectKey);
   if(n<0)return;
   const art=document.createElement('img');
   art.src=covers[n];art.alt='';btn.prepend(art);
  })
 });
 return '<h1>'+data.skillsTitle+'</h1>'+box.outerHTML
}
function experiment(i){
 const step=demoState[i],button=(label,k)=>'<button data-test="'+i+'" data-step="'+k+'" aria-pressed="'+(step===k)+'">'+label+'</button>';
 if(i===1){
 return '<h2>'+tr('Did the reviewer rescue a patch?','审查阶段救回了多少任务？')+'</h2><div class="toggles">'+button(tr('At handoff','交接时'),0)+button(tr('After review','审查后'),1)+'</div><div class="counted" aria-live="polite"><strong>'+(14+step)+' / 20</strong><span>'+Array.from({length:20},(_,j)=>'<i class="'+(j<14+step?'pass':'')+'"></i>').join('')+'</span></div><p>'+tr('On 20 tasks scored at both stages, passes rose from 14 to 15. The local baseline of 45/111 used a different sample.','只看两个阶段都能评分的 20 道题，通过数从 14 道增至 15 道。下方 45/111 的本地基线使用了另一组样本。')+'</p>'
 }
 if(i===2){
 const src=projects[2].v[locale].body.map(s=>s.html).join('').match(/[^"'\s<>]*actual-corn-2026-(?:10|11)\.svg/g)||[];
 const pair=[...new Set(src)];
 return '<h2>'+tr('One template, two monthly reports','同一模板，两期玉米月报')+'</h2><div class="toggles">'+button(tr('Oct 2026','2026 年 10 月'),0)+button(tr('Nov 2026','2026 年 11 月'),1)+'</div>'+(pair[step]?'<a class="poster-proof" target="_blank" rel="noopener" href="'+pair[step]+'"><img src="'+pair[step]+'" alt="'+tr('Corn research poster','玉米月报海报')+'"></a>':'')+'<small>'+tr('Compare the line wraps and spacing as the report changes. Select the poster for the original.','切换月份观察段落换行和版面间距，点图可放大原稿。')+'</small>'
 }
 const papers=tr(['Paper A','Paper B','Paper C'],['文献 A','文献 B','文献 C']);
 return '<h2>'+tr('Reading a citation in both directions','从一篇文献向前、向后查')+'</h2><div class="toggles">'+button(tr('References','它引用了谁'),0)+button(tr('Cited by','谁引用了它'),1)+'</div><div class="papers" aria-live="polite">'+papers.map((n,j)=>(j?' → ':'')+'<b class="'+(j===1?'origin':j===(step?0:2)?'target':'')+'">'+n+'</b>').join('')+'</div><p>'+tr('Example · Arrows run from a paper to its reference. Starting from B, ', '示例 · 箭头从论文指向它引用的文献。以 B 为起点，')+(step?tr('A cites B.','A 引用了 B。'):tr('B cites C.','B 引用了 C。'))+'</p>';
}
function one(p){
 const raw=p.v[locale],i=projects.indexOf(p);
 const tags=[...new Set(raw.stack.length?raw.stack:raw.tags)];
 const multiple=raw.body.length>1;
 const title='<p class="caption">'+raw.by+'</p><h1>'+raw.title+'</h1>'+(i===essayIndex?'':'<p class="synopsis">'+(i===0?tr('Do fewer crashes mean safer streets?','事故少了，纽约的道路更安全了吗？'):raw.summary||p.intro[locale])+'</p>');
 return '<div class="backline"><button data-return>← '+(routed?tr('Back','返回'):returnLabel())+'</button>'+(multiple?'<button class="chapter-toggle" aria-expanded="false" aria-controls="chapter-list" data-contents>'+tr('Chapters','章节')+' ▾</button>':'')+'<button data-mode="work">'+(routed?tr('All projects','全部项目'):openLabel())+'</button></div><article class="case'+' '+p.id+'"><div class="coverline">'+tile(i)+'<div>'+title+'</div></div><ul class="chips">'+tags.map(t=>'<li>'+t+'</li>').join('')+'</ul>'+
 (i===0?street():i<4?'<section class="research"><div id="test">'+experiment(i)+'</div>'+(i===2?typesetter():'')+'</section>':'')+
 (raw.metrics.some(m=>m[1])?'<dl class="facts">'+raw.metrics.filter(m=>m[1]).map(([name,val])=>'<div><dt>'+name+'</dt><dd>'+val+'</dd></div>').join('')+'</dl>':'')+
 (multiple?'<nav class="sections">'+raw.body.map((s,k)=>'<button data-jump-section="'+s.id+'">'+s.heading.replace(/^\d+\s*\/\s*/,'')+'</button>').join('')+'</nav>':'')+
 raw.body.map(s=>s.html).join('')+adjacent(p)+'</article>';
}
let tables;
function watchTables(){
 tables?.disconnect();
 if(!routed)return;
 const boxes=many('.case .copy-table-scroll');
 if(!boxes.length)return;
 function refresh(box){
  const hint=box.previousElementSibling;
  const wide=box.scrollWidth>box.clientWidth+2;
  if(!hint||!hint.classList.contains('table-guide'))return;
  hint.hidden=!wide;
  if(wide)box.tabIndex=0;else box.removeAttribute('tabindex')
 }
 if(window.ResizeObserver)tables=new ResizeObserver(records=>{
   for(const {target} of records)refresh(target)
 });
 boxes.forEach(box=>{
  const hint=document.createElement('small');
  hint.className='table-guide';hint.hidden=true;
  hint.textContent=tr('Scroll sideways for more columns','左右滑动查看更多列')+'  ↔';
  box.before(hint);tables?.observe(box);refresh(box)
 })
}
function render(position=0,focus=true){
 const selected=projects.find(p=>p.id===project), data=store.pages[locale];
 let content;
 if(selected)content=one(selected);
 else if(view==='profile')content=album();
 else if(view==='resume')content=resume();
 else if(view==='work')content=index();
 else if(view==='skills')content=skills(data);
 else content='<h1>'+data.experienceTitle+'</h1><div class="facets exp-tabs">'+areas().map((a,i)=>'<button data-area="'+i+'" aria-pressed="'+(i===section)+'">'+a+'</button>').join('')+'</div><div class="timeline">'+data.experience[section]+'</div>';
 dlg.setAttribute('lang',tr('en','zh-CN'));dlg.setAttribute('aria-label',selected?selected.v[locale].title:names()[keys.indexOf(view)]);
 tree.querySelector(".atlas")?.remove();if(!sheet.isConnected)tree.append(sheet);const frame=document.createElement("div");frame.className="atlas";tree.append(frame);frame.innerHTML=''+toolbar()+'<div class="flow" tabindex="-1"><div class="page">'+content+'<div class="tail">'+star+'</div></div></div>';
 if(find('#query')){find('#query').value=term;update()}
 many('img[data-file]').forEach(img=>{img.src=store.images[img.dataset.file]});
 many('.nyc-live-chart .nyc-plot').forEach(svg=>{
   const scroll=document.createElement('div');
   scroll.className='chart-horizontal';scroll.tabIndex=0;
   scroll.setAttribute('aria-label',tr('Scrollable chart','可横向滚动的图表'));
   const hint=document.createElement('small');hint.className='chart-tip';hint.hidden=true;
   hint.textContent=tr('Swipe across the chart to see the full range.','左右滑动图表可查看全部数据。');
   svg.before(hint,scroll);scroll.append(svg);
 });
 watchTables();
 const scroller=find('.flow');
 if(routed){
   const lang=tr('en','zh');
   const bar=find('.backline');
   if(bar?.querySelector('[data-contents]')){
     const list=document.createElement('nav');
     list.className='jump-list';list.id='chapter-list';list.hidden=true;
     list.setAttribute('aria-label',tr('Chapters','章节目录'));
     many('.sections [data-jump-section]').forEach((b,i)=>{
       const item=document.createElement('button');
       item.dataset.jump=b.dataset.jumpSection;
       item.textContent=String(i+1).padStart(2,'0')+'　'+b.textContent;
       list.append(item)
     });
     bar.append(list)
   }
   const foot=find('.tail');
   foot.innerHTML='<a href="../../art-kit/website/assets/resume-'+lang+'.pdf" download="Yayun-Zhou-'+lang+'.pdf">'+tr('Download résumé','下载简历')+'</a>'+star+'<a href="../../index.html?lang='+lang+'">'+tr('Switch style','换风格')+'</a>';
   many('.case a[href]').forEach(a=>{
     if(a.querySelector('img')){a.target='_blank';a.rel='noopener';a.title=tr('View full size in a new tab','在新标签页查看原图')}
   });
   keepPosition()
 }else find('.chapter-toggle')?.remove();
 if(focus)scroller.focus({preventScroll:true});
 scroller.scrollTop=position;
}
window.afIndex=(...args)=>start(...args);
function start(action,area=0,year=0,badge=-1){
 if(action==='resume'){locale=Number(zh);return resumePdf()}
 currentBadge=Number(badge);
 zone=4;
 const fromRoom=openRoom()&&action==='work';
 if(!pixel&&typeof menu==='function')menu(false);
 locale=Number(zh);term='';group='all';section=0;restore=null;
 view=keys.includes(action)?action:'work';section=Number(area)||0;
 project=projects.some(p=>p.id===action)?action:'';
 const entering=!dlg.open;
 if(entering&&routed&&!navigating)writeRoute(false,'');
 if(entering){document.documentElement.classList.add('atlas-on');dlg.showModal()}
 render();saveRoute(entering);
 const target=year?'experience-year-'+year:currentBadge>=0?'badge-'+currentBadge:'';
 if(target){
  const jump=()=>{
   const ref=tree.getElementById(target);if(!ref)return;
   const detail=year?tree.getElementById('academic-year-'+year):ref;
   if(detail)detail.open=true;
   reveal(target);
  };
  if(sheet.sheet)requestAnimationFrame(jump);else sheet.addEventListener('load',jump,{once:true});
 }
 if(fromRoom && typeof matchMedia==='function' && matchMedia('(pointer:fine)').matches)find('#query')?.focus({preventScroll:true});
}
function read(key){
 zone=4;
 if(!projects.some(p=>p.id===key))return;
 if(!project)saveRoute();
 if(!project)restore={scroll:find('.flow').scrollTop,id:key,expanded:many('details').map(el=>el.open)};
 const fromList=!project;
 project=key;render();saveRoute(fromList)
}
function back(){
 if(direct()){dlg.close();return}
 if(routed&&depth>0){goBack(1);return}
 const old=restore;
 restore=null;project='';render(0,false);
 if(old){
   many('details').forEach((el,i)=>el.open=!!old.expanded[i]);
   find('.flow').scrollTop=old.scroll;
   const btn=find('[data-project-key="'+old.id+'"]');
   if(btn)btn.focus({preventScroll:true});else find('.flow').focus({preventScroll:true});
 }else find('.flow').focus({preventScroll:true});
 saveRoute()
}
function menuState(show){
 const list=find('#chapter-list');
 if(!list)return;
 list.hidden=!show;
 find('[data-contents]').setAttribute('aria-expanded',String(show));
}
tree.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&find('#chapter-list:not([hidden])')){
  e.preventDefault();e.stopPropagation();menuState(false);find('[data-contents]').focus();
 }
});
tree.addEventListener('click',e=>{
 if(!e.target.closest('.backline'))menuState(false)
});
function reveal(id){
 const ref=tree.getElementById(id)||tree.getElementById("section-"+id);
 if(!ref)return;
 for(let el=ref;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
 const main=find('.flow');
 const inset=(find('.backline')?.offsetHeight||0)+22;
 main.scrollTop+=ref.getBoundingClientRect().top-main.getBoundingClientRect().top-inset;
}
function highlight(e){
 const el=e.target.closest('.nyc-mark');if(!el)return;
 const live=el.closest('.nyc-live-chart');if(live)live.querySelector('.nyc-chart-details').textContent=el.getAttribute('aria-label')
}
tree.addEventListener('pointerover',highlight);
tree.addEventListener('focusin',highlight);
tree.addEventListener('keydown',e=>{
 const bar=e.target.closest('[data-zone]');
 if(bar&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?23:(Number(bar.dataset.zone)+(e.key==='ArrowLeft'?23:1))%24;
  const b=find('[data-zone="'+next+'"]');b.focus({preventScroll:true});b.click();return
 }
 if(['Enter',' '].includes(e.key)&&e.target.closest('.nyc-mark')){e.preventDefault();highlight(e)}});
tree.addEventListener('input',e=>{
 if(e.target.id==='headline'){
  const out=find('.proof strong'),txt=e.target.value.trim();
  out.textContent=txt||e.target.defaultValue;
  out.style.fontSize=txt.length>38?'1.05rem':txt.length>17?'1.35rem':'1.68rem';
 }
 if(e.target.id==='query'){term=e.target.value;update();saveRoute()}});
tree.addEventListener('click',e=>{
 highlight(e);
 const el=e.target.closest('button,[data-section]');if(!el)return;
 const d=el.dataset;
 if('zone' in d){
   zone=+d.zone;many('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.zone===zone)));
   find('#clock').innerHTML=clock();return
 }
 if('test' in d){
   demoState[+d.test]=+d.step;
   find('#test').innerHTML=experiment(+d.test);
   find('[data-step="'+d.step+'"]').focus({preventScroll:true});return
 }
 if('print' in d){window.print();return}
 if('contents' in d)menuState(find('#chapter-list').hidden);
 else if(d.jump){menuState(false);reveal(d.jump);find('[data-contents]').focus({preventScroll:true})}
 else if('close' in d)dlg.close();
 else if('lang' in d){
   const flow=find('.flow'),old=many('details').map(b=>b.open),scroll=flow.scrollTop;
   const id=many('.case>section[id],.keepsake,.experience-year-label[id]').filter(s=>s.getBoundingClientRect().top<=flow.getBoundingClientRect().top+85).pop()?.id;
   locale=1-locale;
   if(Boolean(zh)!==Boolean(locale))document.getElementById('lang').click();
   render(0,false);many('details').forEach((b,i)=>b.open=!!old[i]);
   if(id)reveal(id);else find('.flow').scrollTop=scroll;
   find('[data-lang]').focus({preventScroll:true})
 }
 else if(d.mode==='resume')resumePdf();
 else if(d.mode){currentBadge=-1;view=d.mode;project='';term='';group='all';section=0;restore=null;render()}
 else if('area' in d){section=Number(d.area);render()}
 else if(d.filter){group=d.filter;update()}
 else if('reset' in d){term='';group='all';find('#query').value='';update();find('#query').focus()}
 else if(d.projectKey)read(d.projectKey);
 else if('return' in d)back();
 else if(d.jumpSection||d.section){e.preventDefault();reveal(d.jumpSection||d.section)}
 if(!d.projectKey&&!('return' in d)&&!('close' in d)&&d.mode!=='resume')saveRoute()
});
dlg.addEventListener('cancel',ev=>{if(project){ev.preventDefault();back()}});
dlg.addEventListener('close',()=>{
 if(dlg.open)return;
 tables?.disconnect();
 document.documentElement.classList.remove('atlas-on');
 if(routed){closeRoute();return}
 if(Boolean(zh)!==Boolean(locale)){
  document.getElementById('lang').click();
 }
});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-atlas]');if(b){e.preventDefault();e.stopPropagation();
 start(b.dataset.atlas,b.dataset.area,b.dataset.year,b.dataset.badge);
 if(b.dataset.toSection){
   const sec=b.dataset.toSection;
   const detail=sec==='decisions'&&project==='nyc-collisions' ? many('#decisions details').find(el=>/路口|intersection/i.test(el.textContent)) : null;
   if(detail){detail.open=true;detail.id='crossing-note';reveal(detail.id)}else reveal(sec);
 }
}},true);
})();
