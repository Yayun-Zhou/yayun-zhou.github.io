/* The sunflower opens the offline garden. No other link leaves the current style. */
(()=>{
const onFile=typeof embedGarden!=='undefined';
let sheet,win,back,close,historyList=[],pages,links=[];
function host(){
 sheet=document.createElement('dialog');sheet.id='yayun-backyard'
 sheet.style.cssText='box-sizing:border-box;position:fixed;inset:0;margin:0;width:100%;max-width:100%;height:100%;max-height:100%;background:#173d32;border:none;padding:0;overflow:hidden;z-index:9999'
 sheet.innerHTML='<div style="height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 3vw;gap:16px;color:#fff4d9;font:600 14px/1.3 system-ui"><button type="button"></button><button type="button"></button></div><iframe title="Garden" style="display:block;border:0;width:100%;height:calc(100% - 44px);background:#ebf4cf"></iframe>'
 ;[back,close]=sheet.querySelectorAll('button')
 for(const button of [back,close])button.style.cssText='position:static;display:flex;align-items:center;cursor:pointer;box-shadow:none;color:inherit;background:transparent;border:0;min-height:39px;font:inherit;padding:0 6px;letter-spacing:.03em'
 win=sheet.querySelector('iframe');document.body.append(sheet)
 close.onclick=()=>sheet.close()
 back.onclick=()=>{if(historyList.length>1){historyList.pop();view(historyList.at(-1),false)}else sheet.close()}
 sheet.onclose=()=>{win.removeAttribute('srcdoc');win.src='about:blank';historyList=[];pages=null;links.forEach(URL.revokeObjectURL);links=[]}
}
function resource(k){
 if(!links[k]){
  const el=document.getElementById('gd-'+k)
  const raw=atob(el.textContent),bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  links[k]=URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime}))
 }
 return links[k]
}
function view(key,push=true){
 let [address,id]=key.split('#')
 if(!Object.hasOwn(pages,address))return
 if(push)historyList.push(key)
 back.hidden=historyList.length===1;back.style.visibility=back.hidden?'hidden':'visible'
 const source=pages[address].replace(/__GD(\d+)__/g,(_,n)=>resource(Number(n)))
 win.srcdoc=source.replace('</body>','<script>window.addEventListener("load",()=>{const id='+JSON.stringify(id||'').replace(/</g,'\\u003c')+';if(id){const el=document.getElementById(id);if(el){if(el.tagName==="DETAILS")el.open=true;el.scrollIntoView()}}});<\/script></body>')
}
window.addEventListener('message',event=>{
 if(!sheet?.open||event.source!==win.contentWindow||event.data?.app!=='garden-page')return
 if(event.data.exit)sheet.close()
 else if(onFile&&typeof event.data.to==='string')view(event.data.to)
})
window.visitGarden=cn=>{
 if(!sheet)host()
 if(sheet.open)return
 back.textContent=cn?'← 上一页':'← Back';close.textContent=cn?'返回作品集  ×':'Return to portfolio  ×'
 const url=cn?'zh/index.html':'index.html'
 sheet.showModal()
 if(onFile){pages=JSON.parse(document.getElementById('garden-pages').textContent);view(url)}
 else{back.style.visibility='hidden';win.src='../../art-kit/website/'+url}
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[data-garden]')){e.preventDefault();e.stopImmediatePropagation();window.visitGarden(document.documentElement.lang.startsWith('zh'))}
},true)
window.addEventListener('keydown',e=>{if(sheet?.open){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();sheet.close()}}},true)
})();
