// Read each picture once and reuse it for the sky extension and the interactive book spines.
for (const [name,key] of Object.entries({books:'projects',piano:'about',work:'skills',plane:'contact',arch:'washington',campus:'experience',lujiazui:'lujiazui'})) {
 const el=document.getElementById('art-'+key);
 el.dataset.paint=name;
}
const journeyStops=['experience','washington','lujiazui'];
const itinerary=['home','gemma','poster','nyc','projects','about',...journeyStops,'skills','contact'];
const artboards=all('.vista'),archive=$('archive-book');
const edition=JSON.parse($('projects-json').textContent),works=edition.projects;
const widePhone=matchMedia('(max-aspect-ratio:1/1)');
const arrow=(n,dir)=>`<button class="turn" data-dir="${dir}" aria-label="${n}"><svg viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true" style="transform:scaleX(${dir})"><path d="M1 8h23m-7-7 7 7-7 7"/></svg></button>`;
const pad=n=>String(n).padStart(2,'0');
const chapters=key=>$('page-'+key);
const painting=key=>$('art-'+key).querySelector('.objects');
const button=(attrs,copy)=>`<button class="story" ${attrs}>${copy}</button>`;
const act=(key,copy)=>button('data-act="'+key+'"',copy);
const record=(id,copy,more='')=>button('data-atlas="'+id+'" '+more,copy);
const arrows=(label)=>`<div class="smallnav">${arrow(t('Previous','上一个'),-1)}<span>${label}</span>${arrow(t('Next','下一个'),1)}</div>`;
// Every painting and its hit targets share the same crop, including on small screens.
const artData={
  projects:[.5,.8,1.61,.5],about:[.43,.77,1.82,.954],
  experience:[.43,.62,1.80,.956],washington:[.45,.72,1.69,.946],
  lujiazui:[.44,.28,1.73,.986],skills:[.57,.64,1.91,.046],contact:[.48,.79,1.82,.91]
};
let book=history.state?.volume||0,tool=0,step=0,line='',historyTimer;
const chapterCity=()=>t(['Shanghai, dusk','Shanghai, midnight','Shanghai, dawn','New York, 4 a.m.','Shanghai, blue hour','Shanghai, evening','Qiantan, Shanghai','Washington Square','Lujiazui, Shanghai','New York, midnight','Shanghai, sunrise'],['上海 · 黄昏','上海 · 午夜','上海 · 清晨','纽约 · 凌晨','上海 · 入夜','上海 · 琴房','上海 · 前滩','纽约 · 深秋','上海 · 陆家嘴','纽约 · 深夜','上海 · 日出']);
function explain(){
  const prompts=t(['Scroll to explore','Next project','Next project','All '+edition.projectOrder.length+' projects','About me','Experience','Next · New York','Next · Lujiazui','Skills','Get in touch','Back to the cover'],['向下滚动','下一个项目','下一个项目','全部 '+edition.projectOrder.length+' 个项目','关于我','个人经历','下一站 · 纽约','下一站 · 陆家嘴','技能','联系我','回到封面']);
  const current=itinerary[place];
  $('where').textContent=chapterCity()[place];
  const night=['nyc','gemma','projects','about','lujiazui','skills'].includes(current);
  $('sun').style.display=night?'none':'';
  $('moon').style.display=night?'':'none';
  $('next').firstElementChild.textContent=prompts[place];
  $('mainNav').setAttribute('aria-label',t('Navigation','网站导航'));
  setRoute(current);
  for(const item of all('#mainNav [data-go]')){
    const chapter=journeyStops.includes(current)?'experience':current;
    if(chapter===item.dataset.go||(item.id==='works'&&place>0&&place<4))item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  document.documentElement.dataset.page=current;
  clearTimeout(historyTimer);
  historyTimer=setTimeout(()=>{try{history.replaceState(history.state,'','#'+current+(location.hash.includes('?')?'?'+location.hash.split('?')[1]:''))}catch{}},160);
}
function fitScenes(){
  const W=innerWidth,H=innerHeight,k=941/1672;
  artboards.forEach(el=>{
    const key=el.id.slice(4);
    const [cx,cy,sw,left]=artData[key], portrait=widePhone.matches;
    let rw=Math.max(W,H/k),rh=rw*k,rx=(W-rw)*cx,ry=(H-rh)*cy;
    if(portrait){
      const maxH=key==='projects'?.59:key==='contact'?.69:key==='lujiazui'?.52:.61;
      const height=Math.min(H*maxH,W*sw*k);
      rw=Math.max(W,height/k);rh=rw*k;
      rx=(W-rw)*left;ry=H-rh;
      if(key==='projects')ry-=Math.max(52,H*.099);
      if(key==='about')ry-=Math.max(36,H*.057);
      if(key==='contact')rx=Math.max(W-rw,rx-W*.082);
    }else if(journeyStops.includes(key)){
      // Leave sky over the campus wing and room for the tower's spire.
      const tower=key==='lujiazui', campus=key==='experience';
      const maxWidth=H*(tower?1.79:campus?1.84:2.06);
      rw=Math.min(maxWidth,(tower?1.22:1.17)*W,rw);
      rh=rw*k;rx=rw<W?W-rw:(W-rw)*cx;
      ry=rh<=H?H-rh:(H-rh)*cy;
      if(tower){
        // Keep the top of the spire clear of the site navigation.
        const clear=Math.max(57,Math.min(118,H*.03+60));
        ry=Math.max(ry,Math.min(32,clear-rh*.082));
      }
      el.style.setProperty('--horizon-y',ry+'px');
      el.style.setProperty('--sky-h',rh+'px');
      el.style.setProperty('--sky-w',Math.max(rw*1.35,rx*4)+'px');
    }else if(W/H<1.5 && (key==='about'||key==='skills')){
      rw=1.12*W;rh=rw*k;rx=key==='about'?W-rw:0;ry=H-rh;
    }else if(W/H>2.15&&key!=='contact'){
      rw=H*2.15;rh=rw*k;rx=key==='about'?W-rw:key==='skills'?0:(W-rw)/2;ry=(H-rh)*cy;
    }
    const paint=el.querySelector('.canvas');
    Object.assign(paint.style,{width:rw+'px',height:rh+'px',left:rx+'px',top:ry+'px'});
    paint.classList.toggle('partial',ry>1);
    paint.classList.toggle('inset',rx>1||rx+rw<W-1);
    el.classList.toggle('extended',rx>1 && journeyStops.includes(key));
    el.querySelectorAll('.object').forEach(button=>{
      const x=rx+parseFloat(button.style.left)*rw/100;
      const y=ry+parseFloat(button.style.top)*rh/100;
      button.hidden=x>=W||y>=H||x+parseFloat(button.style.width)*rw/100<=0||y+parseFloat(button.style.height)*rh/100<=0;
    });
  });
}

function primePage(el){
 const img=el?.querySelector('img[data-src]');
 if(!img)return;
 const src=img.dataset.src;
 img.src=src;delete img.dataset.src;
 el.style.setProperty('--img-'+el.dataset.paint,'url("'+src+'")');
}
function compose(){
  recalc=false;
  pos=clamp(scrollY/pageH,0,itinerary.length-1);
  const now=Math.round(pos),p=reduce.matches?now:pos;
  for(let i=0;i<itinerary.length;i++){
    const layer=i<4?pictures[i]:artboards[i-4],dist=i-p;
    const visible=i===0?1:smooth(i-.85,i-.15,p);
    layer.style.opacity=visible;
    layer.style.visibility=visible>0&&dist>-1?'visible':'hidden';
    if(i>=4&&Math.abs(dist)<=1.3)primePage(layer);
    if(i>=4){layer.inert=i!==now||Math.abs(dist)>.42}
    const opacity=1-smooth(.10,.51,Math.abs(dist));
    leaves[i].style.opacity=opacity;
    leaves[i].style.transform='translate(-50%,calc(-50% + '+clamp(dist,-.55,.55)*15+'vh))';
    leaves[i].inert=i!==now||opacity<.18;
    leaves[i].style.visibility=opacity>.01?'visible':'hidden';
  }
  if(place!==now){if(place===5)stopReplay();place=now;explain();menu(false)}
  const f=clamp((p-.07)/.84),lift=Math.sin(f*Math.PI),angle=55*Math.cos(f*Math.PI)-15;
  const x=phone.matches?.78:.833;
  $('flight').style.opacity=Math.min(smooth(.02,.19,f),1-smooth(.75,.99,f));
  $('flight').style.transform='translate('+(100*(x-(x-.23)*f))+'vw,'+(83+5*f-50*lift)+'dvh) translate(-50%,-50%) rotate('+angle+'deg) scale('+(.42+.54*lift)+')';
}
function gotoScene(n,snap=false){
  menu(false);
  const index=clamp(n,0,itinerary.length-1),far=Math.abs(index-pos)>1.15;
  if(far && !snap && !reduce.matches && $('world').animate)$('world').animate([{opacity:.52},{opacity:1}],{duration:450,easing:'ease-out'});
  window.scrollTo({top:steps[index].offsetTop,behavior:reduce.matches||far||snap?'instant':'smooth'});
  if(reduce.matches||far||snap)compose()
}
function menu(open){
 $('contents').setAttribute('aria-expanded',String(open));
 $('bar').classList.toggle('expanded',open);
}
window.openChapter=key=>{
  const n=itinerary.indexOf(key);if(n<0)return;
  if(modal.open)modal.close();
  if(archive.open)archive.close();
  gotoScene(n)
};
function chapterAir(s){
  if(['projects',...journeyStops,'contact'].includes(itinerary[place])){
    for(const [u,v,a,r,b] of stars.slice(0,49)){
      if(v>.3||u>.7||u<.1)continue;
      sparkle(u*w,v*h,r*(b?1.22:.78),(.5+.5*Math.cos(a+s*r))*.59,b);
    }
  }else{
    for(const [u,v,a,r] of stars.slice(0,21)){
      sparkle(w*((place===5?.735:.235)+(.5-u)*.3)+Math.sin(s*.36+a)*12,h*(.49+v*.58-.09*((s*r*.067+a)%1)),r,.33*(.5+.5*Math.sin(s*r+a)),false)
    }
  }
}
function area(x,y,width,height){
 return 'left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+width/16.72+'%;height:'+height/9.41+'%'
}
function obj(x,y,w,h,attrs,label){
 return `<button class="object" style="${area(x,y,w,h)}" ${attrs} aria-label="${label}"></button>`
}
const orderedVolumes=edition.projectOrder.map(id=>works.find(p=>p.id===id));
const spines=[354,435,507,594,664,733,798,881,950,1025,1097,1168,1241,1318];
const tops=[530,558,529,551,539,551,527,550,543,556,542,552,539];
const bookTitle=i=>orderedVolumes[i].v[+zh].title;
function library(){
 painting('projects').innerHTML=orderedVolumes.map((b,i)=>{
    const x=spines[i],y=tops[i],width=spines[i+1]-x,h=868-y;
    return `<button class="spine" aria-label="${pad(i+1)} · ${b.v[+zh].title}" data-book="${i}" style="${area(x,y,width,h)};--sw:${167200/width}%;--sh:${94100/h}%;--sx:${x/(1672-width)*100}%;--sy:${y/(941-h)*100}%"></button>`
 }).join('');
 selectBook(book)
}
function selectBook(i){
 book=(i+orderedVolumes.length)%orderedVolumes.length;const data=orderedVolumes[book];
 if(history.state?.volume!==book)history.replaceState({...history.state,volume:book},'');
 all('[data-book]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===book)));
 const section=chapters('projects');
 section.innerHTML=arrows(t('Volume ','第 ')+pad(book+1)+t(' of '+orderedVolumes.length,' 卷　/　共 '+orderedVolumes.length+' 卷'))+`<div class="words" aria-live="polite"><h2>${bookTitle(book)}</h2><p>${data.intro[+zh]}</p></div><div class="more">${record(data.id,t('Read project','阅读项目'))}${record('work',t('Browse all '+orderedVolumes.length,'全部项目'))}</div>`;
}
function portrait(){
 const {about}=edition.pages[+zh];
 chapters('about').innerHTML=`<h2>${about.greeting}</h2><p>${about.bio}</p><div class="credentials">GPA 3.95 / 4.00　·　ISTJ</div><p>${about.outlook}</p>
 <div class="more">${record('profile',t('My keepsakes','我的收藏册'))}${button('data-open="resume"',t('Résumé','简历'))}</div>
 <div class="aside" role="status" id="pianoHint">${t('Play a few keys, then tap the headphones.','试着弹几个音，再戴上耳机。')}</div>`;
 const link=t('../../art-kit/website/index.html','../../art-kit/website/zh/index.html');
 painting('about').innerHTML=`<a class="object" style="${area(1433,292,161,192)}" data-garden href="${link}" target="_blank" rel="noopener" aria-label="${t('Sunflower · open my Plants vs. Zombies portfolio','向日葵 · 去我的植物大战僵尸主题网站')}"></a>`+
 obj(780,430,118,165,'data-act="listen"',t('Headphones · replay my notes','耳机 · 回放刚才的旋律'))+
 obj(1010,745,202,110,'data-act="mystery"',t('Open the red novel','打开红色推理小说'))+
 obj(1053,443,350,151,'data-act="score"',t('Play the score','播放钢琴曲'))+
 `<div id="keyboard" style="${area(814,635,775,56)}" aria-label="${t('Piano','钢琴')}" role="group">${Array.from({length:15},(_,n)=>`<button data-note="${n}" aria-label="${['C','D','E','F','G','A','B'][n%7]+(4+Math.floor(n/7))}"></button>`).join('')}</div>`
}
function journey(){
 const dates=t(['2023 – 2025','2025 – 2026','Autumn 2026'],['2023 — 2025','2025 — 2026','2026 年秋']);
 const sites=t(['NYU Shanghai','New York University','CCB Futures'],['上海纽约大学','纽约大学','建信期货']);
 const titles=t(['The first two years','A year in New York','Back in Shanghai'],['在上海的前两年','在纽约的一年','回到上海']);
 const lines=edition.pages[+zh].journey;
 const feature=[`<a class="story" href="${nyuEssay}" target="_blank" rel="noopener">${t('Read the essay','读校刊文章')}</a>`,record(works[3].id,'ResearchHub'),record(works[2].id,t('Research posters','研报海报'))];
 const locations=t(['Qiantan campus','Washington Square','Lujiazui'],['前滩校园','华盛顿广场','陆家嘴']);
 const rail=$('journeyRoute');
 rail.setAttribute('aria-label',t('Three stops','三段经历'));
 const focusKey=rail.contains(document.activeElement)?document.activeElement.dataset.go:null;
 rail.innerHTML=journeyStops.map((key,j)=>`<button data-go="${key}" aria-label="${locations[j]}" title="${locations[j]}"><i></i></button>`).join('');
 if(focusKey) rail.querySelector('[data-go="'+focusKey+'"]')?.focus({preventScroll:true});
 journeyStops.forEach((key,j)=>{
   const experienceLink=record('experience',j===2?t('Internship','实习经历'):t('Coursework','课程记录'),'data-area="'+(j===2?0:1)+'" data-year="'+[1,3,0][j]+'"');
   chapters(key).innerHTML=`<div class="dateline"><span>${dates[j]}</span><i aria-hidden="true"></i><span>${sites[j]}</span></div>
      <h2>${titles[j]}</h2><p>${lines[j]}</p>
      <div class="more">${experienceLink}${feature[j]}</div>`;
 });
 painting('experience').innerHTML=obj(915,393,561,390,'data-atlas="experience" data-area="1"',t('Skybridge · see my courses','连廊 · 查看课程'))+
   obj(327,754,184,83,'data-go="washington"',t('Bicycles · on to New York','自行车 · 去纽约'))+
   obj(226,724,96,147,'data-atlas="experience" data-area="2"',t('Students · competitions and writing','学生 · 竞赛与写作'));
 painting('washington').innerHTML=obj(1021,305,464,519,'data-atlas="experience" data-area="1"',t('Arch · see my courses','拱门 · 查看课程'))+
   obj(586,743,134,115,'data-go="lujiazui"',t('Bicycle · on to Lujiazui','自行车 · 去陆家嘴'))+
   obj(278,772,260,89,'data-atlas="experience" data-area="2"',t('Bench · competitions and writing','长椅 · 竞赛与写作'));
 painting('lujiazui').innerHTML=obj(1172,183,112,482,'data-atlas="experience" data-area="0"',t('Oriental Pearl Tower · internship','东方明珠 · 实习经历'))+
   obj(1130,680,94,177,'data-atlas="'+works[2].id+'"',t('Commuter · research posters','下班路上 · 研报海报'))+
   obj(1350,330,250,337,'data-atlas="'+works[4].id+'"',t('Office windows · commodity alerts','写字楼 · 商品波动预警'));
}
function setRoute(current){
 const rail=$('journeyRoute'), active=journeyStops.includes(current);
 rail.hidden=!active;
 for(const b of rail.children){
   if(b.dataset.go===current)b.setAttribute('aria-current','step');
   else b.removeAttribute('aria-current');
 }
}

function skillEntry(){
 const item=document.createElement('div');item.innerHTML=edition.pages[+zh].skills[tool];
 return {name:item.querySelector('h2').textContent,desc:item.querySelector('p').textContent,stack:Array.from(item.querySelectorAll('li'),el=>el.textContent).join('　·　')}
}
function studio(){
 const info=skillEntry();
 chapters('skills').innerHTML=arrows(t('Practice ','实践　')+pad(tool+1)+' / 06')+`<div class="words" aria-live="polite"><h2>${info.name}</h2><p>${info.desc}</p><div class="credentials">${info.stack.split("　·　").slice(0,4).join(" · ")}</div></div>
 <div class="more">${act('practice',t('Try an example','动手试一试'))}${record('skills',t('All six skills','技能总览'),'data-all')}</div>`;
 painting('skills').innerHTML=[[286,485,242,175],[449,655,283,98],[549,528,190,104],[181,669,135,82],[310,344,152,131],[332,692,106,80]].map((rect,i)=>obj(...rect,'data-skill="'+i+'"',edition.pages[+zh].skills[i].match(/<h2>(.*?)<\/h2>/)[1])).join('');
}
function sendOff(){
 const {contact}=edition.pages[+zh];
 chapters('contact').innerHTML=`<h2>${contact.title}</h2><p>${contact.intro}</p>
 <div class="address"><a href="mailto:${address}">${address}</a><button data-act="copy" id="copyAddress" aria-live="polite">${t('Copy','复制')}</button></div>
 <div class="more contact-links"><a class="story call" href="tel:+8613167153386" dir="ltr" aria-label="${t('Call','拨打手机')} +86 131 6715 3386">+86 131 6715 3386</a><span><a class="story" target="_blank" rel="noopener" href="${repo}">GitHub</a><a class="story" target="_blank" rel="noopener" href="https://www.linkedin.com/in/yayun-zhou-04a3362a4">LinkedIn</a></span></div>`;
 painting('contact').innerHTML=`<a class="object" aria-label="${t('Plane · email Yayun','飞机 · 给雅芸写信')}" href="mailto:${address}" style="${area(1167,353,213,84)}"></a>`+obj(1365,808,147,78,'data-go="home"',t('Paper plane · back to Shanghai','纸飞机 · 飞回封面'))
}
function renderChapters(){library();portrait();journey();studio();sendOff()}


  function task(){
    const act=name=>`<button data-step>${name}</button>`;
    const trials=t(['Does the reviewer help?','Do the street names change the result?','A cites B. What does B see?','A car arrives. What survives a restart?','Which days belong to the test set?','Try a longer report headline.'],
                   ['让智能体再审查一次，有用吗？','交换街名，结果会变吗？','A 引用了 B，从 B 往回查呢？','停车场重启后，车还在吗？','哪些天的数据要留作测试？','试试把海报标题写长一点。']);
    let demo;
    switch(tool){
      case 0:demo=`<samp>${t(['At handoff · 14/20 passed','After review · 15/20 passed','51 of 56 failed tasks timed out before review.'],['交接时 · 20 道中通过 14 道','审查后 · 同组通过 15 道','56 道失败任务中，51 道在审查前已超时。'])[step%3]}</samp>${act(t(['After review','Where did time run out?','Start over'],['查看审查结果','时间花在哪？','重新比较'])[step%3])}`;break;
      case 1:{
        const parts=['Broadway','W 42nd St'];if(step%2)parts.reverse();
        demo=`<samp>${parts.join(' × ')}<br>↓　${t('sort','按街名排序')}<br>${parts.slice().sort().join(' × ')}</samp>${act(t('Swap streets','交换街名'))}`;break
      }
      case 2:demo=`<samp>${step%2?t('B ← cited by A','B ← 被 A 引用'):t('A → cites B','A → 引用 B')}</samp>${act(t('Reverse the lookup','反向检索'))}`;break;
      case 3:demo=`<samp>${[t('90 free spaces','空位 90'),t('P01 · Parked / 89 free','P01 已占用 · 余 89 位'),t('Reload CSV → P01 / 89 free','读取 CSV → P01 仍占用 · 余 89 位')][step%3]}</samp>${act(t(['Park a car','Restart','Drive out'],['停入一辆车','重启系统','驶出'])[step%3])}`;break;
      case 4:demo=`<div class="ch-days">${[1,2,3,4,5,6,7].map(k=>`<i class="${k>5-step%3?'test':''}">${k}</i>`).join('')}</div><samp>${t('Train on days 1–','训练用第 1–')+(5-step%3)+t(', test on days ',' 天，测试用第 ')+(6-step%3)+t('–7','–7 天')}</samp>${act(t('Move the split','移动分界线'))}`;break;
      case 5:demo=`<input class="ch-edit" aria-label="${t('Edit the headline','编辑海报标题')}" maxlength="52"><div class="ch-proof"><small>WEEKLY　/　01</small><strong></strong></div>`;
    }
    return `<div class="ch-demo"><div>${trials[tool]}</div>${demo}</div>`;
  }

stories.portrait=stories.about;
const pagesForSkill=[[1,9],[0],[3],[5,7],[4,6,8],[2,10,11,12]];
stories.practice=()=>{
 const entry=skillEntry();
 return heading(entry.name,entry.name,entry.stack,entry.stack)+`<p>${entry.desc}</p>`+task()+
 chapterHeading('Selected work','相关项目')+`<div class="refs">${[...pagesForSkill[tool]].sort((a,b)=>orderedVolumes.indexOf(works[a])-orderedVolumes.indexOf(works[b])).map(i=>record(works[i].id,works[i].v[+zh].title)).join('')}</div>`
};
function attachPractice(){
 const field=$('article').querySelector('.ch-edit');if(!field)return;
 const output=$('article').querySelector('.ch-proof strong');
 field.value=line||t('Copper · Weekly review','铜市一周观察');
 field.oninput=()=>{line=field.value;output.textContent=line||'…';output.style.fontSize=line.length>30?'16px':line.length>16?'21px':'26px'};
 field.oninput();
}
stories.mystery=()=>heading('Two clues, one street','书页里的两个线索','A mystery in New York','纽约 · 推理小说')+
 p('I like Agatha Christie. Here is a small puzzle from a rather different sort of reading, the collision records of New York.','我喜欢读阿加莎。这里有一道小谜题，线索来自另一种读物，纽约的交通事故记录。')+
 `<div class="clues"><p>Broadway × W 42nd St</p><p>W 42nd St × Broadway</p></div><details><summary>${t('How many intersections are there?','这究竟是几个路口？')}</summary>
 <p>${t('Just one. The order of the streets changed. Sorting both street names first keeps a single intersection from appearing twice in the counts.','只有一个。街名的顺序颠倒了。先把两个街名按相同规则排序，再做统计，就能把同一个路口的记录归到一起。')}</p>${record(works[0].id,t('Explore the analysis','阅读纽约事故分析'))}</details>`;
function chapterRubric(key){return ({practice:t('The studio','工作台'),portrait:t('About me','关于我'),mystery:t('A detective novel','推理小说')})[key]||''}
async function copyAddress(){
 let ok=false;
 try{await navigator.clipboard.writeText(address);ok=true}catch{
   const a=document.createElement('textarea');a.value=address;Object.assign(a.style,{position:'fixed',opacity:'0'});document.body.append(a);a.select();
   try{ok=document.execCommand('copy')}catch{}a.remove();
 }
 const b=$('copyAddress');b.textContent=ok?t('Copied','已复制'):t('Select the address to copy','请选中地址复制');
 if(!ok){const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r)}
 setTimeout(()=>{if(b.isConnected)b.textContent=t('Copy','复制')},2450)
}
let piano,phrase=[],delays=[];
function tone(i,record=true){
 const k=document.querySelector('[data-note="'+i+'"]');
 if(!k||place!==5)return;
 const at=performance.now();
 k.classList.add('ring');setTimeout(()=>k.classList.remove('ring'),330);
 if(record){
  stopReplay();
  if(phrase.length&&at-phrase.at(-1).at>5000)phrase=[];
  phrase.push({i,at});if(phrase.length>16)phrase.shift()
 }
 try{
  if(!piano)piano=new (window.AudioContext||window.webkitAudioContext)();
  if(piano.state==='suspended')piano.resume();
  const midi=60+[0,2,4,5,7,9,11][i%7]+Math.floor(i/7)*12;
  const start=piano.currentTime;
  for(const [partial,peak,duration] of [[1,.115,1.8],[2,.036,1.18],[3,.015,.76]]){
   const osc=piano.createOscillator(),env=piano.createGain();osc.frequency.value=440*Math.pow(2,(midi-69)/12)*partial;
   env.gain.setValueAtTime(.00001,start);env.gain.exponentialRampToValueAtTime(peak,start+.009);env.gain.exponentialRampToValueAtTime(.00001,start+duration);
   osc.connect(env);env.connect(piano.destination);osc.start(start);osc.stop(start+duration+.04);
  }
 }catch{$('pianoHint').textContent=t('Sound is unavailable.','这里暂时无法播放声音。')}
}
function stopReplay(){delays.forEach(id=>clearTimeout(id));delays=[];if($('pianoHint'))$('pianoHint').textContent=t('Play a few keys, then tap the headphones.','试着弹几个音，再戴上耳机。')}
function listen(){
 stopReplay();
 const seq=phrase.length?phrase:[{i:0,at:0},{i:4,at:300},{i:7,at:640},{i:6,at:920},{i:4,at:1430}];
 $('pianoHint').textContent=phrase.length?t('Playing your notes…','正在回放刚才的旋律…'):t('A few notes to start…','先听一小段钢琴。');
 tone(seq[0].i,false);
 let time=0;
 seq.slice(1).forEach(({i,at},j)=>{time+=Math.min(at-seq[j].at,1250);delays.push(setTimeout(()=>tone(i,false),time))});
 delays.push(setTimeout(stopReplay,time+820))
}
function changeBy(dir,from){
 let page=from||itinerary[place];
 if(page==='projects')selectBook(book+dir);
 else if(journeyStops.includes(page))gotoScene(place+dir)
 else if(page==='skills'){tool=(tool+dir+6)%6;step=0;studio()}
}
function voyageKeys(e){
 if(e.key==='Escape'&&place>0){gotoScene(0);return true}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  if(['projects',...journeyStops,'skills'].includes(itinerary[place])){
   e.preventDefault();changeBy(e.key==='ArrowLeft'?-1:1);
   if(place===4 && e.target.hasAttribute('data-book'))document.querySelector('[data-book="'+book+'"]').focus({preventScroll:true});
   return true
  }
 }
 if(place===5&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
   const n='asdfghjkl'.indexOf(e.key.toLowerCase());
   if(n>=0){e.preventDefault();if(!e.repeat)tone(n);return true}
 }
 return false
}
$('contents').onclick=()=>menu(!$('bar').classList.contains('expanded'));
$('home').onclick=()=>gotoScene(0);
$('next').onclick=()=>gotoScene((place+1)%itinerary.length);
$('lang').onclick=$('switch').onclick=()=>{changeLanguage();menu(false)};
const commands={
 portrait:()=>show('portrait'),mystery:()=>show('mystery'),listen,score:()=>$('sound').click(),
 practice(){step=0;show('practice')},copy:copyAddress
};
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a');
 if(!e.target.closest('#bar')||el?.hasAttribute('data-open'))menu(false);
 if(!el)return;
 const d=el.dataset;
 if(d.go)window.openChapter(d.go);
 if(d.act)commands[d.act]?.();
 if('dir'in d){
   changeBy(+d.dir);
   if(e.detail===0)chapters(itinerary[place]).querySelector('[data-dir="'+d.dir+'"]')?.focus({preventScroll:true})
 }
 if('skill'in d){tool=+d.skill;step=0;studio()}
 if('step'in d){step++;$('article').querySelector('.ch-demo').outerHTML=task();$('article').querySelector('[data-step]').focus({preventScroll:true})}
 if('book'in d){if(book===+d.book)chapters('projects').querySelector('[data-atlas]').click();else selectBook(+d.book)}
 if('note'in d&&e.detail===0)tone(+d.note)
});
const manual=matchMedia('(hover:hover) and (pointer:fine)');
painting('projects').addEventListener('pointerover',e=>{
 const key=e.target.closest('[data-book]');
 if(key&&manual.matches&&e.pointerType==='mouse'&&book!==+key.dataset.book)selectBook(+key.dataset.book)
});
painting('projects').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible[data-book]'))selectBook(+e.target.dataset.book)});
let finger=null;
const shelf=painting('projects');
shelf.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
shelf.addEventListener('touchend',e=>{
 if(!finger||!e.changedTouches.length)return;
 const end=e.changedTouches[0],dx=end.clientX-finger.clientX,dy=end.clientY-finger.clientY;
 finger=null;
 if(Math.abs(dx)<36||Math.abs(dx)<1.4*Math.abs(dy))return;
 if(e.cancelable)e.preventDefault();
 selectBook(book+(dx<0?1:-1));
},{passive:false});
const pointers=new Map();
document.addEventListener('pointerdown',e=>{
 if(!e.target.matches('[data-note]')||e.button!==0)return;
 e.preventDefault();const keyboard=$('keyboard');keyboard.setPointerCapture(e.pointerId);
 const i=+e.target.dataset.note;pointers.set(e.pointerId,i);tone(i)
});
document.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 const {left,width}=$('keyboard').getBoundingClientRect();
 const i=clamp(Math.floor((e.clientX-left)/width*15),0,14);
 if(i!==pointers.get(e.pointerId)){pointers.set(e.pointerId,i);tone(i)}
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,e=>pointers.delete(e.pointerId));
function fromHash(){
 const key=location.hash.slice(1).split('?')[0];
 if(archive.open&&location.hash.includes('?read='))return;
 if(modal.open)modal.close();
 gotoScene(Math.max(0,itinerary.indexOf(key)),true)
}
window.addEventListener('hashchange',fromHash);
if('scrollRestoration' in history)history.scrollRestoration='manual';
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReplay()});
renderChapters();translate();size();fromHash();animate();

