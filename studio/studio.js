// This script runs unchanged in the development page and in the offline bundle.
;(() => {
'use strict'
const $ = (s, root=document) => root.querySelector(s)
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s))
const { createFibril, presets, palettes, outline, morph, resolveMaterial } = Fibril
const posters = {}
const paths = {
  wave:'M2 13c3 0 3-5 5-5s3 8 5 8 3-11 5-11 2 8 5 8 M2 18c2 0 3-3 4-3m12 2c1 1 2 2 4 2',
  pen:'M4 20l1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z M15 5l4 4M4 20l-1 1M5 15l4 4',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book:'M12 20c-3-2-6-2-10-1V5c4-1 7-1 10 1 3-2 6-2 10-1v14c-4-1-7-1-10 1zM12 6v14',
  code:'M7 7l-5 5 5 5 M17 7l5 5-5 5M14 4l-4 16',
  video:'M4 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M16 10l6-4v12l-6-4z',
  camera:'M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  contract:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  pause:'M6 4h3v16H6zM15 4h3v16h-3z', play:'M6 4l13 8-13 8z',
  restart:'M4 4v16M19 5L8 12l11 7z',
  pulse:'M2 12h5L10 3l4 18 3-9h5',
  shuffle:'M3 6h2q3 0 5 4l3 5q2 3 5 3h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m4-6q2-3 5-3h3m-3-3 3 3-3 3',
  reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
  edit:'M4 20l4-1L20 7a2 2 0 0 0 0-3 2 2 0 0 0-3 0L5 16zM15 6l3 3',
  pointer:'M4 3l16 8-7 2-3 7zM14 14l6 6',
  down:'M6 9l6 6 6-6', close:'M6 6l12 12M18 6L6 18',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  check:'M4 12l5 5L20 6',
}
function icon(name) {
  return '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"'+
    (name==='pause'||name==='play' ? ' fill="currentColor"' : '')+' /></svg>'
}
$$('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
$('.mark').innerHTML = Array.from({length:10},(_,i)=>{
  const a = i / 9
  return '<path d="M'+(2+6*a)+' '+(21+14*a)+' C'+(11+12*a)+' '+(19+18*a)+
    ' '+(12+10*a)+' '+(2+8*a)+' '+(29+11*a)+' '+(6+14*a)+'"/>'
}).join('')

const studies = Object.keys(presets)
let collection=2
const choices=()=>mode==='draw'?Object.keys(shapes):studies.slice(collection*6,collection*6+6)
const shapes = {
  infinity:'M50 50 C33 23 6 21 6 50 S33 77 50 50 S94 21 94 50 S67 77 50 50 Z',
  ripple:'M3 51 C18 51 12 20 25 36 S34 82 48 51 S58 20 71 45 S82 69 97 49',
  blossom:'M50 39 C33 -2 12 25 39 45 C-5 37 4 71 40 57 C11 90 47 99 50 63 C53 99 89 90 60 57 C96 71 105 37 61 45 C88 25 67 -2 50 39 Z',
  heart:'M50 82 C38 71 15 58 15 39 C15 18 39 13 50 32 C61 13 85 18 85 39 C85 58 62 71 50 82 Z',
  halo:'M50 18 A32 32 0 1 1 49.99 18 Z',
  spark:'M50 11 C56 39 61 44 90 50 C61 56 56 61 50 89 C44 61 39 56 10 50 C39 44 44 39 50 11 Z',
}
const capitalize = text=>text.charAt(0).toUpperCase()+text.slice(1)
const pad = n=>String(n).padStart(2,'0')
const art = $('#art'), pen = $('#pen'), stage = $('#stage')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const edit = {size:1.32,width:.18,curl:.27,flutter:.61}
const drawDefault = {
  pattern:'still', palette:'ice', web:0, drift:0, roll:0, elevation:83, aperture:.4,
  zoom:1, target:.16, fray:.7, speed:.82, turbulence:.34, density:1.3, bloom:.65,
}
const studio = { id:'undertow', settings:resolveMaterial({preset:'undertow'}), time:5.62 }
const sketch = { destination:null, cycle:true, id:'infinity', settings:resolveMaterial(drawDefault), time:0, source:shapes.infinity, options:{...edit} }
let mode='studio', state=studio, fx, playing=!reduce.matches, brush, components
let noticeTimer, immersiveTimer, scrubStart=0, dragging=false, resume=false
// Store the two source paths, never the interpolated samples, for lossless export.
const animateBlend=(u,t)=>.5-.5*Math.cos(1.83*t-.48*Math.sin(Math.PI*2*u))
function buildBrush() {
  const a=outline(sketch.source,sketch.options)
  if(!sketch.destination)return a
  const b=outline(sketch.destination.source,sketch.options)
  return morph(a,b,sketch.cycle?animateBlend:undefined)
}
function syncDestination() {
  const d=sketch.destination
  const select=$('#destination')
  const list=[['','Off'],...Object.keys(shapes).map(k=>[k,capitalize(k)])]
  if(d && !shapes[d.id]) list.push([d.id,capitalize(d.id)])
  list.push(['capture','Keep current shape'])
  select.replaceChildren(...list.map(([k,v])=>new Option(v,k)))
  select.value=d?.id || ''
  $('#auto').checked=sketch.cycle
  $('#blend').hidden=!d
  $('#mix').hidden=sketch.cycle
  const slider=$('#blend-level')
  slider.value=Math.round(sketch.settings.value*100)
  $('#blend-percent').value=slider.value+'%'
  percentage(slider)
}
function refreshBrush() {
  brush=buildBrush()
  syncDestination()
  caption()
  fx.render()
}
$('#destination').onchange=e=>{
  const id=e.target.value
  if(id==='capture') {
    sketch.destination={id:sketch.id,source:sketch.source}
    sketch.id=sketch.id==='infinity'?'heart':'infinity'
    sketch.source=shapes[sketch.id]
    notify('Destination saved. Choose or draw a starting shape.')
  } else if(!id) sketch.destination=null
  else if(shapes[id]) sketch.destination={id,source:shapes[id]}
  refreshBrush()
}
$('#auto').onchange=e=>{
  sketch.cycle=e.target.checked
  if(!sketch.cycle) {
    sketch.settings.value=Math.round(100*animateBlend(0,fx.time))/100
    fx.set({value:sketch.settings.value})
  }
  refreshBrush()
}
$('#blend-level').oninput=e=>{
  sketch.settings.value=e.target.valueAsNumber/100
  fx.set({value:sketch.settings.value})
  $('#blend-percent').value=e.target.value+'%'
  percentage(e.target)
}
$('#swap').onclick=()=>{
  const {id,source}=sketch
  Object.assign(sketch,sketch.destination)
  sketch.destination={id,source}
  if(!sketch.cycle) {
    sketch.settings.value=1-sketch.settings.value
    fx.set({value:sketch.settings.value})
  }
  refreshBrush()
}
function notify(message) {
  const el=$('#notice')
  el.textContent=message
  el.classList.add('on')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>el.classList.remove('on'),2300)
}
function percentage(input) {
  input.style.setProperty('--pct',100*(+input.value - +input.min)/(+input.max - +input.min)+'%')
}
function display() {
  if (!fx) return
  const label=playing?'pause':'play'
  $('#play').innerHTML=icon(label)
  $('#play').title=capitalize(label)+' (Space)'
  $('#play').setAttribute('aria-label',capitalize(label))
  $('#backend').textContent=fx.renderer==='webgl2'?'WebGL 2':'Canvas 2D'
}
function playback(on) {
  playing=on
  if (playing) fx.play()
  else fx.pause()
  display()
}
function updateClock() {
  if (fx && mode!=='components') {
    const t=fx.time
    const time=pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+'.'+Math.floor((t%1)*10)
    if ($('#elapsed').textContent!==time) $('#elapsed').textContent=time
    if (!dragging) {
      scrubStart=Math.floor(t/12)*12
      const track=$('#scrub')
      track.value=t-scrubStart
      track.setAttribute('aria-valuetext',time)
      percentage(track)
    }
    const size=art.width+' × '+art.height
    if ($('#dimensions').textContent!==size) $('#dimensions').textContent=size
  }
  requestAnimationFrame(updateClock)
}
function caption() {
  const items=mode==='draw'?Object.keys(shapes):studies
  const n=items.indexOf(state.id)
  $('#title').textContent=capitalize(state.id)
  $('#number').textContent=(mode==='draw'?'PATH':'MATERIAL')+'  '+(n<0?'· CUSTOM':pad(n+1)+' / '+pad(items.length))
  $$('.card').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.id===state.id)))
}
function bank() {
  const draw=mode==='draw'
  $('#bank-title').hidden=!draw
  $('.collection').hidden=draw
  for(const tab of $$('[data-bank]')) tab.setAttribute('aria-pressed',String(collection===+tab.dataset.bank))
  $('#morph-box').hidden=!draw
  if(draw)syncDestination()
  $('#interaction').hidden=draw
  $('#path-input').hidden=!draw
  $('#draw-tips').hidden=!draw
  pen.hidden=!draw
  $('#presets').innerHTML=choices().map((name,i)=>{
    const thumb = draw ? '<svg viewBox="0 0 100 100"><path d="'+shapes[name]+'"/></svg>' :
      '<img draggable="false" alt="" src="'+(posters[name] || 'posters/'+name+'.webp')+'">'
    return '<button class="card" data-id="'+name+'"><span class="thumb">'+thumb+'</span><span class="row">'+capitalize(name)+'<span class="id">'+pad(draw?i+1:1+studies.indexOf(name))+'</span></span></button>'
  }).join('')
  caption()
}
$('.collection').onclick=e=>{
  const tab=e.target.closest('[data-bank]')
  if(!tab || collection===+tab.dataset.bank)return
  collection=+tab.dataset.bank
  bank()
  pick(choices()[0])
}
function pick(id) {
  if (mode==='components') return
  state.id=id
  if (mode==='draw') {
    sketch.source=shapes[id]
    if (id==='spark') setPalette('copper')
    brush=buildBrush()
    fx.render()
  } else {
    state.settings=resolveMaterial({preset:id})
    if(playing) fx.transition(state.settings,.65)
    else fx.set(state.settings)
  }
  caption()
  syncControls()
  const selected=$('.card[aria-pressed=true]')
  if(selected && $('#presets').scrollWidth>$('#presets').clientWidth+1) {
    selected.scrollIntoView({inline:'center',block:'nearest',behavior:reduce.matches?'instant':'smooth'})
  }
}
$('#presets').addEventListener('click',e=>{
  const card=e.target.closest('button')
  if (card) pick(card.dataset.id)
})

const parameters = {
  amplitude:['Height',0,2,.01],speed:['Speed',0,2.5,.01],turbulence:['Turbulence',0,1.7,.01],
  tension:['Tension',0,1,.01],fray:['Fray',0,1.6,.01],density:['Density',.4,1.8,.01],beading:['Beading',0,1,.01],coupling:['Coupling',0,1,.01],
  bloom:['Bloom',0,1.6,.01],backlight:['Backlight',0,1,.01],aperture:['Aperture',0,2.5,.01],focus:['Focus',-1.8,1.8,.01],
  zoom:['Zoom',.5,2,.01],elevation:['Elevation',5,90,1],roll:['Roll',-90,90,1],orbit:['Orbit',-180,180,1],drift:['Drift',0,2,.01],
  scale:['Frequency',.4,2.5,.01],sweep:['Sweep',-2,2,.01],damping:['Damping',.1,12,.1],propagation:['Wave speed',.1,4,.05],
  web:['Web',0,2,.01],crest:['Crest',0,2,.01],glint:['Tips',0,3,.01],silk:['Threads',0,3,.01],value:['Signal level',0,1,.01],
  width:['Width',0,.45,.01],curl:['Curl',-.75,.75,.01],flutter:['Flutter',0,1.6,.01],size:['Size',.4,2.3,.01],
}
const ranges=new Map()
const codeFor = name=>['width','curl','size','flutter'].includes(name)?sketch.options:state.settings
function showSetting(name) {
  const pair=ranges.get(name)
  if (!pair) return
  const [range,box]=pair
  const n=codeFor(name)[name]
  range.value=n
  percentage(range)
  box.value=n.toFixed(parameters[name][3]===1?0:2)
  if(name==='speed') $('#rate').textContent=(Math.round(n*100)/100)+'×'
}
function applyParameter(key,val) {
  const [,min,max]=parameters[key]
  const n=Math.max(min,Math.min(max,val))
  codeFor(key)[key]=n
  if (codeFor(key)===sketch.options) {
    brush=buildBrush()
    fx.render()
  } else fx.set(state.settings)
  showSetting(key)
}
function groupControls() {
  const groups=[
    ['Motion','speed','amplitude','turbulence','coupling','value'],
    ['Filaments','tension','fray','density','beading'],
    ['Optics','bloom','backlight','aperture','focus'],
    ['Camera','zoom','elevation','roll','orbit','drift'],
    ['Simulation','scale','sweep','damping','propagation'],
    ['Layers','web','crest','glint','silk'],
  ]
  if(mode==='draw') groups.unshift(['Outline','size','width','curl','flutter'])
  ranges.clear()
  $('#groups').innerHTML=''
  for(const [i,[title,...fields]] of groups.entries()) {
    const section=document.createElement('details')
    section.open=i<3
    section.innerHTML='<summary>'+title+icon('down')+'</summary>'
    fields.forEach(name=>{
      const [label,min,max,step]=parameters[name]
      const row=document.createElement('div')
      row.className='control'
      row.dataset.key=name
      const bounds=' min="'+min+'" max="'+max+'" step="'+step+'"'
      row.innerHTML='<div class="row"><label for="range-'+name+'">'+label+'</label><span class="readout"><input type="number" aria-label="'+label+' value"'+bounds+'></span></div><input type="range" id="range-'+name+'"'+bounds+'>'
      const range=$('input[type=range]',row), box=$('input[type=number]',row)
      ranges.set(name,[range,box])
      range.addEventListener('input',()=>applyParameter(name,range.valueAsNumber))
      range.addEventListener('dblclick',()=>applyParameter(name,mode==='studio'?presets[state.id][name]:(edit[name]??resolveMaterial(drawDefault)[name])))
      box.addEventListener('change',()=>Number.isFinite(box.valueAsNumber)?applyParameter(name,box.valueAsNumber):showSetting(name))
      box.addEventListener('keydown',e=>{if(e.key==='Enter') box.blur()})
      section.append(row)
    })
    $('#groups').append(section)
  }
  $('.scroll').scrollTop=0
}
function paletteOf(p) { return Array.isArray(p)?p:palettes[p] }
function updatePalette() {
  const p=state.settings.palette
  const colors=paletteOf(p)
  document.documentElement.style.setProperty('--tint',colors[2])
  $('#palette-name').textContent=Array.isArray(p)?'Custom':capitalize(p)
  $$('.swatch').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===p)))
  $$('#colors input').forEach((el,i)=>el.value=colors[i])
}
function syncControls() {
  ranges.forEach((_,k)=>showSetting(k))
  updatePalette()
  $('[data-key="coupling"]').hidden=mode==='draw'||studies.indexOf(state.id)<12
  const signal=$('[data-key="value"]')
  signal.hidden=mode==='draw'||!['signal','shell','crown','aurora'].includes(state.id)
  if(mode==='draw')syncDestination()
}
function setPalette(p,t=0) {
  state.settings.palette=p
  if(playing && t) fx.transition(state.settings,t)
  else fx.set(state.settings)
  updatePalette()
}
function buildPalette() {
  for(const name of ['ice','ultraviolet','nacre','copper','kelp','pearl']) {
    const [base,tint,peak]=palettes[name]
    const b=document.createElement('button')
    b.dataset.id=name
    b.className='swatch'
    b.title=capitalize(name)
    b.setAttribute('aria-label',capitalize(name))
    b.style.cssText='--base:'+base+';--tint:'+tint+';--peak:'+peak
    b.onclick=()=>setPalette(name,.32)
    $('#palette').append(b)
  }
  for(const [i,label] of ['Base','Light','Tip'].entries()) {
    const el=document.createElement('label')
    el.innerHTML=label+'<input type="color">'
    $('input',el).oninput=e=>{
      const colors=[...paletteOf(state.settings.palette)]
      colors[i]=e.target.value
      setPalette(colors)
    }
    $('#colors').append(el)
  }
  $('#edit-colors').onclick=()=>{
    const hide=$('#colors').hidden=!$('#colors').hidden
    $('#edit-colors').setAttribute('aria-expanded',String(!hide))
  }
}
function reset() {
  if(mode==='draw') {
    sketch.options={...edit}
    sketch.destination=null
    sketch.cycle=true
    brush=buildBrush()
    state.settings=resolveMaterial({...drawDefault,palette:state.id==='spark'?'copper':drawDefault.palette})
  } else state.settings=resolveMaterial({preset:state.id})
  fx.set(state.settings)
  syncControls()
}
function surprise() {
  const rand=(a,b)=>Math.round((a+Math.random()*(b-a))*100)/100
  const names=Object.keys(palettes).filter(p=>p!==state.settings.palette)
  const patch={palette:names[Math.floor(Math.random()*names.length)],seed:Math.floor(Math.random()*10000),fray:rand(.15,1.45),
    turbulence:rand(.13,1.17),bloom:rand(.22,.95),amplitude:rand(.6,1.3),tension:rand(.15,.86),
    speed:rand(.34,1.35),sweep:rand(.55,1.6),aperture:rand(.2,1.5)}
  if(mode==='studio') Object.assign(patch,{roll:Math.round(rand(-28,28)),zoom:rand(.78,1.16)})
  else {
    sketch.options.curl=rand(-.49,.59)
    sketch.options.width=rand(.08,.31)
    brush=buildBrush()
  }
  state.settings=resolveMaterial(patch,state.settings)
  if(playing) fx.transition(state.settings,.55)
  else fx.set(state.settings)
  syncControls()
}

function switchMode(next) {
  if(fx && mode===next) return
  if(fx) {state.time=fx.time;fx.pause()}
  if (components) components.suspend()
  $$('.top [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===next)))
  const componentsMode=next==='components'
  $('#workbench').hidden=componentsMode
  $('#component-screen').hidden=!componentsMode
  $('#inspector').hidden=componentsMode
  $('main').classList.toggle('gallery',componentsMode)
  mode=next
  if(componentsMode) {
    if (!components) components=mountExamples({open:showCode,icon,percentage})
    components.resume()
    return
  }
  state=mode==='draw'?sketch:studio
  if(fx) fx.destroy()
  if(mode==='draw') brush=buildBrush()
  fx=createFibril(art,{...state.settings,time:state.time,interactive:mode!=='draw',autoplay:playing,
    trace:mode==='draw'?(...args)=>brush(...args):undefined})
  if(playing && !fx.playing) fx.play()
  bank()
  groupControls()
  syncControls()
  display()
}
function applyPath(source,id) {
  const previous=sketch.source
  sketch.source=source
  try {brush=buildBrush()} catch(error){sketch.source=previous;throw error}
  sketch.id=id
  caption()
  fx.render()
}
const ink=pen.getContext('2d')
let points=[],stylus=null
function movePen(e) {
  const rect=pen.getBoundingClientRect()
  const p=[Math.round(e.clientX-rect.left),Math.round(e.clientY-rect.top)]
  const last=points[points.length-1]
  if(last && Math.hypot(last[0]-p[0],last[1]-p[1])<3) return
  points.push(p)
  ink.clearRect(0,0,pen.width,pen.height)
  ink.beginPath()
  for(const q of points) ink.lineTo(...q)
  ink.stroke()
}
pen.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0) return
  pen.width=pen.clientWidth
  pen.height=pen.clientHeight
  pen.setPointerCapture(e.pointerId)
  stylus=e.pointerId
  points=[]
  art.style.opacity='.27'
  ink.lineCap=ink.lineJoin='round'
  ink.strokeStyle=ink.shadowColor=paletteOf(sketch.settings.palette)[2]
  ink.shadowBlur=12
  ink.lineWidth=2
  movePen(e)
}
pen.onpointermove=e=>{if(e.pointerId===stylus)movePen(e)}
pen.onpointerup=pen.onpointercancel=e=>{
  if(e.pointerId!==stylus) return
  stylus=null
  art.style.opacity=''
  ink.clearRect(0,0,pen.width,pen.height)
  if (e.type==='pointerup' && points.length>=3) applyPath(points,'freehand')
  else if (e.type==='pointerup') notify('Draw a longer stroke')
}
$('#path-input').onclick=()=>{
  $('#path-status').textContent=''
  $('#svg-data').value=typeof sketch.source==='string'?sketch.source:''
  $('#path-modal').showModal()
  $('#svg-data').select()
}
$('#path-form').onsubmit=e=>{
  e.preventDefault()
  const path=$('#svg-data').value.trim()
  try {
    if(!/^[mM][MmZzLlHhVvCcSsQqTtAaEe0-9.,+\s-]+$/.test(path) || /[Mm]/.test(path.slice(1))) throw Error()
    applyPath(path,'imported')
    $('#path-modal').close()
  } catch { $('#path-status').textContent='Enter one continuous SVG path beginning with M.' }
}

const track=$('#scrub')
track.onpointerdown=()=>{
  dragging=true
  resume=playing
  playback(false)
}
track.oninput=()=>{
  fx.seek(scrubStart+track.valueAsNumber)
  percentage(track)
}
function finishScrub() {
  if (!dragging) return
  dragging=false
  if (resume) playback(true)
}
window.addEventListener('pointerup',finishScrub)
window.addEventListener('pointercancel',finishScrub)
$('#rate').onclick=()=>{
  const current=state.settings.speed
  applyParameter('speed',[.25,.5,.75,1,1.5,2].find(n=>n>current)??.25)
}
$('#play').onclick=()=>playback(!playing)
$('#restart').onclick=()=>fx.seek(0)
$('#pulse').onclick=()=>{
  fx.disturb(.5,.5,1.8,.31)
  if(!playing || state.settings.speed===0) fx.advance(.085)
}
function download(blob,name) {
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('#camera').onclick=async()=>{
  const time=fx.time
  try {
    download(await fx.snapshot(),'fibril-'+state.id+'-'+time.toFixed(2)+'.png')
    notify('Frame saved')
  } catch {notify('Could not capture this frame')}
}
const movieDialog=$('#movie-modal'), status=$('#movie-status'), progress=$('#movie-progress')
let recording
function lockExport(busy) {
  for(const el of $('#movie-form input,#movie-form select,#start-export'))el.disabled=busy
  progress.hidden=!busy
}
const duration=$('#duration'), cycle=$('#cycle')
const loopPeriod=()=>state.id==='spring'?6:12
const naturalDuration=()=>state.id==='spring'?8:12
function movieNote() {
  const fit=cycle.checked
  duration.min=fit?'3':'.5'
  const s=duration.valueAsNumber
  const rate=fit && s>=3 && s<=30?' One cycle at '+Number((loopPeriod()/s).toFixed(3))+'× speed.':fit?' Enter 3 to 30 seconds.':''
  $('#movie-note').textContent='Silent clip of '+capitalize(state.id)+' from '+fx.time.toFixed(2)+' s.'+rate+' Temporary pointer waves are excluded.'
}
duration.oninput=movieNote
cycle.onchange=()=>{
  if(cycle.checked && duration.valueAsNumber<3)duration.value=String(naturalDuration())
  movieNote()
}
$('#movie').onclick=()=>{
  if(recording)return
  const support=typeof VideoEncoder==='function' && typeof VideoFrame==='function'
  lockExport(false)
  progress.value=0
  status.textContent=support?'':'This browser needs WebCodecs with H.264 support. Try the offline studio in desktop Chrome or Edge.'
  $('#start-export').disabled=!support
  fx.pause()
  const periodic=state.id==='undertow'||state.id==='spring'
  $('#cycle-row').hidden=!periodic
  cycle.checked=periodic && state.settings.speed===loopPeriod()/naturalDuration()
  duration.value=cycle.checked?String(naturalDuration()):'4'
  movieNote()
  movieDialog.showModal()
}
movieDialog.addEventListener('close',()=>{
  recording?.abort()
  if(playing)fx.play()
})
$('#cancel-export').onclick=()=>movieDialog.close()
$('#movie-form').onsubmit=async e=>{
  e.preventDefault()
  if(recording)return
  const [width,height]=$('#size').value==='exact'?[art.width&~1,art.height&~1]:$('#size').value.split(',').map(Number)
  const fps=Number($('#fps').value),seconds=$('#duration').valueAsNumber
  const quality=$('#quality').value
  const options={...state.settings,quality,time:fx.time,trace:mode==='draw'?brush:undefined}
  if(cycle.checked) options.speed=loopPeriod()/seconds
  const name='fibril-'+state.id+'-'+width+'x'+height+'.mp4'
  const controller=recording=new AbortController()
  lockExport(true)
  status.textContent='Preparing '+(seconds*fps)+' frames…'
  try {
    const blob=await Fibril.renderClip(options,{
      width,height,seconds,fps,signal:controller.signal,
      onProgress:p=>{
        progress.value=Math.round(p*100)
        status.textContent='Rendering · '+progress.value+'%'
      },
    })
    if(controller.signal.aborted)return
    download(blob,name)
    movieDialog.close()
    notify('MP4 exported · '+(blob.size/1000000).toFixed(1)+' MB')
  } catch(error) {
    if(!controller.signal.aborted)status.textContent=error.message+' Try a smaller frame size or frame rate.'
  } finally {
    recording=null
    lockExport(false)
  }
}
function expanded() {return document.fullscreenElement===stage || stage.classList.contains('maximized')}
function reveal() {
  stage.classList.remove('immersive')
  clearTimeout(immersiveTimer)
  if(expanded()) immersiveTimer=setTimeout(()=>stage.classList.add('immersive'),2300)
}
function updateSize() {
  $('#expand').innerHTML=icon(expanded()?'contract':'expand')
  $('#expand').setAttribute('aria-label',expanded()?'Exit full screen':'Full screen')
  reveal()
}
async function toggleSize() {
  try {
    if(document.fullscreenElement===stage) await document.exitFullscreen()
    else if(stage.classList.contains('maximized')) stage.classList.remove('maximized')
    else await stage.requestFullscreen()
  } catch { stage.classList.toggle('maximized') }
  updateSize()
}
$('#expand').onclick=toggleSize
document.addEventListener('fullscreenchange',updateSize)
for(const e of ['pointermove','pointerdown','focusin']) stage.addEventListener(e,reveal)
$('.top nav').onclick=e=>{
  const b=e.target.closest('[data-mode]')
  if(b) switchMode(b.dataset.mode)
}
$('#guide').onclick=()=>$('#guide-modal').showModal()
$('#reset').onclick=reset
$('#random').onclick=surprise
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$$('dialog').forEach(d=>d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect()
  if(e.target===d && (e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()
}))
window.addEventListener('keydown',e=>{
  if($('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('input,select,textarea')) return
  if(mode==='components') return
  if(e.key==='Escape' && stage.classList.contains('maximized')) toggleSize()
  if(e.key===' ' && !e.target.matches('button, summary')) {e.preventDefault();playback(!playing)}
  if(e.key.toLowerCase()==='p') $('#pulse').click()
  if(e.key.toLowerCase()==='f') toggleSize()
  if(e.key.toLowerCase()==='r') surprise()
  if(/^[1-6]$/.test(e.key)) pick(choices()[Number(e.key)-1])
  reveal()
})
reduce.addEventListener('change',e=>{
  if(e.matches){playing=false;fx.pause()}
  if(components) components.setMotion(!e.matches)
  display()
})

let format='html', pendingCode, codeTitle
const jsTag = '<script src="./fibril.global.js"><'+'/script>'
const endScript = '<'+'/script>'
const indent = text=>text.split('\n').map(s=>'  '+s).join('\n')
const compact = v=>JSON.stringify(v).replace(/</g,'\\u003c')
function recipe() {
  const base=mode==='studio'?presets[state.id]:Fibril.defaults
  const patch=mode==='studio'?{preset:state.id}:{}
  for(const [k,v] of Object.entries(state.settings)) if(v!==base[k])patch[k]=v
  patch.interactive=true
  patch.time=Math.round(fx.time*1000)/1000
  const lines=Object.entries(patch).map(([key,val])=>key+': '+compact(val))
  const blend=mode==='draw' && sketch.destination
  const pathCode=source=>'outline('+compact(source)+', '+compact(sketch.options)+')'
  if(mode==='draw') {
    const start=pathCode(sketch.source)
    lines.push('trace: '+(blend?'morph(\n  '+start+',\n  '+pathCode(blend.source)+
      (sketch.cycle?',\n  '+animateBlend.toString():'')+'\n)':start))
  }
  const options='{\n'+indent(lines.join(',\n'))+',\n}'
  const imports=blend?'createFibril, morph, outline':mode==='draw'?'createFibril, outline':'createFibril'
  const markup='<canvas id="material" aria-hidden="true"></canvas>'
  const css='html, body { margin: 0; background: #000; }\n#material { display: block; width: 100%; height: 100dvh; }'
  const invoke='const canvas = document.getElementById("material")\nconst fx = createFibril(canvas, '+options+')'
  const react="import { useEffect, useRef } from 'react'\nimport { "+imports+" } from 'fibril-motion'\n\n"+
    'export default function Material() {\n  const ref = useRef<HTMLCanvasElement>(null)\n  useEffect(() => {\n    if (!ref.current) return\n'+
    indent(indent('const fx = createFibril(ref.current, '+options+')'))+'\n    return () => fx.destroy()\n  }, [])\n'+
    '  return <canvas ref={ref} aria-hidden="true"\n    style={{ display: "block", width: "100%", height: "100%" }} />\n}'
  return {markup, css, imports, invoke, react, name:state.id}
}
function documentText(source, library=jsTag) {
  const {markup,css,imports,invoke,name}=source
  const page='<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8">\n'+
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n'+
    '<title>Fibril · '+capitalize(name)+'</title>\n<style>\n'+css+'\n</style>\n</head>\n<body>\n'
  return page+markup+'\n'+library+'\n<script>\nconst { '+imports+' } = Fibril\n'+invoke+
    '\n'+endScript+'\n</body>\n</html>'
}
function showFormat(next) {
  format=next
  const {imports,invoke,react}=pendingCode
  const moduleText="import { "+imports+" } from 'fibril-motion'\n\n"+invoke+"\n\n// Call fx.destroy() when the view unmounts."
  const help={
    html:'Place fibril.global.js next to this HTML file, or download Standalone HTML to embed the library.',
    module:'Install the local package archive first. Use the canvas and styles from the HTML tab.',
    react:'This TypeScript component fills its parent. Give the parent a height and install the local package archive.',
  }
  $('#code-help').textContent=help[next]
  $('#snippet').textContent=next==='module'?moduleText:next==='react'?react:documentText(pendingCode)
  $('#snippet').parentElement.scrollTop=0
  $$('#formats button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===next)))
}
function showCode(source) {
  pendingCode=source || recipe()
  codeTitle='fibril-'+pendingCode.name
  $('#code-modal h2').textContent=capitalize(pendingCode.name)+' code'
  $('#formats [data-format="react"]').hidden=!pendingCode.react
  showFormat(!pendingCode.react&&format==='react'?'html':format)
  $('#code-modal').showModal()
}
$('#code').onclick=()=>mode==='components'?components.code():showCode()
$('#formats').onclick=e=>{if(e.target.dataset.format)showFormat(e.target.dataset.format)}
$('#copy').onclick=async()=>{
  const text=$('#snippet').textContent
  let ok=false
  try {await navigator.clipboard.writeText(text);ok=true}
  catch {
    const field=document.createElement('textarea')
    field.value=text
    $('#code-modal').append(field)
    field.select()
    ok=document.execCommand('copy')
    field.remove()
  }
  $('#copy').innerHTML=icon(ok?'check':'copy')+(ok?'Copied':'Select text')
  if (!ok) {
    const selection=window.getSelection(),range=document.createRange()
    range.selectNodeContents($('#snippet'))
    selection.removeAllRanges()
    selection.addRange(range)
  }
  setTimeout(()=>$('#copy').innerHTML=icon('copy')+'Copy',1800)
}
async function exportFile(html) {
  const source=pendingCode, filename=codeTitle
  try {
    const runtime=$('#runtime')
    const text=runtime.textContent.trim() || (await (await fetch(runtime.src)).text())
    if (!text.includes('Fibril')) throw Error()
    if(html) download(new Blob([documentText(source,'<script>\n'+text+'\n'+endScript)],{type:'text/html'}),filename+'.html')
    else download(new Blob([text],{type:'text/javascript'}),'fibril.global.js')
  } catch {$('#code-help').textContent='Open the self-contained Fibril Studio file to export the library offline.'}
}
$('#get-html').onclick=()=>exportFile(true)
$('#get-js').onclick=()=>exportFile(false)
buildPalette()
// A kit link can open a specific workspace or material without a server.
const initial=location.hash.slice(1)
if (initial==='ember') {
  studio.id='spring'
  studio.settings=resolveMaterial({preset:'spring',palette:['#70372c','#ff580d','#ffbf60']})
  studio.time=.442
} else if (studies.includes(initial)) {
  collection=Math.floor(studies.indexOf(initial)/6)
  studio.id=initial
  studio.settings=resolveMaterial({preset:initial})
  if(initial==='spring')studio.time=.465
}
switchMode(['components','draw'].includes(initial)?initial:'studio')
updateClock()
})()
