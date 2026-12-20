// A small motion sequencer. The timeline stores only material parameters.
'use strict'
const { createFibril, RippleTrack, renderClip, palettes }=Fibril
const $=s=>document.querySelector(s)
const duration=8
const brushes={
  Drop:{radius:.61,height:.55,roughness:.083,rate:1.12,teeth:62},
  Crown:{radius:.85,height:.89,roughness:1.1,rate:1.27,teeth:48},
  Curl:{radius:.76,height:.68,roughness:.22,rate:.97,spin:-.4,skew:.244,teeth:82},
  Swirl:{radius:.81,height:.76,roughness:.51,rate:.84,spin:1.97,skew:-.137,teeth:67},
}
const demo=[
  ['Curl',0,-.192,-.075], ['Drop',.318,.45,-.266], ['Drop',1.407,-.62,.037],
  ['Swirl',2.245,.116,.057], ['Crown',3.52,-.55,-.22],
  ['Drop',4.134,.53,.33], ['Curl',4.592,.14,-.23],
  ['Swirl',5.897,-.19,.2], ['Drop',6.984,.63,-.245],
].map(([shape,at,x,y])=>({...brushes[shape],at,x,y}))
const score=new RippleTrack(demo,duration)
const canvas=$('canvas'), timer=$('#time'), notes=$('#notes')
const material={preset:'rain',speed:1,time:.697,roll:10,elevation:43,drift:0,zoom:.934,
  target:.19,aperture:1.04,focus:-.04,density:.932,web:.73,
  glint:1.37,bloom:.51,palette:'ice'}
const fx=createFibril(canvas,{...material,ripples:score})
const stack=[]
const fmt=v=>Number(v.toFixed(7))
const phase=()=>fx.time%duration
let brush='Drop', playing=fx.playing, noticeId
function tell(s) {
  clearTimeout(noticeId)
  $('#notice').hidden=false
  $('#notice').textContent=s
  noticeId=setTimeout(()=>$('#notice').hidden=true,2500)
}

function saveState() {
  stack.push({events:score.events,palette:material.palette,speed:material.speed})
  if(stack.length>48)stack.shift()
}
function restore(events) {
  score.clear()
  for (const cue of events)score.add(cue)
}
function refresh() {
  $('#undo').disabled=stack.length===0
  $('#clear').disabled=!score.events.length
  $('#count').value=String(score.events.length).padStart(2,'0')+' / 32'
  $('#seconds').value=duration/material.speed
  for(const swatch of document.querySelectorAll('[data-color]')) {
    swatch.setAttribute('aria-pressed',String(swatch.dataset.color===material.palette))
  }
  document.documentElement.style.setProperty('--accent',palettes[material.palette][2])
  for(const label of document.querySelectorAll('#grid span')){
    label.textContent=(Number(label.dataset.second)/material.speed)+'s'
  }
  renderNotes()
  fx.set({speed:material.speed,palette:material.palette})
}

function tap(u,v) {
  if(score.events.length>=32) { tell('32 waves recorded. Delete a beat to free up a space.');return }
  saveState()
  const event=score.tap(fx,u,v,brushes[brush])
  if(!playing)fx.seek(event.at+.58/event.rate)
  $('#tip').textContent='Drag beats below to change the timing'
  refresh()
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return
  const b=canvas.getBoundingClientRect()
  tap((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
}
canvas.onkeydown=e=>{
  if(e.key==='Enter'||e.code==='Space'){e.preventDefault();tap(.5,.5)}
}

function paintPlay() {
  $('#play').setAttribute('aria-label',playing?'Pause':'Play')
  $('#play path').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5Z':'M6 3l15 9L6 21Z')
}
function play(next) {
  playing=next
  if(playing)fx.play()
  else fx.pause()
  paintPlay()
}
$('#play').onclick=()=>play(!playing)
$('#clear').onclick=()=>{
  saveState()
  score.clear()
  $('#tip').textContent='Tap the surface to add a wave'
  refresh()
}
$('#undo').onclick=()=>{
  const s=stack.pop()
  if(!s)return
  restore(s.events)
  material.palette=s.palette
  material.speed=s.speed
  refresh()
}
$('#reset').onclick=()=>{
  saveState()
  restore(demo)
  Object.assign(material,{palette:'ice',speed:1})
  fx.seek(material.time)
  refresh()
  tell('Demo restored')
}
$('#seconds').onchange=e=>{
  saveState()
  material.speed=duration/Number(e.target.value)
  refresh()
}
for (const button of document.querySelectorAll('[data-shape]')){
  button.onclick=()=>{
    brush=button.dataset.shape
    for (const b of document.querySelectorAll('[data-shape]'))b.setAttribute('aria-pressed',String(b===button))
    $('#tip').textContent='Tap the surface to add a '+brush.toLowerCase()
  }
}
for (const key of ['ice','ultraviolet','nacre','kelp','pearl']){
  const swatch=document.createElement('button')
  const [root,base,tip]=palettes[key]
  swatch.style.cssText='--root:'+root+';--base:'+base+';--tip:'+tip
  swatch.dataset.color=key
  swatch.title=key[0].toUpperCase()+key.slice(1)
  swatch.setAttribute('aria-label',swatch.title)
  swatch.onclick=()=>{
    if(material.palette===key)return
    saveState()
    material.palette=key
    refresh()
  }
  $('.swatches').append(swatch)
}

for(let i=0;i<=32;i++){
  const tick=document.createElement('i')
  if(i%4===0){
    tick.className='long'
    tick.innerHTML='<span data-second="'+i/4+'"></span>'
  }
  $('#grid').append(tick)
}
function retime(index,at) {
  const cue=score.events[index]
  const next={...cue,at:(at+duration)%duration}
  restore(score.events.map((v,i)=>i===index?next:v))
  fx.seek(next.at+.58/next.rate)
  if(notes.children[index])place(notes.children[index],next,index)
}
function place(node,cue,index) {
  const key=Object.keys(brushes).find(name=>brushes[name].teeth===cue.teeth)
  const label=key+' '+(index+1)+' at '+(cue.at/material.speed).toFixed(2)+' s'
  node.title=label+' · Drag or use arrow keys to retime. Double-click or press Delete to remove.'
  node.setAttribute('aria-label',node.title)
  node.style.left=(100*cue.at/duration)+'%'
  node.style.setProperty('--length',(9+cue.height*24)+'px')
}
function renderNotes() {
  notes.replaceChildren(...score.events.map((cue,index)=>{
    const node=document.createElement('button')
    place(node,cue,index)
    let start,dragging
    const erase=()=>{
      saveState()
      score.remove(index)
      refresh()
    }
    node.ondblclick=erase
    node.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return
      start=e.clientX
      dragging=false
      node.setPointerCapture(e.pointerId)
    }
    node.onpointermove=e=>{
      if(start===undefined || !node.hasPointerCapture(e.pointerId))return
      if(!dragging && Math.abs(start-e.clientX)<3)return
      if(!dragging){
        saveState()
        dragging=true
        if(playing)fx.pause()
      }
      const box=notes.getBoundingClientRect()
      const value=duration*Math.max(0,Math.min(.9999,(e.clientX-box.left)/box.width))
      retime(index,e.shiftKey?Math.round(value*4)/4:value)
    }
    node.onlostpointercapture=()=>{
      if(start===undefined)return
      if(!dragging && score.events[index])fx.seek(score.events[index].at+(playing?0:.63/score.events[index].rate))
      if(dragging && playing)fx.play()
      start=undefined
      $('#undo').disabled=!stack.length
    }
    node.onkeydown=e=>{
      const step=e.shiftKey ? .25 : .05
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault()
        saveState()
        retime(index,score.events[index].at+step*(e.key==='ArrowLeft'?-1:1))
        $('#undo').disabled=false
      } else if(e.key==='Delete'||e.key==='Backspace'){
        e.preventDefault()
        erase()
      } else if(e.key==='Enter'||e.code==='Space'){
        e.preventDefault()
        fx.seek(score.events[index].at+(playing?0:.63/score.events[index].rate))
      }
    }
    return node
  }))
}
let scrubbing=false
timer.onpointerdown=e=>{
  scrubbing=true
  timer.setPointerCapture(e.pointerId)
  if(playing)fx.pause()
}
timer.onlostpointercapture=()=>{scrubbing=false;if(playing)fx.play()}
timer.oninput=()=>fx.seek(timer.valueAsNumber)
timer.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    fx.seek((phase()+(e.key==='ArrowLeft'?-.05:.05)+duration)%duration)
  }
}
function update(){
  const now=phase()
  if(!scrubbing)timer.value=now
  const stamp=(now/material.speed).toFixed(2)+' s'
  timer.setAttribute('aria-valuetext',stamp)
  $('#stamp').textContent=stamp
  $('#needle').style.left=(100*now/duration)+'%'
  score.events.forEach(({at},i)=>notes.children[i]?.toggleAttribute('data-current',(now-at+duration)%duration<.24))
  requestAnimationFrame(update)
}
addEventListener('keydown',e=>{
  if($('dialog').open)return
  if(e.code==='Space' && !e.target.closest('canvas,button,input,select')){
    e.preventDefault()
    play(!playing)
  } else if(e.key==='z' && (e.ctrlKey || e.metaKey)){
    e.preventDefault()
    $('#undo').click()
  }
})
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>play(!e.matches))

const dialog=$('dialog')
let job
function download(file,name) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file)
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function js() {
  const cueList=score.events.map(cue=>'  '+JSON.stringify(cue,(_k,v)=>typeof v==='number'?fmt(v):v))
  const options=JSON.stringify({...material,time:0},null,2)
  return 'const canvas = document.querySelector("canvas")\n'+
    'const ripples = new RippleTrack([\n'+cueList.join(',\n')+'\n], 8)\n'+
    'const fx = createFibril(canvas, {\n  ripples,\n'+options.slice(2)+')'
}

function openDialog(code) {
  fx.pause()
  $('#heading').textContent=code?'Your wave loop':'Export MP4'
  $('#source').hidden=!code
  $('#encoder').hidden=code
  $('#copy').textContent='Copy JS'
  $('code').textContent="import { createFibril, RippleTrack } from 'fibril-motion'\n\n"+js()+
    '\n\n// Dispose of the scene with fx.destroy() on unmount.'
  const size=canvas.width/canvas.height
  $('#size').value=size>1.24?'1920,1080':size<.84?'1080,1920':'1080,1080'
  $('#length').textContent='One silent '+duration/material.speed+'-second loop. Match the canvas shape to keep the framing.'
  const supported=typeof VideoEncoder==='function' && typeof VideoFrame==='function'
  $('#result').textContent=supported?'':'An H.264 encoder is required. Try desktop Chrome or Edge.'
  $('#render').disabled=!supported
  dialog.showModal()
}
$('#code').onclick=()=>openDialog(true)
$('#export').onclick=()=>openDialog(false)
$('#close').onclick=$('#cancel').onclick=()=>dialog.close()
dialog.onclose=()=>{
  job?.abort()
  if(playing)fx.play()
}
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('code').textContent)
    $('#copy').textContent='Copied'
  }catch {
    const r=document.createRange()
    r.selectNodeContents($('code'))
    getSelection().removeAllRanges()
    getSelection().addRange(r)
    $('#copy').textContent='Use Ctrl / ⌘ C'
  }
}
$('#html').onclick=async()=>{
  try {
    const first=document.scripts[0]
    const lib=first.src?await (await fetch(first.src)).text():first.textContent
    if(!lib.includes('MIT License'))throw Error('Library unavailable')
    const end='</'+'script>'
    const page='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>Wave loop</title><style>body{background:black;margin:0}canvas{display:block;width:100%;height:100dvh}button{position:fixed;right:20px;bottom:20px;border:1px solid #ffffff60;border-radius:24px;background:#111b;color:white;padding:9px 18px;cursor:pointer}</style>'+
      '<canvas aria-label="A looping arrangement of waves"></canvas><button>Play</button><script>'+lib+end+
      '<script>const {createFibril,RippleTrack}=Fibril\n'+js()+
      '\nconst button=document.querySelector("button")\n'+
      'function label(){button.textContent=fx.playing?"Pause":"Play"}\n'+
      'button.onclick=()=>{fx.playing?fx.pause():fx.play();label()}\n'+
      'matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",label);label()\n'+end+'</html>'
    download(new Blob([page],{type:'text/html'}),'Ripple-Loop.html')
  } catch {
    $('dialog section p').textContent='Use the built Ripple Score HTML file to include the Fibril library offline.'
  }
}
$('#encoder').onsubmit=async e=>{
  e.preventDefault()
  if(job)return
  const [width,height]=$('#size').value.split(',').map(Number)
  const seconds=duration/material.speed, fps=Number($('#fps').value)
  const progress=$('progress')
  const status=$('#result')
  job=new AbortController()
  for(const el of document.querySelectorAll('#encoder select,#render'))el.disabled=true
  progress.hidden=false
  progress.value=0
  try{
    const blob=await renderClip({...material,time:0,ripples:score,quality:'high'},
      {width,height,seconds,fps,signal:job.signal,onProgress:p=>{
        progress.value=p
        status.textContent='Rendering '+Math.round(p*100)+'%'
      }})
    if(job.signal.aborted)return
    download(blob,'Ripple-Loop-'+width+'x'+height+'.mp4')
    dialog.close()
    tell('MP4 saved')
  }catch(error){
    if(!job.signal.aborted)status.textContent=error.message
  }finally{
    progress.hidden=true
    for(const el of document.querySelectorAll('#encoder select,#render'))el.disabled=false
    job=undefined
  }
}
paintPlay()
refresh()
update()
