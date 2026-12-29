'use strict'
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const months=$('#month'), grid=$('#calendar'), art=$('#art')
const homeTitle=document.title
const pickDate=()=>alm.find(Number(location.hash.match(/^#d(\d{4})$/)?.[1]))
const pad=n=>String(n).padStart(2,'0')
let sel, visibleMonth, timer
const key=d=>pad(d.month)+pad(d.day)
function statusText(d){
  return d.month+'月'+d.day+'日 星期'+d.week+'，2021 年'+d.old.word+'，2027 年'+d.now.word
}
function draw(d) {
  const c=art.getContext('2d'),ink='#182e40',red='#c83823',teal='#0a6862',paper='#fffef6'
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  function text(t,x,y,size,col=ink,weight=650,font='Arial,"PingFang SC","Microsoft YaHei",sans-serif',align='center') {
    c.font=weight+' '+size+'px '+font
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)
  }
  fill(0,0,1200,1300,paper)
  fill(0,0,1200,248,red)
  for(let i=0;i<30;i++){
    fill(0,20+i*7,1200,1,'#f68c6c23')
  }
  text('2027',77,155,112,paper,780,undefined,'left')
  fill(390,109,4,87,'#ffffffa0')
  text(d.month+' 月',444,152,83,paper,650,undefined,'left')
  text('星期'+d.week,1118,154,77,paper,670,undefined,'right')
  c.save()
  // Centre visible numerals, including the sidebearing on a 1.
  c.font='bold 685px Arial, sans-serif'
  c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle=ink
  const str=String(d.day),m=c.measureText(str)
  const ht=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft
  c.translate(540,565);c.scale(Math.min(720/w,1.22),514/ht)
  c.fillText(str,-w/2+m.actualBoundingBoxLeft,m.actualBoundingBoxAscent-ht/2)
  c.restore()
  const stamp=d.now.off?teal:red
  c.save();c.translate(963,715);c.rotate(-.187)
  c.strokeStyle=stamp;c.lineWidth=13;c.fillStyle=paper
  c.beginPath();c.ellipse(0,0,133,132,0,0,Math.PI*2);c.fill();c.stroke()
  c.beginPath();c.arc(0,0,114,0,Math.PI*2);c.lineWidth=3.8;c.stroke()
  text(d.now.off?'休':'班',0,7,145,stamp,900,'"Songti SC","STSong","Noto Serif CJK SC",serif')
  c.restore()
  for(let i=65;i<1140;i+=28)fill(i,889,16,4,'#9ba199')
  for(const [x,y,v] of [[299,2021,d.old],[901,2027,d.now]]){
    text(y+' 年',x,969,51,'#5d686b',570)
    text(v.word,x,1078,v.word.length>3?76:87,v.off?teal:ink,780)
  }
  c.strokeStyle='#677379';c.lineWidth=7;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(550,1025);c.lineTo(650,1025);c.lineTo(622,997);c.moveTo(650,1025);c.lineTo(622,1053);c.stroke()
  fill(0,1164,1200,136,'#f4f0e4')
  text('313 周后',64,1234,46,ink,750,undefined,'left')
  text('周末双休 · 按两年放假通知调休',1136,1234,42,'#344c54',500,undefined,'right')
}
function changeTo(d,focus=false){
  if(!d)return
  const turning=sel&&sel!==d, hash='#d'+key(d)
  // Keep the homepage and section links intact on the first render.
  if(sel&&location.hash!==hash){
    try{history.replaceState(null,'',hash)}catch{}
  }
  if(location.hash===hash)document.title='2027年'+d.month+'月'+d.day+'日 · '+d.now.word+' | 313 周后'
  sel=d;visibleMonth=d.month
  draw(d)
  $('#invite').href='again.html#d'+key(d)
  if(turning){
    const leaf=$('#leaf')
    leaf.classList.remove('turn')
    void leaf.offsetWidth
    leaf.classList.add('turn')
  }
  $('#summary').textContent=statusText(d)
  $$('.links button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===d.id)))
  renderGrid()
  if(focus)grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
}
function renderGrid(){
  const m=visibleMonth,dates=alm.days.filter(d=>d.month===m)
  months.value=String(m)
  $('#caption').textContent='2027 年 '+m+' 月'
  $('#prev').disabled=m===1;$('#next').disabled=m===12
  grid.replaceChildren()
  for(const d of dates){
    const el=document.createElement('button')
    if(d.day===1)el.style.gridColumnStart=String((d.dow||7))
    el.className=d.now.off?'weekend':''
    el.textContent=d.day
    el.setAttribute('aria-label',statusText(d)+(d.changed?'，班休有变':''))
    el.setAttribute('aria-pressed',String(d.id===sel.id))
    el.dataset.id=d.id
    if(d.now.mark){
      const mark=document.createElement('i')
      mark.className='m '+(d.now.off?'rest':'work')
      mark.textContent=d.now.mark;el.append(mark)
    }
    if(d.changed){
      const dot=document.createElement('i');dot.className='dot';el.append(dot)
    }
    el.tabIndex=d.id===sel.id?0:-1
    el.onclick=e=>{
      changeTo(d,e.detail===0)
      if(e.detail && matchMedia('(max-width:740px)').matches && $('#leaf').getBoundingClientRect().top<0)
        $('#desk').scrollIntoView({block:'start'})
    }
    grid.append(el)
  }
  const count=dates.filter(d=>d.changed).length
  $('#hint').textContent=count?'这个月有 '+count+' 天不同':'这个月的班休相同'
}
function switchMonth(m){
  const dates=alm.days.filter(x=>x.month===m)
  if(!dates.length)return
  changeTo(dates[Math.min(sel.day,dates.length)-1])
}
function addLinks(){
  for(const d of alm.flips){
    const button=document.createElement('button')
    button.value=d.id
    button.innerHTML='<span>'+d.month+'月'+d.day+'日</span><small>周'+d.week+'</small>'
    button.setAttribute('aria-label',statusText(d))
    button.onclick=()=>{changeTo(d);$('#desk').scrollIntoView({block:'start'});$('#saveDay').focus({preventScroll:true})}
    $(d.now.off?'#toRest':'#toWork').append(button)
  }
}
for(let m=1;m<=12;m++)months.add(new Option('2027 年 '+m+' 月',m))
months.onchange=()=>switchMonth(+months.value)
$('#prev').onclick=()=>switchMonth(visibleMonth-1)
$('#next').onclick=()=>switchMonth(visibleMonth+1)
$('#change').onclick=()=>{changeTo(alm.flips.find(x=>x.id>sel.id)||alm.flips[0]);if(matchMedia('(max-width:740px)').matches)$('#desk').scrollIntoView({block:'start'})}
grid.addEventListener('keydown',e=>{
 const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
 if(!move)return
 e.preventDefault()
 const next=alm.days[alm.days.indexOf(sel)+move]
 if(next)changeTo(next,true)
})
function notify(t){
 const msg=$('#notice');clearTimeout(timer);msg.textContent=t;msg.hidden=false
 timer=setTimeout(()=>msg.hidden=true,3100)
}
$('#saveDay').onclick=()=>{
 const url=art.toDataURL('image/png')
 const link=$('#downloadCard')
 link.href=url
 link.download='313weeks-2027-'+key(sel)+'.png'
 $('#png').src=url
 $('#preview').showModal()
}
$('#copyDay').onclick=async()=>{
 const base=location.protocol==='file:'?'https://vanilla99.github.io/313weeks/':location.href.split('#')[0]
 const day=sel
 const url=base+'#d'+key(day)
 try{await navigator.clipboard.writeText(url);notify('已复制 '+day.month+' 月 '+day.day+' 日的链接')}
 catch{window.prompt('复制这一天的链接',url)}
}
window.addEventListener('hashchange',()=>{
 const day=pickDate()
 if(day){changeTo(day);$('#desk').scrollIntoView({block:'start'})}
 else document.title=homeTitle
})
addLinks()
const incoming=pickDate()
changeTo(incoming||alm.find(214))
if(incoming)$('#desk').scrollIntoView({behavior:'instant'})
else if(['#compare','#paper','#source'].includes(location.hash)){
  $(location.hash).scrollIntoView({behavior:'instant'})
}
for(const a of $$('.workdays a')){
  a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    changeTo(alm.find(Number(a.hash.slice(2))))
    $('#desk').scrollIntoView({block:'start'})
    $('#saveDay').focus({preventScroll:true})
  })
}
