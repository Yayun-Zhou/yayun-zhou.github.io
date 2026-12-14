(()=>{
'use strict'
// All hit targets use the same coordinates as the Blender sprites.
// The reference desktop illustration is 768 × 361. Taller windows add sky and drawers.
function arrange(w,h){
 const ratio=w/h, portrait=ratio<1.18
 const width=portrait?Math.max(450,Math.round(681*ratio)):Math.max(768,Math.round(341*ratio))
 const height=Math.round(width/ratio)
 const dx=portrait?0:Math.floor((width-768)/2)
 const dy=portrait?Math.floor(Math.max(0,height-713)*.65):Math.round((height-361)*(height<361?.34:.72))
 const extra=portrait?width-450:0
 const lower=portrait?Math.max(315,Math.min(height-359,dy+351)):0
 const positions=portrait?[
  [3,171+Math.round(extra*.3),267+dy,1.42,2],[0,382+extra,192+dy,.96,0],
  [5,117+Math.round(extra*.25),lower+139,1.02,0],[2,width-86-Math.round(extra*.25),lower+138,1.11,1],
  [1,108+Math.round(extra*.22),lower+306,1.04,0],[4,width-112-Math.round(extra*.22),lower+286,1.22,0]
 ]:[
  [3,171,267,1.42,2],[0,382,192,.96,0],[5,536,145,.95,0],
  [2,695,144,1.11,1],[1,404,322,1.07,0],[4,610,297,1.38,0]
 ]
 // Width and height are measured on the opaque part of each model. The monitor includes its keyboard.
 const area=[[59,116,7],[83,99,10],[50,114,11],[81,91,14],[59,101,26],[65,109,13]]
 const devices=positions.map(([id,x,y,k,rest])=>{
   const [radius,above,below]=area[id],cx=x+dx,cy=y+(portrait?0:dy)
   return {id,cx,cy,k,rest,left:Math.round(cx-radius*k),top:Math.round(cy-above*k),
     right:Math.round(cx+radius*k),bottom:Math.round(cy+below*k)}
 })
 return {width,height,dx,dy,extra,portrait,lower,devices}
}
function paintScene(g,sheet,layout,active=-1,idle=-1,idleFrame=0){
 const {width,height,dx,dy,devices,portrait,extra,lower}=layout
 const W=portrait?width:768,H=361
 const units=Object.fromEntries(devices.map(item=>[item.id,item]))
 let seed=8294
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const n=m=>Math.floor(rnd()*m)
const round=Math.round
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function grad(x,y,w,h,cols){
 const fill=g.createLinearGradient(x,y,x,y+h);cols.forEach((s,i)=>fill.addColorStop(i/(cols.length-1),s));box(x,y,w,h,fill)
}
function circle(x,y,r,col){
 for(let j=-r;j<=r;j++){
  const o=Math.round(Math.sqrt(r*r-j*j));box(x-o,y+j,2*o+1,1,col)
 }
}
function glow(x,y,w,h,c,end='#180d2000'){
 g.save();g.translate(x,y);g.scale(w,h);const f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,c);f.addColorStop(1,end);box(-1,-1,2,2,f);g.restore()
}
function line(x,y,xx,yy,c,t=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-xx),Math.abs(y-yy))))
 for(let i=0;i<=n;i++)box(x+(xx-x)*i/n,y+(yy-y)*i/n,t,t,c)
}
function wire(x,y,xx,yy,lift,c,t=2){
 for(let j=0;j<=Math.abs(xx-x);j++){
  let z=j/Math.abs(xx-x)
  box(x+(xx-x)*z,y+(yy-y)*z+4*lift*z*(1-z),t,t,c)
 }
}

function pin(x,y,c){
 box(x-2,y,6,5,'#492733');box(x-1,y-1,4,4,c);box(x,y,2,1,'#fff6bb')
}
function cornerPaper(x,y,w,h,c){
 box(x+2,y+3,w,h,'#251f32ab');box(x,y+2,w,h-3,c);box(x+2,y,w-4,h,c)
 box(x+w-5,y+h-5,5,3,'#bc8970')
}
 g.imageSmoothingEnabled=false
  function prop(id,x,y,k,frame=0,shadow=true){
   if(shadow){
     const sz=[50,83,55,86,66,68,26,30,33,18][id]*k
     glow(x+6,y+1,sz*1.32,17*k,'#231126ed')
     glow(x,y,sz,11*k,'#180f22')
   }
   g.drawImage(sheet,(id%6)*200,(id>=6?3:frame)*140,200,140,round(x-k*100),round(y-k*119),round(200*k),round(140*k))
 }
 function unit(id){
   const {cx,cy,k,rest}=units[id]
   let fr=active===id?[2,2,2,1,0,2][id]:id===idle?idleFrame:rest
   prop(id,cx-dx,cy-(portrait?0:dy),k,fr)
 }
 function darker(x,y,w,h){
   const haze=g.createLinearGradient(x,y,x+w,y)
   for(const [pos,col] of [[0,'#1915346e'],[.28,'#351b3203'],[.5,'#361c3006'],[.74,'#21203d19'],[1,'#15102c79']])haze.addColorStop(pos,col)
   box(x,y,w,h,haze);grad(x,y,w,52,['#15142e66','#15142e00'])
 }
 function wood(x,y,w){
    grad(x,y,w,145,['#4e2d39','#8b4d3d','#b96547','#7d423b'])
    for(let j=0;j<5;j++){
      box(x,y+4+j*28,w,1,'#371833b2');box(x,y+5+j*28,w,1,'#f6aa7352')
      for(let i=0;i<109;i++)box(x+n(w),y+7+j*28+n(24),7+n(65),1,i%2?'#2a113616':'#f3af8518')
    }
    box(x,y+136,w,15,'#332036');box(x,y+136,w,2,'#ee955c');box(x,y+138,w,6,'#603240')
 }
 function drawers(start){
   if(start>=height)return
   grad(0,start,width,height-start,['#321f30','#492637','#1e192d'])
   for(let i=0;i<Math.ceil((height-start)/62);i++){
    const count=Math.max(2,Math.round(width/203)),span=width/count
    for(let j=0;j<count;j++){
      const x=span*j+6,y=start+6+i*62
      box(x,y,span-12,51,'#1d192a');grad(x+2,y+2,span-16,45,['#673440','#412234'])
      box(x+2,y+2,span-16,1,'#925449')
      box(x+span/2-26,y+18,40,9,'#27192b');box(x+span/2-25,y+17,38,5,'#ac6647')
      box(x+span/2-25,y+17,38,1,'#dea268')
    }
   }
 }
 function sky(){
    grad(0,-dy,W,H+dy,['#15263d','#365068','#895868','#3f2941'])
 grad(0,-dy,447+extra,213+dy,['#5f7796','#ae9495','#e8aa78','#ffd186','#efa46c'])
 for(let i=0;i<37;i++){
  const x=n(440),y=25+n(104)
  for(let j=0;j<4;j++)box(x+n(26),y+n(5),n(64)+7,1+n(2),j>2?'#fff6d62d':'#f8e0ca31')
 }
 if(dy>45){
  for(let j=0;j<Math.round(dy*.26);j++)box(n(438+extra),-dy+n(dy),3,1,'#ffeed02b')
 }
 glow(215,55,97,85,'#ffc66e83','#ffc66e00')
 circle(218,51,14,'#ffe1a5');circle(218,51,12,'#fff1bc')
 box(198,57,32,1,'#ffd798');box(211,59,37,1,'#ffebba')
 for(let i=0;i<27;i++)box(n(436),n(75),3,1,'#ffeed02b')
 function blocks(color,base,mx,light,lit){
   for(let x=0;x<435+extra;){
     let w=8+n(21),y=base-n(mx)
     box(x,y,w,212-y,color)
     if(n(3))box(x+3,y-3,w*.64,4,color)
     box(x,y,2,201-y,'#c4978b1d')
     for(let i=3;i<w-2;i+=4)for(let j=y+3;j<201;j+=5)if(rnd()<light)box(x+i,j,2,2,lit)
     x+=w+1+n(3)
   }
 }
 blocks('#b27672',165,48,.12,'#f9a77691')
 blocks('#85586a',181,52,.21,'#ffa97499')
 const tc='#4c435e',tx=91
 box(tx-1,23,2,165,tc);box(tx,23,1,24,'#c2968c');box(tx-1,22,2,3,'#ff9b73')
 for(const [y,r] of [[78,7],[126,12]]){
  for(let a of [-1,1]){
    if(r===7)line(tx+3*a,80,tx+3*a,124,tc,3)
    else line(tx,127,tx+a*23,179,tc,3)
  }
  circle(tx,y,r,tc)
  for(let k=1-r;k<r;k+=3)box(tx+k,y,1,2,'#ffca8a')
  box(tx-r+1,y-3,r*2-2,1,'#ac7a77')
 }
 for(let i=0;i<96;i++)box(138-i*.042,170-i,17-i*.045,1,tc)
 for(let i=0;i<12;i++)box(151-i*.35,159-i*7,2,2,'#df9779')
 box(114,91,14,85,tc);box(117,94,8,8,'#ae757a')
 blocks('#4a405b',194,41,.29,'#ffc684b8')
 for(let i=0;i<3;i++){
  let x=173+i*13,y=96-8*i
  line(x-4,y-1,x,y+1,tc);line(x,y+1,x+3,y-2,tc)
 }
 // The bough stays behind the mullions. Its leaves never cover the workbench.
 g.save();g.beginPath();g.rect(13,-dy,424+extra,196+dy);g.clip()
 const leaf=(x,y,angle,co)=>{
   box(x-2,y,5,2,co);box(x-3,y+1,2,2,co);box(x+1,y-1,2,2,co)
   box(x+angle*2,y+2,1,2,'#945546');box(x-1,y,2,1,'#ffdf82')
 }
 function bough(fromRight,y0){
   const d=fromRight?-1:1,x0=fromRight?438+extra:9
   const stem=(x,y,a,b,t)=>line(x0+d*x,y+y0,x0+d*a,b+y0,'#694050',t)
   stem(0,22,17,18,3);stem(17,18,35,9,2);stem(35,9,54,8,1)
   stem(5,20,14,33,2);stem(14,33,27,36,1);stem(31,12,38,19,1)
   for(const [x,y] of [[3,13],[15,12],[37,5],[23,17],[10,26],[18,33],[38,16],[49,6],[31,9],[3,36]]){
     for(const [a,b,k] of [[0,3,0],[-5,2,0],[3,1,1],[0,-2,2],[-3,-1,1],[4,-3,3]]){
       leaf(x0+d*(x+a),y0+y+b,d,['#a65035','#d77b32','#eda940','#ffd26c'][k])
     }
   }
 }
 bough(false,2-dy);bough(true,21-dy)
 for(const [x,y,d] of [[69,27,1],[28,63,-1],[389+extra,75,1],[335+extra,22,-1],[152,63,1],[62,98,-1]]){
   leaf(x,y-.43*dy,d,'#e99a39')
 }
 g.restore()

 for(let x of [0,269+Math.floor(extra*.55),436+extra]){
  box(x,-dy,14,207+dy,'#282337');box(x+1,-dy,2,204+dy,'#6c4950');box(x+11,-dy,1,204+dy,'#8c5752');box(x+6,-dy,2,204+dy,'#413346')
 }
 box(0,196,449+extra,14,'#472d40');box(0,196,449+extra,2,'#9b5b50');box(0,208,453+extra,7,'#251d31')
 }
 function bulletin(){
    box(480,-7,146,102,'#312637');box(482,-6,142,98,'#885144');box(485,-6,136,95,'#9e6951')
 cornerPaper(492,5,78,70,'#d4bea0')
 g.save();g.beginPath();g.rect(495,8,71,63);g.clip()
 for(let i=0;i<10;i++)line(477+10*i,82,508+10*i,-5,'#9f8980',1)
 for(let i=0;i<7;i++)line(483,10*i-15,576,10*i+17,'#9f8980',1)
 line(507,70,557,3,'#ba5042',2);line(489,28,570,56,'#396566',2)
 box(529,40,5,5,'#722c2a');box(530,41,3,3,'#fcb862')
 g.restore()
 pin(525,6,'#b44a2b')
 cornerPaper(577,14,33,41,'#cb9170')
 for(let j=0;j<5;j++)box(581,25+j*5,13+n(11),1,'#744556')
 pin(597,15,'#5d9281')
 }
 function light(){
    box(307,-dy,3,67+dy,'#291d2e');box(308,-dy,1,61+dy,'#835347')
 prop(6,309,75,1.34,0,false)
 for(let i=0;i<187;i++)box(278-i*.46,75+i,63+i*.92,1,'rgba(255,192,93,'+(.123*(1-i/192))+')')
 glow(309,79,88,72,'#ffbe536e','#ffbe5000')
 glow(284,234,165,75,'#ffb75a51','#ffb75a00')
 }
 function garage(){
    for(let j=0;j<72;j++){
  const x=174-j*1.6
  box(x-31-j*.18,275+j,68+j*.36,1,'#373449')
  box(x-30-j*.18,275+j,4,1,'#c79359')
  box(x+32+j*.18,275+j,4,1,'#c79359')
  if(j%20>9)box(x,275+j,5,1,'#ead3a2')
 }
 for(let i=0;i<5;i++)box(116+i*13,292,8,6,'#d9caa9')
 glow(171,280,162,33,'#1d102596')
 if(portrait){g.save();g.translate(-Math.round(extra*.3),-dy);unit(3);g.restore()}else unit(3)
 for(let [x,y] of [[44,293],[204,317],[225,324]]){
  box(x-7,y-2,16,4,'#33233b')
  for(let j=0;j<13;j++){
   const w=2+Math.floor(j/3)
   box(x-w,y-14+j,w*2,1,j===6||j===7?'#ffedbb':'#e47b40')
  }
 }
 }
 function slips(){
    // Small uncut labels carried by the conveyor.
 for(let j=0;j<3;j++){
    const x=290+j*11,y=321-j*9
    box(x,y,24,10,'#41283a');box(x,y-2,24,10,'#f0c18f');box(x+2,y,5,6,'#ba5543')
    for(let i=0;i<4;i++)box(x+9+3*i,y,1,5,'#825244')
 }
 box(399,323,10,1,'#3521365c')
 }
 function monitor(){
    unit(4)
 glow(590,220,81,68,'#90bcd826','#546fa000')
 wire(571,288,565,309,0,'#2a1c30',2)
 box(549,308,117,26,'#36273b');box(546,304,117,26,'#978083')
 box(546,304,117,22,'#d4b4a1')
 for(let i=0;i<4;i++)for(let j=0;j<13;j++){
   const x=550+8.5*j,y=306+5*i
   box(x,y+1,7,4,'#795d67');box(x,y,7,4,(j>10&&i===2)?'#d45e48':'#f8dcba')
 }
 box(582,321,46,4,'#ffe4b8')
 box(687,304,16,17,'#4c3541');box(684,298,17,19,'#f7d6ad');box(692,298,1,9,'#aa695e')
 }
 function wide(){
   g.save();g.translate(dx,dy)
   // Studio wall under the two edges of the artwork on panoramic displays.
   if(dx>0){
     grad(-dx,-dy,width,height,['#201f36','#4b3141','#2f2032'])
     grad(-dx,210,width,145,['#4e2d39','#8b4d3d','#b96547','#7d423b'])
     for(let j=0;j<5;j++)box(-dx,214+j*28,width,1,'#371833b2')
     for(let x=768;x<width;x+=38)box(x,-dy,3,210+dy,'#26192e')
   }
   sky()
    grad(450,-dy,318,238+dy,['#21223a','#423752','#504057','#2f273f'])
 for(let x=456;x<W;x+=32){box(x,-dy,1,228+dy,'#130f221e');box(x+1,-dy,1,228+dy,'#f7ca9620')}
 box(450,-dy,9,238+dy,'#352436');box(450,-dy,2,238+dy,'#865252')
   bulletin()
   wood(0,210,768)
    box(454,141,314,15,'#67363d');box(455,141,313,2,'#ee965c')
 box(450,152,318,12,'#402538');box(452,152,316,2,'#bd714a')
 box(477,163,9,50,'#261a2a');box(478,164,2,41,'#96605d')
 for(let x of [702,736]){
   wire(x-20,156,x,218,14,'#1b1a2d',3)
 }
   unit(2);unit(5)
    // A printout curls down over the edge of the shelf.
 box(510,154,50,17,'#f4d2a1');box(510,167,49,6,'#ffebc0')
 box(508,146,52,13,'#edc996')
 box(508,151,52,3,'#c59874')
 for(let i=0;i<2;i++)box(514,156+i*5,17+7*i,1,'#a25a43')
 for(let j=0;j<4;j++)box(545+3*j,166-2*j,2,3+2*j,'#498b7b')
    prop(8,738,211,.90)
 wire(350,201,579,216,24,'#302033',3)
 wire(350,205,579,219,24,'#ff94592e',1)
 wire(446,320,609,270,12,'#24182c',4)
 wire(446,319,609,269,12,'#e897673d',1)
 wire(642,270,716,286,-16,'#201823',3);wire(693,300,716,286,-8,'#201823',3)
   light()
    box(347,192,88,11,'#603943');box(347,191,88,4,'#a16a50')
 unit(0)
 prop(9,309,227,1.09)
 prop(7,12,220,1.34)
   garage()
   monitor()
   unit(1)
   slips()
   if(dx>0){
     for(const x of [-10,766]){
       box(x,-dy,12,361+dy,'#23182c');box(x+2,-dy,6,361+dy,'#54303a')
       box(x+8,-dy,2,361+dy,'#75413e')
     }
   }
   darker(-dx,-dy,width,361+dy)
   g.restore()
   drawers(361+dy)
 }
 function tall(){
   // Window and parking model, with the original shelf moved underneath.
   g.save()
   g.beginPath();g.rect(0,0,width,lower);g.clip()
   g.translate(0,dy)
   sky()
   wood(0,210,width)
   g.save();g.translate(Math.round(extra*.67),0);light();g.restore()
   box(347+extra,192,88,11,'#603943');box(347+extra,191,88,4,'#a16a50')
   g.save();g.translate(0,-dy);unit(0);g.restore()
   prop(9,309+Math.round(extra*.67),227,1.09)
   prop(7,12,220,1.34)
   if(extra>116)prop(8,width-104,284,1.13)
   else prop(8,width-53,290,1.02)
   g.save();g.translate(Math.round(extra*.3),0)
   garage()
   g.restore()
   g.restore()
   const L=lower
   grad(0,L,width,223,['#21223a','#423752','#504057','#2f273f'])
   for(let x=8;x<width;x+=32){box(x,L,1,220,'#130f221e');box(x+1,L,1,220,'#f7ca9620')}
   box(0,L,width,6,'#29182b');box(0,L,width,1,'#945040')
   g.save();g.translate(width*.50-543,L+34);bulletin();g.restore()
   wood(0,L+192,width)
   box(0,L+134,width,17,'#67363d');box(0,L+134,width,2,'#ee965c')
   box(0,L+147,width,10,'#402538');box(0,L+147,width,2,'#bd714a')
   for(const x of [18,width-23]){box(x,L+157,7,40,'#251a30');box(x+2,L+157,3,40,'#9c6959')}
   unit(5);unit(2)
   g.save();g.translate(units[5].cx-536,L-6)
    // A printout curls down over the edge of the shelf.
 box(510,154,50,17,'#f4d2a1');box(510,167,49,6,'#ffebc0')
 box(508,146,52,13,'#edc996')
 box(508,151,52,3,'#c59874')
 for(let i=0;i<2;i++)box(514,156+i*5,17+7*i,1,'#a25a43')
 for(let j=0;j<4;j++)box(545+3*j,166-2*j,2,3+2*j,'#498b7b')
   g.restore()
   wire(units[1].cx+29,L+294,units[4].cx,L+274,20,'#2a1b32',4)
   wire(units[4].cx+21,L+253,width-22,L+287,-26,'#281930',3)
   wire(units[4].cx+82,L+302,width-22,L+287,-6,'#281930',3)
   prop(9,60,L+220,.88)
   unit(4)
   g.save();g.translate(units[4].cx-610,L-11)
    wire(571,288,565,309,0,'#2a1c30',2)
 box(549,308,117,26,'#36273b');box(546,304,117,26,'#978083')
 box(546,304,117,22,'#d4b4a1')
 for(let i=0;i<4;i++)for(let j=0;j<13;j++){
   const x=550+8.5*j,y=306+5*i
   box(x,y+1,7,4,'#795d67');box(x,y,7,4,(j>10&&i===2)?'#d45e48':'#f8dcba')
 }
 box(582,321,46,4,'#ffe4b8')
 box(687,304,16,17,'#4c3541');box(684,298,17,19,'#f7d6ad');box(692,298,1,9,'#aa695e')
   g.restore()
   unit(1)
   g.save();g.translate(units[1].cx-404,L-16);slips();g.restore()
   darker(0,0,width,L+342)
   drawers(L+342)
 }
 if(portrait)tall();else wide()
}

const file='images/scenes/lab.png'
const picture=new Image()
picture.src=file
const groupProjects=[[1,9],[0],[3],[5,7],[6,4,8],[2,10,11,12]]
const puppy=['a.........a','ao.......oa','aao.....oaa','oooowwwoooo','ooooowooooo','oodoowoodoo','oooowwwoooo','.wowdddwow.','..wwwwwww..']
function pixelSample(canvas,stride){
 const c=canvas.getContext('2d'),colors={'.':[31,48,78],d:[37,25,52],a:[238,106,56],o:[255,175,75],w:[255,242,202]}
 for(let y=0;y<9;y+=stride)for(let x=0;x<11;x+=stride){
   const tot=[0,0,0];let n=0
   for(let i=y;i<Math.min(9,y+stride);i++)for(let j=x;j<Math.min(11,x+stride);j++){
     colors[puppy[i][j]].forEach((v,k)=>tot[k]+=v);n++
   }
   c.fillStyle='rgb('+tot.map(v=>Math.round(v/n)).join(',')+')'
   c.fillRect(x,y,stride,stride)
 }
}
function configure(root,{t,skillInfo,project}){
 const $=s=>root.querySelector(s),many=s=>Array.from(root.querySelectorAll(s))
 let skills,current=-1,metrics,dead=false,title=null,order=[]
 const trials=Array.from({length:6},()=>({phase:0}))
 const names=()=>t(['AI agents','Data engineering','Databases','Software','Machine learning','Automation'],['AI 智能体','数据工程','数据库与后端','软件工程','机器学习','研报自动化'])
 const machines=()=>t(['Repair bot','Sorting line','File drawers','Parking garage','Image terminal','Report printer'],['修复机器人','分拣传送带','文献柜','微缩停车场','图像终端','研报打印机'])
 // Both the interactive sprites and the surrounding props come from the same decoded sheet.
 // Never resolve an asset in CSS: these pages also run under file:// from a local folder.
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let selected=-1, idle=-1, idleFrame=0, timer=0, detailTimer=0, beat=0
 const ready=()=>picture.complete&&picture.naturalWidth===1200&&picture.naturalHeight===560
 function stamp(ctx,id,frame,left,top){
   ctx.drawImage(picture,id*200,frame*140,200,140,left,top,200,140)
 }
 function drawBench(){
   if(dead||!metrics?.ready)return
   paintScene($('.lab-view').getContext('2d'),picture,metrics.layout,selected,idle,idleFrame)
 }
 function animate(){
   clearTimeout(timer)
   if(dead)return
   idle=-1
   if(current>=0||document.hidden||reduce.matches||!metrics?.ready){drawBench();return}
   const beats=[[0,1,150],[-1,0,3100],[1,1,370],[1,2,470],[1,1,330],[-1,0,2900],[0,1,130],[-1,0,4200],[5,1,260],[5,2,600],[5,1,280],[-1,0,3600]]
   const [id,frame,hold]=beats[beat++%beats.length]
   idle=id;idleFrame=frame;drawBench()
   timer=setTimeout(animate,hold)
 }
 function resetMotion(){
   clearTimeout(timer);idle=-1;beat=0
   drawBench()
   if(!dead&&metrics?.ready&&!document.hidden&&!reduce.matches&&current<0)timer=setTimeout(animate,2100)
 }
 function showDetail(moving=false){
   clearTimeout(detailTimer)
   const c=$('.lab-model canvas.lab-art')
   if(!c||!ready()||dead)return
   const ctx=c.getContext('2d'),id=Number(c.dataset.unit),frame=Number(c.dataset.frame)
   function show(fr){
     ctx.clearRect(0,0,200,140)
     ctx.imageSmoothingEnabled=false
     stamp(ctx,id,fr,0,0)
   }
   if(moving&&!reduce.matches&&frame===2&&(id===3||id===5)){
     show(1);detailTimer=setTimeout(()=>show(frame),id===3?450:260)
   }else show(frame)
 }
 function sprite(id,fr=0){
   return '<canvas class="lab-art" aria-hidden="true" width="200" height="140" data-unit="'+id+'" data-frame="'+fr+'"></canvas>'
 }
 const glass='<svg aria-hidden="true" viewBox="0 0 18 18" shape-rendering="crispEdges"><path fill="#ffd691" d="M5 1h8v2h-1v5h1v2h2v2h1v4H2v-4h1v-2h2V8h1V3H5z"/><path fill="#2d2a47" d="M8 3h2v6h2v2H6V9h2z"/><path fill="#6adbbd" d="M5 11h8v2h1v2H4v-2h1z"/><path fill="#e5ffe6" d="M6 12h2v2H6z"/></svg>'
 function scene(){
   skills=skillInfo()
   root.innerHTML='<section class="lab" aria-label="'+t('Skills lab','技能实验室')+'"><div class="lab-main"><div class="lab-floor"><canvas class="lab-view" aria-hidden="true"></canvas><div class="lab-set"></div></div>'+
   '<footer class="lab-bar"><div class="lab-id">'+glass+'<h1>'+t('Skills lab','技能实验室')+'</h1></div><div class="lab-tech"></div>'+
   '<button class="lab-all" data-atlas="skills">'+t('All skills','技能总览')+' <span aria-hidden="true">↗</span></button><button class="lab-index" data-atlas="work">'+t('Projects','项目目录')+' <b>13</b></button></footer></div>'+
   '<div class="lab-shade" hidden></div></section>'
   selected=-1
   metrics=null
   resize()
   observer.disconnect();observer.observe($('.lab-floor'))
   if(current!==-1)open(current)
 }
 function placeTag(){
   const tag=$('.lab-tag')
   tag.hidden=selected<0
   if(tag.hidden)return
   const m=metrics,layout=m.layout
   const item=layout.devices.find(d=>d.id===selected)
   tag.textContent=names()[selected]
   const x=item.cx*m.w/layout.width,y=item.top*m.h/layout.height
   const below=y<tag.offsetHeight+18
   const half=tag.offsetWidth/2+6
   const tx=Math.max(half,Math.min(m.w-half,x))
   tag.classList.toggle('below',below)
   tag.style.left=tx+'px'
   tag.style.setProperty('--tip',(x-tx)+'px')
   tag.style.top=(below?item.bottom*m.h/layout.height+10:y-tag.offsetHeight-10)+'px'
 }
 function status(id){
   if(dead||!metrics)return
   const changed=selected!==id
   selected=id
   if(changed)drawBench()
   placeTag()
   $('.lab-tech').textContent=id<0?'Python · Java · SQL · Scala · PyTorch':skills[id].tags
 }
 function resize(){
   if(dead)return
   const floor=$('.lab-floor'),w=floor.clientWidth||innerWidth,h=floor.clientHeight||Math.max(280,innerHeight-122)
   if(metrics&&metrics.w===w&&metrics.h===h&&metrics.ready===ready())return
   const layout=arrange(w,h), {width,height,devices}=layout,canvas=$('.lab-view')
   metrics={w,h,layout,ready:ready()}
   if(metrics.ready){
     canvas.width=width
     canvas.height=height
     resetMotion();showDetail()
   }
   if(!$('.lab-device')){
     order=devices.map(p=>p.id)
     $('.lab-set').innerHTML=devices.map(({id})=>
       '<button class="lab-device" data-tool="'+id+'" aria-label="'+machines()[id]+' · '+skills[id].name+'" aria-haspopup="dialog" aria-expanded="false"></button>').join('')+
       '<span class="lab-tag" aria-hidden="true" hidden></span>'
     for(const b of many('.lab-device')){
       const id=Number(b.dataset.tool)
       b.onpointerenter=e=>{if(e?.pointerType!=='touch')status(id)}
       b.onfocus=()=>{if(b.matches(':focus-visible'))status(id)}
       b.onpointerleave=b.onblur=()=>{if(selected===id)status(-1)}
     }
     if(current>=0)$('[data-tool="'+current+'"]').setAttribute('aria-expanded','true')
   }
   many('.lab-device').forEach((b,i)=>{
     const {left,top,right,bottom}=devices[i]
     Object.assign(b.style,{left:left*100/width+'%',top:top*100/height+'%',width:(right-left)*100/width+'%',height:(bottom-top)*100/height+'%'})
     b.style.setProperty('--pause',(.8+i*.55)+'s')
   })
   status(selected)
 }
 function open(id){
   current=id;status(-1);resetMotion()
   $('[data-tool="'+current+'"]').setAttribute('aria-expanded','true')
   const box=$('.lab-shade'),s=skills[id]
   $('.lab-main').inert=true
   box.hidden=false
   box.innerHTML='<section role="dialog" aria-labelledby="lab-name" class="lab-window">'+
     '<div class="lab-head"><span>'+glass+machines()[id]+'</span><button data-lab="close" aria-label="'+t('Back to lab','回到实验室')+'">×</button></div>'+
     '<div class="lab-inner"><section class="lab-profile"><div class="lab-model"></div><div class="lab-txt"><h2 id="lab-name">'+s.name+'</h2><div class="lab-tags">'+s.tags+'</div></div><p>'+s.desc+'</p></section>'+
     '<section class="lab-experiment"></section></div>'+
     '<div class="lab-cases">'+groupProjects[id].map(i=>project(i)).join('')+'</div></section>'
   experiment(false)
   box.scrollTop=0
   $('[data-lab="close"]').focus({preventScroll:true})
 }
 function close(){
   if(current<0)return false
   const target=current
   clearTimeout(detailTimer);current=-1;resetMotion()
   $('[data-tool="'+target+'"]').setAttribute('aria-expanded','false')
   $('.lab-main').inert=false
   $('.lab-shade').hidden=true
   $('.lab-shade').replaceChildren()
   $('[data-tool="'+target+'"]')?.focus({preventScroll:true})
   return true
 }
 function toggle(name,what,more=''){return '<button data-lab="'+name+'" '+more+'>'+what+'</button>'}
 function experiment(focus=true){
   const id=current,st=trials[id],p=st.phase,go=label=>toggle('go',label,'class="lab-do"')
   let question='',out='',actions='',fr=0
   switch(id){
   case 0:{
     question=t('Gemma 4 · Did the reviewer help?','Gemma 4 · 审查阶段有用吗？')
     out='<div class="lab-line"><span>'+t('At handoff','交接时通过')+'</span><b>14 / 20</b></div>'+(p?'<div class="lab-line"><span>'+t('After review','审查后通过')+'</span><b class="ok">15 / 20</b></div>':'')+'<p>'+t(['20 tasks scored at both stages.','One more task passed after review.','51 of 56 failures ran out of time before review.'],['只比较两个阶段都能评分的 20 道题。','同一组题中，通过数净增 1 道。','另有 56 道失败任务，其中 51 道在审查前已耗尽时间。'])[p]+'</p>'
     actions=go(t(['See results','What limited it?','Reset'],['查看审查结果','还有什么限制？','重新比较'])[p]);fr=p===2?2:0
     break
   }
   case 1:{
     question=t('Two crashes. How many intersections?','两起事故，发生在几个路口？')
     const streets=['Broadway','W 42nd St']
     const rows=[streets,streets.slice().reverse()]
     if(p)rows.forEach(r=>r.sort())
     const buckets=new Set(rows.map(r=>r.join('|')))
     out=rows.map((r,i)=>'<div class="lab-line"><b>0'+(i+1)+'</b><samp>'+r.join(' × ')+'</samp></div>').join('')+
       '<p>'+(p?t('Sorted by street name. Both crashes stay in the data.','统一街名顺序，保留两条事故记录。'):t('The same street names appear in opposite order.','两条记录里的街名顺序相反。'))+'</p>'+
       '<strong>'+(p?t('2 crashes · '+buckets.size+' intersection','2 起事故 · '+buckets.size+' 个路口'):t('2 different keys','2 个不同的路口键'))+'</strong>'
     actions=go(p?t('Restore order','恢复原顺序'):t('Sort street names','按街名排序'));fr=p*2;break
   }
   case 2:{
     question=t('Which papers cite B?','哪些论文引用了 B？')
     const cites=[['A','B'],['B','D'],['C','B']]
     const list=cites.filter(pair=>pair[p]==='B').map(pair=>pair[1-p])
     out='<samp class="lab-refs">A → B　 B → D　 C → B</samp><p>'+t('An arrow points to the cited paper.','箭头指向被引用的论文。')+'</p><div class="lab-result">'+
       (p?t('Papers citing B','引用 B 的论文'):t('B cites','B 引用的论文'))+'<strong>'+list.join(' · ')+'</strong></div>'
     actions=go(p?t('See references','看参考文献'):t('Reverse the lookup','反向检索'));fr=p*2;break
   }
   case 3:{
     question=t('Will the car still be here after a restart?','系统重启后，车位还在吗？')
     out='<div class="lab-lot">'+Array.from({length:90},(_,i)=>'<i class="'+(st.occupied&&i===0?'parked':'')+'"></i>').join('')+'</div>'+
       '<div class="lab-line"><strong>'+(st.occupied?89:90)+t(' / 90 free',' / 90 个空位')+'</strong><samp>'+(st.occupied?'P01':'—')+'</samp></div><p>'+
       t(['The lot starts empty.','Saved P01 to a CSV in this demo.','Reloaded the CSV. P01 is still taken.'],['停车场目前是空的。','P01 已占用，写入演示用的 CSV。','重新读取 CSV，P01 仍被占用。'])[p]+'</p>'
     actions=go(t(['Park a car','Restart the system','Drive out'],['停入一辆车','重启系统','驶出'])[p]);fr=p?2:0;break
   }
   case 4:{
     const days=st.days
     question=days?t('Which days are held out for testing?','哪些天留给测试集？'):t('How much detail survives compression?','压缩后还能看清小狗吗？')
     if(days){
       const n=5-p
       out='<div class="lab-days">'+Array.from({length:7},(_,j)=>'<b class="'+(j>=n?'held':'')+'">'+(j+1)+'</b>').join('')+
         '</div><div class="lab-line"><span class="ok">'+t('Train','训练')+' 1–'+n+'</span><span>'+t('Test','测试')+' '+(n+1)+'–7</span></div><p>'+t('Only past observations go into training.','模型用过去的数据训练，留出后面几天检验效果。')+'</p>'
       actions=go(t('Move split','移动分界线'))
     }else{
       let stride=[2,3,1][p]
       out='<div class="lab-pair"><canvas width="11" height="9" aria-label="'+t('Original corgi','原图')+'"></canvas>→<canvas width="11" height="9" aria-label="'+t('After sampling','采样后的图像')+'"></canvas></div>'+
         '<div class="lab-line"><samp>11 × 9</samp><samp>'+Math.ceil(11/stride)+' × '+Math.ceil(9/stride)+'</samp></div>'+
         '<p>'+t('This example averages pixels. The project uses a trained autoencoder.','这里用像素平均演示细节损失，项目里用的是训练过的自编码器。')+'</p>'
       actions=go(t(['Compress more','Restore','Compress'],['继续压缩','还原','压缩图像'])[p])
     }
     actions+=toggle('sample',days?t('Image','看图像'):t('Time split','按时间切分'),'class="lab-secondary"')
     break
   }
   case 5:{
     question=t('Can a longer headline still fit?','标题变长，海报怎么排？')
     out='<input maxlength="54" aria-label="'+t('Report headline','研报标题')+'" class="lab-edit" autocomplete="off"><div class="lab-proof"><small>WEEKLY　 /　 01</small><strong></strong><i></i></div>'
     actions=go(t('Print preview','打印预览'));fr=p?2:0;break
   }
   }
   $('.lab-model').innerHTML='<button type="button" data-lab="go" tabindex="-1" class="lab-touch">'+sprite(id,fr)+'</button>'
   showDetail(focus && (id===5 || id===3&&p===1))
   const e=$('.lab-experiment')
   e.innerHTML='<h3>'+question+'</h3><div class="lab-readout" aria-live="polite">'+out+'</div><div class="lab-controls">'+actions+'</div>'
   $('.lab-touch').setAttribute('aria-label',machines()[id]+' · '+$('.lab-do').textContent)
   if(id===4&&!st.days){
     const [a,b]=many('.lab-pair canvas')
     pixelSample(a,1);pixelSample(b,[2,3,1][p])
     if(p!==2){
       const small=document.createElement('canvas');small.width=11;small.height=9
       small.setAttribute('aria-hidden','true')
       $('.lab-touch').appendChild(small);pixelSample(small,[2,3,1][p])
     }
   }
   if(id===5){
     const edit=$('.lab-edit'),proof=$('.lab-proof strong')
     edit.value=title??t('Copper market weekly','铜市一周观察')
     function fit(){
       const a=edit.value.trim()||'…'
       proof.textContent=a
       proof.style.fontSize=(a.replace(/[^\x00-\xff]/g,'xx').length>35?15:21)+'px'
     }
     edit.oninput=()=>{title=edit.value;fit()}
     fit()
     if(focus)$('.lab-proof').classList.add('printed')
   }
   if(focus)$('.lab-do').focus({preventScroll:true})
 }
 function action(e){
   if(e.target===$('.lab-shade'))return close()
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.tool!=null)return open(+b.dataset.tool)
   const st=trials[current]
   if(!st)return
   if(b.dataset.lab==='close')return close()
   if(b.dataset.lab==='sample'){st.days=!st.days;st.phase=0;experiment(false);$('[data-lab="sample"]').focus({preventScroll:true})}
   if(b.dataset.lab==='go'){
     if(current===3){
       if(!st.phase){st.occupied=true;st.csv='spot,occupied\nP01,1'}
       else if(st.phase===1){st.occupied=false;st.occupied=st.csv.split('\n').slice(1).some(line=>line==='P01,1')}
       else {st.csv='spot,occupied';st.occupied=false}
     }
     st.phase=current===5?1:(st.phase+1)%[3,2,2,3,3][current]
     experiment()
   }
 }
 function key(e){
   if(current>=0&&e.key==='Enter'&&e.target.matches('.lab-edit')){
     e.preventDefault();$('[data-lab="go"]').click();return
   }
   const n=e.target.closest('[data-tool]')
   if(!n||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault()
   const [x,y]=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key]
   const devices=metrics.layout.devices,id=Number(n.dataset.tool)
   const origin=devices.find(d=>d.id===id)
   const options=devices.filter(d=>d!==origin).map(d=>{
     const dx=(d.left+d.right-origin.left-origin.right)/2,dy=(d.top+d.bottom-origin.top-origin.bottom)/2
     const along=dx*x+dy*y,side=Math.abs(dx*y-dy*x)
     return {id:d.id,along,side}
   }).filter(o=>o.along>Math.max(8,o.side*.4))
   options.sort((a,b)=>(a.along+a.side*1.6)-(b.along+b.side*1.6))
   const next=options[0]?.id??order[(order.indexOf(id)+x+y+order.length)%order.length]
   $('[data-tool="'+next+'"]').focus({preventScroll:true})
 }
 const observer=new ResizeObserver(resize)
 picture.addEventListener('load',resize)
 document.addEventListener('visibilitychange',resetMotion)
 reduce.addEventListener?.('change',resetMotion)
 root.addEventListener('click',action)
 root.addEventListener('keydown',key)
 scene()
 return {refresh:scene,escape:close,dispose(){
   dead=true;clearTimeout(timer);clearTimeout(detailTimer);observer.disconnect()
   picture.removeEventListener('load',resize)
   document.removeEventListener('visibilitychange',resetMotion)
   reduce.removeEventListener?.('change',resetMotion)
   root.removeEventListener('click',action);root.removeEventListener('keydown',key)
 }}
}
window.afLab=configure

})();
