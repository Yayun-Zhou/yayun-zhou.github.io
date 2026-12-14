'use strict';
// All thirteen case studies remain available to visitors without JavaScript.
(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const filters = document.querySelector('.catalog-filters');
  const search = filters.elements.search;
  const buttons = [...filters.querySelectorAll('[data-category]')];
  const more = document.querySelector('.catalog-pagination');
  const reveal = more.querySelector('button');
  const status = document.querySelector('.catalog-status');
  const reset = document.createElement('button');
  reset.type='button';
  reset.className='catalog-reset';
  reset.textContent=zh?'清除筛选':'Clear filters';
  reset.onclick=()=>{search.value='';current='all';render();search.focus();};
  status.after(reset);
  const switcher=document.querySelector('.language-switch');
  const normal = s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const concepts = {
    researchhub:'后端 后台 数据库与后端 backend databases relational database SQL MariaDB 事务',
    'gemma-developer-agent':'人工智能 智能体 AI Agent LLM 开发智能体 大模型 推理',
    'nyc-collisions':'数据工程 data engineering big data 数据分析 分布式 纽约 大数据',
    'multiplayer-chat-and-games':'网络编程 软件开发 sockets TCP 软件工程',
    'multilevel-parking-system':'软件开发 软件工程 面向对象 OOP parking',
    'futures-research-automation':'工作流程自动化 自动化 研报 workflow automation',
    'futures-weekly-report-automation':'数据工程 工作流程自动化 data engineering automation',
    'pokemon-image-autoencoder':'机器学习 深度学习 machine learning',
    'commodity-volatility-alerts':'机器学习 machine learning lightgbm',
    'tennis-momentum-modeling':'机器学习 machine learning'
  };
  const cards = [...document.querySelectorAll('.catalog-card')].map(card=>{
    const link=card.querySelector('.project-action');
    const key=link.dataset.projectKey||link.getAttribute('href').split('/')[0];
    return {card,key,link,groups:card.dataset.categories.split(' '),
      text:normal([card.innerText,card.dataset.searchAlias,concepts[key]].join(' '))};
  });
  const params = new URLSearchParams(location.search);
  const stored=history.state?.shelf;
  let current=stored?.category||params.get('category')||'all';
  if (!buttons.some(b=>b.dataset.category===current)) current='all';
  let expanded=stored?.expanded??params.has('all');
  search.value=stored?.query??params.get('q')??'';
  const seen=new Set(stored?.seen||[]);
  const start=params.get('back');
  if (start) seen.add(start);
  function render() {
    const q=normal(search.value), terms=q.split(' ');
    const results=cards.filter(item=>(current==='all'||item.groups.includes(current))&&
      terms.every(term=>item.text.includes(term)||item.groups.includes(term)));
    const count=results.length;
    const limited=!expanded&&!q&&current==='all'&&count>7;
    const shown=new Set(limited?results.slice(0,6):results);
    const state=new URLSearchParams();
    if(search.value.trim())state.set('q',search.value.trim());
    if(current!=='all')state.set('category',current);
    if(expanded)state.set('all','1');
    if(switcher) switcher.search=state.toString();
    reset.hidden=count!==0;
    cards.forEach(item=>{
      item.card.hidden=!shown.has(item);
      const link=new URL(item.link.href);
      const from=new URLSearchParams(state);
      from.set('back',item.key);
      if(!item.link.dataset.projectKey)link.search=from.toString();
      item.link.href=link.href;
      if(seen.has(item.key)&&!item.card.querySelector('.seen-leaf')){
        const leaf=document.createElement('span');
        leaf.className='seen-leaf';leaf.textContent=zh?'看过':'Viewed';
        item.card.append(leaf);
      }
    });
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===current)));
    more.hidden=!limited;
    reveal.textContent=zh?'展开其余 '+(count-shown.size)+' 个项目':'Show '+(count-shown.size)+' more projects';
    status.textContent=count ? (zh?'共 '+count+' 个项目':count+(count===1?' project':' projects'))+
      (limited?(zh?' · 已显示 6 个':' · Showing 6'):'') :
      (zh?'没有匹配的项目。试试其他关键词或分类。':'No matches. Try another category or keyword.');
    try {history.replaceState({shelf:{category:current,expanded,query:search.value,seen:[...seen]}},'');} catch {}
  }
  filters.addEventListener('submit',e=>e.preventDefault());
  search.addEventListener('input',render);
  buttons.forEach(b=>b.onclick=()=>{current=b.dataset.category;render();});
  reveal.onclick=()=>{
    const first=cards.find(item=>item.card.hidden);
    expanded=true;render();
    first?.link.focus({preventScroll:true});
    first?.card.scrollIntoView({block:'start'});
  };
  cards.forEach(item=>item.link.addEventListener('click',()=>{seen.add(item.key);render()}));
  filters.hidden=false;
  render();
  window.addEventListener('pageshow',e=>{
    render();
    if (!start||stored||e.persisted) return;
    const entry=cards.find(item=>item.key===start&&!item.card.hidden);
    entry?.link.focus({preventScroll:true});
    entry?.card.scrollIntoView({block:'center',behavior:'instant'});
  });
})();
