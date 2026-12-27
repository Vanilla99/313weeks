'use strict'
const get=id=>document.getElementById(id)
const then=get('then'),when=get('when'),msg=get('saying'),result=get('result')
const canvas=document.createElement('canvas')
canvas.width=1200;canvas.height=1512
const c=canvas.getContext('2d')
const navy='#192f42',cream='#fffbee',orange='#be3924',green='#106863'
const pad=v=>String(v).padStart(2,'0')
const md=d=>pad(d.month)+'-'+pad(d.day)
const iso=(year,d)=>year+'-'+md(d)
const readable=d=>d.month+' 月 '+d.day+' 日'
const fromInput=input=>input.validity.valid&&alm.find(Number(input.value.slice(5).replace('-','')))
function nearest(d){
  const pos=alm.days.indexOf(d)
  for(let n=1;n<365;n++)for(const step of [-n,n]){
    const opt=alm.days[pos+step]
    if(opt?.now.off)return opt
  }
}
let photo, job=0
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function words(str,x,y,px,color,weight=600,align='left',font='Arial,"PingFang SC","Microsoft YaHei",sans-serif'){
 c.font=weight+' '+px+'px '+font
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function path(pts,color){
 c.beginPath()
 for(const [x,y] of pts)c.lineTo(x,y)
 c.closePath();c.fillStyle=color;c.fill()
}
function sea(){
 const g=c.createLinearGradient(0,0,0,436)
 g.addColorStop(0,'#85bdca');g.addColorStop(.6,'#ffe3b5');g.addColorStop(1,'#ffac7e')
 fill(0,0,1080,524,g);disc(735,233,112,'#fff7d2')
 path([[0,251],[148,169],[288,225],[394,193],[583,307],[0,351]],'#779b9a')
 path([[1080,151],[921,212],[825,273],[766,281],[696,320],[1080,353]],'#487a80')
 fill(0,302,1080,234,'#388189')
 for(let i=0;i<126;i++){
  const y=308+i*19%216, x=(i*227+43)%1080
  fill(x,y,18+(i*11%133),1+(i%4),i%2===0?'#23596f66':'#84c6bbaa')
 }
 for(let i=0;i<26;i++)fill(618+i*43%140,305+i*8,45+52*Math.cos(i*.19)**2,3+i%5,'#ffedac')
 // The sailboat and each bank use separate silhouettes for clear depth.
 path([[0,174],[105,197],[156,251],[258,291],[350,339],[0,375]],'#245468')
 path([[0,302],[171,317],[348,366],[167,382],[0,373]],navy)
 path([[95,249],[110,87],[157,87],[168,260]],cream)
 path([[104,154],[161,154],[163,180],[102,180]],orange)
 path([[95,84],[133,57],[171,84]],orange)
 fill(108,84,51,27,navy);fill(116,88,34,19,'#ffd59d');fill(97,111,73,9,navy)
 fill(129,222,13,28,navy)
 path([[444,432],[598,432],[569,457],[470,457]],navy)
 path([[534,419],[534,265],[448,419]],cream)
 path([[543,293],[543,419],[599,419]],'#ff7851')
 for(const [x,y,w] of [[373,125,24],[459,81,20],[513,126,13]]){
  c.strokeStyle=navy;c.lineWidth=4;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-8,y-3,x,y+10);c.quadraticCurveTo(x+10,y-2,x+w,y-3);c.stroke()
 }
 path([[1080,369],[1036,382],[921,465],[881,472],[813,524],[1080,524]],navy)
}
function draw(d,a){
 fill(0,0,1200,1512,cream)
 words('313',62,91,77,orange,800)
 words('周后，再约一次',210,91,52,navy,730)
 words('2021   /   2027',1139,94,34,navy,640,'right')
 c.save();c.translate(60,166);c.beginPath();c.rect(0,0,1080,524);c.clip()
 if(photo){
   fill(0,0,1080,524,'#eee9dc')
   const scale=Math.min(1080/photo.naturalWidth,524/photo.naturalHeight)
   const w=photo.naturalWidth*scale,h=photo.naturalHeight*scale
   c.drawImage(photo,(1080-w)/2,(524-h)/2,w,h)
 }else sea()
 c.restore()
 const label=md(d).replace('-','.')
 for(const [year,x,kind] of [[2021,60,d.old],[2027,665,d.now]]){
   words(year+'.'+label,x,784,74,navy,760)
   words('星期'+d.week+'  ·  '+kind.word,x+3,868,41,kind.off?green:orange,650)
 }
 words('→',570,804,83,orange,500,'center')
 fill(60,934,1080,3,'#c9c7b9')
 const t=msg.value.trim().replace(/\s+/gu,' ')||'好久不见，一起吃顿饭吗？'
 const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(t)].map(x=>x.segment):Array.from(t)
 let size=60
 const font='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
 function wrap(px) {
   c.font='650 '+px+'px '+font
   const measure=s=>c.measureText(s).width
   if(measure(t)<=1060)return [t]
   let best,score=Infinity
   for(let i=1;i<chars.length;i++){
     const left=chars.slice(0,i).join('').trimEnd()
     const right=chars.slice(i).join('').trimStart()
     const wl=measure(left),wr=measure(right)
     if(Math.max(wl,wr)>1060)continue
     const penalty=('，。？、；！：）》”.,?!'.includes(right[0])||'（《“('.includes(left.at(-1)))?2000:0
     const pause='，。？！,?! '.includes(chars[i-1])?120:0
     const cost=Math.abs(wl-wr)+penalty-pause
     if(cost<score){best=[left,right];score=cost}
   }
   return best||[t,'','']
 }
 let lines=wrap(size)
 while(lines.length>2 && size>20)lines=wrap(--size)
 if(lines.length>1&&'，。？、；！：）》”.,?!'.includes(lines[1][0])&&size>24)lines=wrap(size-=3)
 lines.forEach((t,i)=>words(t,600,1073+(i-(lines.length-1)/2)*(size+26),size,navy,650,'center',font))
 fill(0,1210,1200,302,navy)
 for(let i=0;i<1200;i+=30)fill(i,1207,15,6,cream)
 words(d===a?'就约在这一天':'纪念日不变，见面改约在',60,1284,36,'#ffcf91',600)
 words('2027 年 '+readable(a),60,1377,63,cream,780)
 words('周'+a.week+'  ·  '+a.now.word,1140,1377,44,cream,600,'right')
 words('中国大陆周六日双休，按两年放假调休通知计算',61,1463,27,'#c1d3d7',500)
 words('313 WEEKS',1140,1463,26,'#c1d3d7',600,'right')
}
function update(){
 const d=fromInput(then),a=fromInput(when)
 const invalid=!d||!a
 get('length').textContent=msg.value.length+' / 42'
 get('save').hidden=result.hidden=!!invalid
 get('status').dataset.error=!!invalid
 get('reset').disabled=!d||d===a
 get('near').hidden=!d||d.now.off
 if(!d){get('same').textContent='请选择 2021 年内的有效日期。';get('status').textContent='请先补全纪念日。';return}
 get('goHome').href='index.html#d'+pad(d.month)+pad(d.day)
 get('same').textContent='同为周'+d.week+'，2021 年'+d.old.word+'，2027 年'+d.now.word+'。'
 if(!d.now.off)get('near').textContent='年内最近休息日 · '+readable(nearest(d))
 if(!a){get('status').textContent='请选择 2027 年内的见面日期。';return}
 const hint='约在 '+readable(a)+'，周'+a.week+' · '+a.now.word
 get('status').textContent=hint
 get('status').dataset.error=!a.now.off
 draw(d,a)
 const url=canvas.toDataURL('image/png')
 result.src=get('save').href=url
 result.alt='313 周后，'+readable(d)+'，'+(msg.value.trim()||'好久不见，一起吃顿饭吗？')+' '+hint
 get('save').download='313weeks-again-2027-'+md(a)+'.png'
}
function resetDate(){
 const d=fromInput(then)
 if(d)when.value=iso(2027,d)
 update()
}
const initial=alm.find(Number(location.hash.match(/^#d(\d{4})$/)?.[1]))||alm.find(214)
then.value=iso(2021,initial)
then.oninput=resetDate
when.oninput=update
get('reset').onclick=resetDate
get('near').onclick=()=>{when.value=iso(2027,nearest(fromInput(then)));update()}
let pending
msg.oninput=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(update)}
const file=get('photo'),note=get('privacy'),original=note.textContent
file.onchange=async()=>{
 const raw=file.files?.[0]
 if(!raw)return
 const ticket=++job
 const src=URL.createObjectURL(raw)
 const img=new Image()
 try{
  note.textContent='正在本机读取图片…'
  img.src=src
  await img.decode()
  if(ticket!==job)return
  photo=img
  get('clear').hidden=false
  note.textContent='已使用本机图片，完整显示，不裁切。'
  update()
 }catch{
  if(ticket===job)note.textContent='没有读到这张照片，请换用 JPG、PNG 或 WebP。'
 }finally{URL.revokeObjectURL(src);file.value=''}
}
get('clear').onclick=()=>{
 ++job;photo=null;note.textContent=original;get('clear').hidden=true;update()
}
resetDate()
