// Afterglow, five stops. Positions are percentages of the same wide canvas as the art.
window.yearWalk=function(root,ctx){
'use strict'
const {ch,t,sections,label,projects,project,skillInfo,mail,github,linkedin,draft,open,inner,mark,current}=ctx
const q=(s,r=root)=>r.querySelector(s),all=(s,r=root)=>Array.from(r.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const photos=['images/year/spring.png','images/year/summer.png','images/year/autumn.png','images/year/tram.png','images/year/winter.png']
const thumbs=['images/game-shop/covers/02-gemma.webp','images/game-shop/covers/03-posters.webp','images/game-shop/covers/01-nyc.webp']
const times=['07:30','11:00','15:00','17:30','21:00']
const skills=()=>t(['AI agents','Data engineering','Databases','Software','Machine learning','Automation'],['AI 智能体','数据工程','数据库与后端','软件工程','机器学习','研报自动化'])
const extras=()=>t(['Explore in 3D','Browse cartridges','Workbench','Ride the tram','Desktop'],['探索 3D 卧室','进店选卡带','去工作台','坐电车','进入电脑桌'])
const stops=()=>[
 ['2023 — 25',t('Qiantan','前滩'),t('NYU Shanghai','上海纽约大学'),t('Computer science & math','计算机科学 · 数学'),t('I started with Python, then studied algorithms, linear algebra and machine learning. A humanities assignment about the layout of a tea shop became an article for our student publication.','我从 Python 入门，接着学了算法、线性代数和机器学习。人文课上，我写了一篇关于茶饮店空间设计的文章，后来刊登在校刊上。')],
 ['2025 — 26',t('New York','纽约'),t('New York University','纽约大学纽约校区'),t('Databases & big data','数据库 · 大数据'),t('I built ResearchHub for a database course in New York. The next semester, I used Spark and Hive to analyze 2.25 million crash records from the city.','在纽约读大三时，我上了操作系统和数据库课，做了文献管理系统 ResearchHub。第二学期，我用 Spark 和 Hive 分析了纽约市约 225 万条交通事故记录。')],
 ['2026.09 — 11',t('Lujiazui','陆家嘴'),t('CCB Futures','建信期货'),t('Research internship','研究发展部实习'),t('At CCB Futures I worked on weekly reports, turned research summaries into editable SVG posters and developed a new version of a commodity volatility alert model.','在建信期货研究发展部，我参与了期货周报自动化，用 SVG 把研报摘要排成可编辑的海报，还开发了新版商品波动预警模型。')]
]
let active=false,pop,miniLab,raf,arrival,closeTimer,score=[],lastPoint=0
const sheet=new Image(),ev=new AbortController()
const on=(node,name,fn,opt={})=>node.addEventListener(name,fn,{...opt,signal:ev.signal})
const command=(k,txt,cl='')=>`<button type="button" class="${cl}" data-y="${k}">${txt}</button>`
const ext=(url,text)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`
function badge(i){
 const d=[
 'M4 0h3v3h4v4H8v4H5V9H3v1H1V7H0V3h4Z',
 'M5 0h1v2H5zm0 9h1v2H5zM0 5h2v1H0zm9 0h2v1H9zM3 4h1V3h3v1h1v3H7v1H4V7H3zM1 1h2v2H1zm7 0h2v2H8zM1 8h2v2H1zm7 0h2v2H8z',
 'M5 0h1v2h1v2l3-2v3h1L7 9H6v2H5V9H3L0 6h2L1 2l3 2V2h1z',
 'M2 6V4h1V3h1V2h3v1h1v1h1v2zM0 7h11v1H0zm2 2h7v1H2z',
 'M5 0h1v3l2-2h1v1L6 5h5v1H6l3 3v1H8L6 8v3H5V8l-2 2H2V9l3-3H0V5h5L2 2V1h1l2 2z']
 return `<svg aria-hidden="true" viewBox="0 0 11 11" shape-rendering="crispEdges"><path fill="currentColor" d="${d[i]}"/>${i?'':'<path fill="#ffca59" d="M4 4h3v3H4z"/>'}</svg>`
}
function hit(k,txt,x,y,w,h,j,innerHTML=''){
 return `<button type="button" data-y="${k}" class="y-hit ${k.startsWith('unit')?'y-unit':''}" aria-label="${txt}" style="left:${x-w/2}%;top:${y-h/2}%;width:${w}%;height:${h}%;--delay:${j*.38}s" data-side="${x>84?'r':x<16?'l':'c'}">${innerHTML}<i class="y-pointer" aria-hidden="true"></i><span aria-hidden="true">${txt}</span></button>`
}
function targets(i){
 if(i===2)return [3,0,1,5,2,4].map((id,j)=>{
   const size=[17.5,15,18,15.8,18,17][id],height=size*.59*2.4
   return hit('unit'+id,skills()[id],[8.2,22.5,35.9,64.2,78.1,91.6][j],71.2-height/2,13.1,height,j,
   `<b class="y-cast"></b><canvas width="200" height="140" aria-hidden="true" data-id="${id}" style="width:${size/13.1*100}%"></canvas>`)
 }).join('')
 const dog=t('Pet the corgi','摸摸柯基')
 const items=[
 [['piano',t('Play piano','弹钢琴'),13.1,52,13.6,35],['music',t('Headphones','耳机'),22.6,35.5,5,14],['sunflower',t('Secret garden','去后院'),50.5,46.8,6.7,26],['dog',dog,48,81,11.8,14],['games',t('Games','游戏'),79.3,51.3,5,11],['market',t('Investing','投资'),85.7,48.3,6.9,16.5],['books',t('Mysteries','推理小说'),93.5,49.5,7.7,13.3]],
 [['chart',t('NYC · 24 hours','纽约 · 24 小时'),26.7,66,9.6,44],['inside',t('Browse cartridges','进店选卡带'),43.1,61,18,51],['rack',t('All 14 projects','全部 14 个项目'),60,67,13.6,15],['dog',dog,64.7,83,5,12],['bike',t('To the fair','去校园科技展'),83,74,17,26]],
 [],
 stops().map((s,j)=>['stop'+j,s[1],[18.8,51.4,83.2][j],39.5,[28,30.3,26][j],43]).concat([['inside',t('Board the tram','凭票乘车'),67.5,89,5.8,9]]),
 [['linkedin','LinkedIn',19.7,52,12,23],['github','GitHub',29.2,57,5.9,12],['inside',t('Explore desktop','进入电脑桌'),42.5,53,8.1,40],['copy',t('Copy email','复制邮箱'),53.9,35,6.8,13],['letter',t('Write a letter','写一封信'),58.4,66.6,7.5,37],['dog',dog,63.7,81.6,3.6,12]]
 ]
 return items[i].map((a,j)=>hit(...a,j)).join('')
}
function center(i){
 if(i===0)return `<div class="y-bio"><strong>${t('Computer science major · Mathematics minor · NYU Shanghai','上海纽约大学 · 计算机科学主修 · 数学辅修')}</strong><p>${t('I work on software, AI agents and data engineering. I also play piano and read Agatha Christie.','我主要做软件开发、AI 智能体和数据工程。平时喜欢弹钢琴、读阿加莎，也会玩游戏。')}</p></div>`
 if(i===1)return `<div class="y-featured">${[1,2,0].map(n=>`<button data-atlas="${projects[n].id}"><img alt=""><span>${t(['NYC crashes','Gemma agent','Report posters'],['纽约交通事故','代码智能体','研报海报'])[n]}<small>${['Spark · Hive','Gemma · vLLM','Python · SVG'][n]}</small></span></button>`).join('')}</div>`
 if(i===2)return `<div class="y-skilltext"><strong>Python · Java · SQL · Scala · PyTorch</strong><div>${[3,0,1,5,2,4].map(j=>command('unit'+j,skills()[j])).join('')}</div></div>`
 if(i===3)return `<div class="y-track">${stops().map(([yr,city,org,task],j)=>command('stop'+j,`<small>${yr}　${city}</small><strong>${org}</strong><span>${task}</span>`)).join('')}</div>`
 return `<div class="y-social"><div><a class="mail" href="mailto:${mail}">${mail}</a>${command('copy',t('Copy','复制'),'y-copy')}</div><div>${ext(github,'GitHub')}${ext(linkedin,'LinkedIn')}</div></div>`
}
function panel(i){
 const next=sections[i+1]||'home'
 const hint=t(['Try the piano','Explore 24 hours of data','Try a device','Pick a window','Post a letter'],['点琴键，弹一段','点街机，看分时数据','点设备，做个实验','点车窗，选一站','点邮筒，写封信'])[i]
 const title=t(['Yayun Zhou','Game shop','Campus fair','Three stops','Post office'],['周雅芸','街角游戏店','校园科技展','沿途三站','街角邮局'])[i]
 const actions=[command('bio',t('About me','个人简介')),`<button data-atlas="work">${t('All 14 projects','全部 14 个项目')}</button>`,`<button data-atlas="skills">${t('All skills','技能总览')}</button>`,`<button data-atlas="experience">${t('Full timeline','完整经历')}</button>`,command('letter',t('Write to me','写一封信'))]
 return `<footer class="y-info"><div class="y-title"><h2 id="title-${i}">${title}</h2>${command(['piano','chart','unit0','stop0','letter'][i],'<i aria-hidden="true"></i>'+hint,'y-tip')}</div>
 ${center(i)}<div class="y-actions">${actions[i]}${command('inside',extras()[i]+' ↗')}</div>
 <button data-y="next" class="y-next" aria-label="${label(next)}"><b>${i===4?'↑':'↓'}</b><small>${label(next)}</small></button></footer>`
}
function render(){
 const weather=t(['Spring','Summer','Autumn','Late autumn','Winter'],['春日','盛夏','金秋','暮秋','冬夜'])
 const alt=t(['A piano by a sunny window in Shanghai','A shaded game shop with an arcade cabinet','Six devices under the ginkgo trees','Tram windows overlooking three stops','A red mailbox at night in snowy New York'],['上海春日的琴房与窗台','梧桐树下的街机、店门和卡带架','银杏树下，六台设备分放在两张展台上','三扇电车窗望向前滩、纽约和陆家嘴','纽约雪夜，街角邮局前的红邮筒'])
 root.innerHTML=sections.map((s,i)=>`<section class="y-page y-${i}" data-stop="${s}" aria-labelledby="title-${i}">
 <div class="y-frame"><div class="y-pan" tabindex="-1"><div class="y-map">
 <img draggable="false" alt="${alt[i]}" class="y-land" fetchpriority="${s===current()?'high':'auto'}">
 <div class="y-season-fx" aria-hidden="true"></div>${targets(i)}</div></div>
 <div class="y-clock">${badge(i)}<span>${weather[i]}</span><time>${times[i]}</time></div>
 <div class="y-pan-arrows">${command('left','‹') }${command('right','›')}</div>
 </div>${panel(i)}</section>`).join('')+'<div class="y-notice" hidden role="status"></div><dialog class="y-note" aria-labelledby="y-name"></dialog>'
 all('.y-land').forEach((el,i)=>el.src=photos[i])
 all('.y-featured img').forEach((el,i)=>el.src=thumbs[i])
 pop=q('.y-note')
 all('.y-pan-arrows').forEach(a=>{
  a.children[0].setAttribute('aria-label',t('Pan left','向左看'));a.children[1].setAttribute('aria-label',t('Pan right','向右看'))
 })
 pop.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();dismiss()})
 pop.addEventListener('click',e=>{if(e.target===pop)dismiss()})
 if(!reduced.matches)all('.y-season-fx').forEach((el,i)=>{
  el.innerHTML=Array.from({length:[7,0,6,0,32][i]},(_,j)=>`<i style="left:${(j*47.3+8)%100}%;animation-duration:${6+j*3%7+j*.14}s;animation-delay:-${j*2%11}s;--s:${i===4?2+j%3:4+j%4}px"></i>`).join('')
 })
 if(sheet.naturalWidth)paintUnits()
 layout(true)
}

function draw(c,over=false){
 if(!sheet.naturalWidth)return
 const id=+c.dataset.id,frame=(over?[2,2,2,1,1,2]:[0,0,1,2,0,0])[id]
 const g=c.getContext('2d');g.clearRect(0,0,200,140);g.imageSmoothingEnabled=false
 g.drawImage(sheet,id*200,frame*140,200,140,0,0,200,140)
}
function paintUnits(){all('.y-unit canvas').forEach(c=>draw(c))}
function hover(e,over){
 const b=e.target.closest('.y-unit')
 if(!b||e.relatedTarget instanceof Node&&b.contains(e.relatedTarget))return
 draw(q('canvas',b),over)
}
function layout(reset=false){
 all('.y-pan').forEach((el,i)=>{
  el.parentElement.classList.toggle('can-pan',el.scrollWidth>el.clientWidth+2)
  if(reset||+el.dataset.pan!==el.clientWidth){
    el.scrollLeft=Math.max(0,el.scrollWidth*[.34,.425,.49,.50,.57][i]-el.clientWidth*.5)
    el.dataset.pan=el.clientWidth
  }
 })
}
function setVisible(k){all('.y-page').forEach(el=>el.classList.toggle('is-here',el.dataset.stop===k))}
function move(k){
 if(pop?.open)dismiss()
 const next=q('[data-stop="'+k+'"]')
 if(!next)return
 active=false;clearTimeout(arrival);cancelAnimationFrame(raf)
 root.scrollTop=next.offsetTop
 setVisible(k)
 arrival=setTimeout(()=>{active=true},70)
}
function follow(){
 if(!active||!root.clientHeight)return
 cancelAnimationFrame(raf)
 raf=requestAnimationFrame(()=>{
  const el=all('.y-page').filter(s=>s.offsetTop<=root.scrollTop+root.clientHeight*.46).at(-1)
  if(el&&el.dataset.stop!==current()){mark(el.dataset.stop);setVisible(current())}
 })
}
function toast(text){
 const el=q('.y-notice');el.textContent=text;el.hidden=false
 clearTimeout(closeTimer);closeTimer=setTimeout(()=>el.hidden=true,2050)
}
async function copy(){
 const target=pop.open?pop:root,feedback=s=>pop.open?q('output',pop).textContent=s:toast(s)
 try{await navigator.clipboard.writeText(mail)}
 catch{
  const input=document.createElement('textarea')
  input.style.cssText='position:fixed;left:-100vw'
  target.append(input);input.value=mail;input.select()
  const success=document.execCommand?.('copy');input.remove()
  if(!success){
   const range=document.createRange();range.selectNodeContents(q('.mail',target))
   window.getSelection().removeAllRanges();window.getSelection().addRange(range)
   feedback(t('Address selected · copy to clipboard','已选中邮箱，请复制'));return
  }
 }
 feedback(t('Email copied','已复制邮箱'))
}
function release(){if(miniLab){miniLab.dispose();miniLab=null}}
function dismiss(){release();if(pop?.open)pop.close()}
function note(title,main,links='',mode=''){
 release()
 pop.className='y-note '+mode;pop.setAttribute('aria-labelledby','y-name')
 pop.innerHTML=`<div class="y-box"><header><h2 id="y-name">${title}</h2>${command('close','×','y-exit')}</header><div class="y-content">${main}</div>${links?`<div class="y-more">${links}</div>`:''}</div>`
 q('.y-exit').setAttribute('aria-label',t('Close','关闭'))
 if(!pop.open)pop.showModal()
 q('.y-exit').focus({preventScroll:true})
 pop.scrollTop=0
}
function personal(k){
 const interest=window.yayunInterests[zh?'zh':'en']
 const about=t('I study computer science at NYU Shanghai with a minor in mathematics. I spent my third year in New York and interned in the research department at CCB Futures in Shanghai.','我在上海纽约大学读计算机科学，辅修数学。大三在纽约上课，后来回到上海，在建信期货研究发展部实习。')
 const text={
  bio:[t('Yayun Zhou','周雅芸'),[about,interest.pastimes,interest.markets]],
  music:[t('Headphones','耳机'),[interest.music||t('I like listening to music and playing Chopin on the piano. I also listen to true crime podcasts.','平时喜欢听音乐，也喜欢弹肖邦。听播客时，我常选真实罪案类的节目。')]],
  games:[t('Handheld','掌机'),[interest.games||t('I play video games. I even made a second version of this portfolio with a garden theme. Try the sunflower on the windowsill.','我喜欢玩游戏，还给自己的个人网站做了一个后院主题的版本。点窗台上的向日葵就能进去。')]],
  market:[t('Market watch','电脑里的自选股'),[interest.markets]],
  books:[t('Mystery novels','推理小说'),[t('I love Agatha Christie mysteries. I also like listening to true crime podcasts.','推理小说里，我最喜欢读阿加莎·克里斯蒂的作品。平时也会听真实罪案播客。')]]
 }[k]
 const next={bio:command('inside',extras()[0]+' ↗'),music:command('piano',t('Play piano','弹钢琴')),games:command('sunflower',t('Visit the garden','去后院')),market:project(4),books:command('inside',extras()[0]+' ↗')}
 note(text[0],'<div class="y-prose"></div>',next[k])
 for(const line of text[1])if(line){const p=document.createElement('p');p.textContent=line;q('.y-prose').append(p)}
}
function piano(){
 note(t('Piano','钢琴'),`<p>${t('Try keys 1–8. Replay the last 24 notes.','试试键盘上的 1–8，能回放最近 24 个音。')}</p><div class="y-keys">${[...'CDEFGABC'].map((key,i)=>command('key'+i,`<b>${key}</b><small>${i+1}</small>`)).join('')}</div><div class="y-score" aria-live="polite"></div>`,command('listen',t('Replay','回放'))+command('clear',t('Clear','清空')),'is-piano')
 updateScore()
}
function updateScore(){
 q('.y-score').textContent=score.map(s=>'CDEFGABC'[s.i]).join(' ')
 q('[data-y="listen"]',pop).disabled=!score.length
}
function playNote(i){
 if(!startAudio())return
 const now=audio.currentTime
 score.push({i,dt:Math.min(.85,Math.max(.1,now-lastPoint))})
 lastPoint=now
 if(score.length>24)score.shift()
 tone([60,62,64,65,67,69,71,72][i],now,1.1,.35)
 updateScore()
 const key=q('[data-y=key'+i+']',pop)
 key.classList.add('lit');setTimeout(()=>key.classList.remove('lit'),170)
}
function stopCard(i){
 const [yr,city,org,task,txt]=stops()[i]
 const link=(area,name)=>`<button data-atlas="experience" data-area="${area}">${name} ↗</button>`
 const related=[link(1,t('Coursework','课程记录'))+link(2,t('Writing','校刊文章')),project(0,t('NYC crashes','纽约交通事故'))+project(3,'ResearchHub'),project(2,t('Report posters','研报海报'))+project(4,t('Volatility alerts','商品波动预警'))][i]
 note(city+' · '+org,`<div class="y-date">${yr}　${task}</div><p>${txt}</p>`,related+command('ride'+i,t('Ride here','坐电车到这一站')))
}
function letter(){
 note(t('Write a letter','写一封信'),`<form class="y-post"><div class="y-address"><b>${t('To','收件人')}</b> <span class="mail">${mail}</span></div>
 <label>${t('Subject','主题')}<input maxlength="120" name="subject" autocomplete="off"></label>
 <label>${t('Message','正文')}<textarea maxlength="1800" rows="5" name="body"></textarea></label>
 <small>${t('Your email app will open with this draft. Send it there.','草稿会带到你的邮箱应用，确认后再发送。')}</small>
 <div class="y-paper-actions"><a class="y-send" href="mailto:${mail}">${t('Open email app','打开邮箱')} ↗</a>${command('copy',t('Copy address','复制地址'))}</div>
 <output aria-live="polite"></output></form>`,'','is-letter')
 const form=q('.y-post')
 form.elements.subject.value=draft.subject;form.elements.body.value=draft.body
 function compose(){
   draft.subject=form.elements.subject.value;draft.body=form.elements.body.value
   q('.y-send').href='mailto:'+mail+'?subject='+encodeURIComponent(draft.subject)+'&body='+encodeURIComponent(draft.body)
 }
 compose();form.oninput=compose
 form.onsubmit=e=>{e.preventDefault();q('.y-send').click()}
 q('.y-send').onclick=()=>{q('output',form).textContent=t('If no app opens, copy my address above.','如果没有弹出邮箱，可以直接复制地址。');form.classList.add('hand-off')}
}
function experiment(id){
 release()
 pop.className='y-note is-experiment'
 pop.setAttribute('aria-labelledby','lab-name')
 pop.innerHTML='<div class="y-host"></div>'
 pop.showModal()
 miniLab=window.afLab(q('.y-host'),{t,skillInfo,project,onReturn:dismiss,exhibit:id})
}

const hourly=[[75059,0.3929,187],[40094,0.4004,144],[30971,0.4119,136],[27308,0.4195,158],[31004,0.4327,199],[33537,0.3833,147],[51146,0.3498,152],[69948,0.3468,92],[123425,0.2932,108],[118187,0.2644,105],[110429,0.2594,125],[115217,0.275,109],[122625,0.2844,120],[128478,0.2955,129],[148391,0.3042,129],[140145,0.3369,129],[160298,0.3124,132],[157207,0.3304,181],[138553,0.3519,198],[114516,0.3736,176],[96019,0.3989,176],[82142,0.4224,191],[74770,0.4238,180],[63076,0.435,189]]
function clockDemo(){
 note(t('New York · 24 hours','纽约 · 24 小时'),`<div class="y-series">${[t('Crashes','事故数'),t('Deaths','死亡人数'),t('Avg. severity','平均严重度')].map((v,i)=>command('metric'+i,v)).join('')}</div>
 <div class="y-chart-title"><b></b><output aria-live="polite"></output></div>
 <div class="y-chart"></div><input class="y-slider" type="range" min="0" max="23" step="1" value="16" aria-label="${t('Hour in New York','纽约当地时间')}">
 <div class="y-ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
 <p class="y-finding"></p><small>${t('NYC crash records, 2012 to early 2026. Grouped by local hour.','纽约市交通事故记录，2012 年至 2026 年初，按当地小时汇总。')}</small>`,project(0,t('Full project','项目详情')),'is-chart')
 const slider=q('.y-slider')
 let metric=0
 function show(i){
  slider.value=i
  q('.y-chart-title b').textContent=String(i).padStart(2,'0')+':00'
  q('.y-chart-title output').textContent=metric===1?hourly[i][metric].toFixed(4):hourly[i][metric].toLocaleString('en-US')
  all('.y-chart button').forEach((b,j)=>b.classList.toggle('lit',i===j))
 }
 function plot(j){
  metric=[0,2,1][j]
  const max=Math.max(...hourly.map(v=>v[metric])),peak=hourly.findIndex(v=>v[metric]===max)
  all('.y-series button').forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
  q('.y-chart').innerHTML=hourly.map((row,i)=>`<button type="button" tabindex="-1" aria-label="${i}:00 · ${row[metric]}" style="--size:${row[metric]*100/max}%"><i></i></button>`).join('')
  all('.y-chart button').forEach((b,i)=>{b.onclick=()=>show(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)}})
  q('.y-finding').textContent=t(['Crashes peak at 4 pm. Fatalities peak twelve hours earlier.','Fatalities peak at 4 am, when crashes are relatively rare.','Severity is highest at 11 pm. It counts each death three times and each injury once, averaged per crash.'],['下午四点事故最多。切换到死亡人数，看看高峰差了几个小时。','凌晨四点的事故相对少，累计死亡人数却最高。','晚十一点平均严重度最高。计算时，每名死者计 3 分，每名伤者计 1 分，再按事故数取平均。'])[j]
  show(peak)
 }
 all('.y-series button').forEach((b,j)=>b.onclick=()=>plot(j));slider.oninput=()=>show(+slider.value);plot(0)
}


function demo(i){
 if(i===0)return clockDemo()
 const back=project(i,t('Full project','项目详情'))
 if(i===1){
  note(t('Gemma · Code review','Gemma · 代码审查'),`<div class="y-series">${command('before',t('Before','审查前'))+command('after',t('After','审查后'))}</div><div class="y-review"></div><p class="y-count" aria-live="polite"></p>
  <small>${t('Re-evaluation of 20 paired patches from past runs. The counts describe this subset only.','用历史运行记录重建交接补丁，前后都能评分的任务共 20 道。这里只比较这组任务。')}</small>`,back)
  function review(k){
   q('.y-review').innerHTML='<i class="pass"></i>'.repeat(14)+'<i class="'+(k?'new':'')+'"></i>'+'<i></i>'.repeat(5)
   q('.y-count').textContent=(k?15:14)+' / 20 '+t('passed','通过')
   all('.y-series button').forEach((b,j)=>b.setAttribute('aria-pressed',k===j))
  }
  all('.y-series button').forEach((b,j)=>b.onclick=()=>review(j));review(0)
 }
 if(i===2){
  note(t('Research poster','研报排版'),`<label>${t('Edit the sample text','修改示例摘要')}<textarea maxlength="220" rows="3">${t('The new weekly report includes the latest inventory figures.','本周更新了库存统计，下期周报会同步调整图表。')}</textarea></label>
   <div class="y-print"><b>${t('Market weekly','市场周报')}</b><p></p><strong>02　${t('Inventory','库存变化')}</strong></div><small>${t('A local layout example with sample text.','本地排版示例，使用虚构摘要。')}</small>`,back)
  const edit=q('textarea',pop);edit.oninput=()=>{q('.y-print p').textContent=edit.value};edit.oninput()
 }
 if(i===3){
  note('ResearchHub',`<div class="y-series">${command('citing',t('References','参考文献'))+command('cited',t('Cited by','被谁引用'))}</div><p class="y-count"></p><small>${t('Three fictitious papers illustrate the two directions of a citation.','用三篇虚构文献演示引用关系的两个方向。')}</small>`,back)
  function cite(n){
   all('.y-series button').forEach((b,j)=>b.setAttribute('aria-pressed',n===j))
   q('.y-count').textContent=n?t('Paper C cites paper B','文献 C 引用了文献 B'):t('Paper B cites paper A','文献 B 引用了文献 A')
  }
  all('.y-series button').forEach((b,j)=>b.onclick=()=>cite(j));cite(0)
 }
}
function act(e){
 const b=e.target.closest('[data-y]');if(!b||!root.contains(b))return
 const k=b.dataset.y,section=b.closest('.y-page'),p=section?.dataset.stop||current(),i=sections.indexOf(p)
 if(k==='next'){open(sections[i+1]||'home');return}
 if(k==='close')return dismiss()
 if(k==='left'||k==='right'){
  const pan=q('.y-pan',section)
  pan.scrollBy({left:(k==='left'?-1:1)*pan.clientWidth*.70,behavior:reduced.matches?'instant':'smooth'});return
 }
 if(k==='inside'){dismiss();return inner(p)}
 if(k.startsWith('ride')){dismiss();return inner('experience',+k.at(-1))}
 if(k.startsWith('stop'))return stopCard(+k.at(-1))
 if(k.startsWith('unit'))return experiment(+k.at(-1))
 if(k.startsWith('key'))return playNote(+k.at(-1))
 if(k==='listen'&&score.length&&startAudio()){
  let at=audio.currentTime
  score.forEach(({i,dt},j)=>{if(j)at+=dt;tone([60,62,64,65,67,69,71,72][i],at,1.1,.3)})
 }
 if(k==='clear'){score=[];updateScore()}
 if(k==='piano')return piano()
 if(['bio','music','games','market','books'].includes(k))return personal(k)
 if(k==='sunflower'){dismiss();return window.visitGarden(zh)}
 if(k==='chart')return clockDemo()
 if(k==='bike')return open('skills')
 if(k==='dog'){
  toast(t('Woof!','汪！'))
  const heart=document.createElement('em');heart.textContent='♥';heart.className='y-love'
  b.append(heart);setTimeout(()=>heart.remove(),1050);return
 }
 if(k==='rack')return window.afIndex('work')
 if(k==='copy')return copy()
 if(k==='letter')return letter()
 if(k==='github'||k==='linkedin')window.open(k==='github'?github:linkedin,'_blank','noopener,noreferrer')
}
function keys(e){
 if(pop?.open){
  if(pop.classList.contains('is-piano')&&/^[1-8]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat)playNote(+e.key-1)
  return
 }
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea'))return
 if(!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))return
 e.preventDefault()
 const from=sections.indexOf(current())
 const dest=e.key==='Home'?-1:e.key==='End'?4:Math.min(4,from+(e.key.endsWith('Up')?-1:1))
 open(sections[dest]||'home')
 const focus=q('[data-stop="'+current()+'"] .y-tip');focus?.focus({preventScroll:true})
}
function translate(){
 dismiss();render();move(current())
}
on(root,'scroll',follow,{passive:true})
on(root,'click',act)
on(ch,'keydown',keys)
for(const name of ['pointerover','pointerout','focusin','focusout'])on(root,name,e=>hover(e,name==='pointerover'||name==='focusin'))
on(sheet,'load',paintUnits)
sheet.src='images/scenes/lab.png'
const observer=new ResizeObserver(()=>{layout();if(!pop?.open)move(current())})
render();move(current());observer.observe(root)
return {move,translate,demo,dispose(){
 active=false;ev.abort();dismiss();observer.disconnect();cancelAnimationFrame(raf);clearTimeout(arrival);clearTimeout(closeTimer)
}}
}
