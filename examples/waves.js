// Both canvases render from one frame clock. Time is in seconds of playback.
const $ = id => document.getElementById(id)
const chapters = [
  ['Spring', 8, 34, 'The ring opens', 'Use Wipe to uncover the web below the bright rim. Switch the left view to High pressure for a tighter column with a luminous far wall.'],
  ['Breaker', 8, 54, 'Bend the surface', 'Choose No coupling on the left. Raise Coupling to pull the web into the trough on the right, then drag the divider across the wave.'],
  ['Gyre', 10, 90, 'Follow the spiral', 'Choose Crest only. Lower Beading to turn broken highlights into long, continuous threads. Change Turbulence to loosen the edge.'],
  ['Undertow', 12, 337, 'Light the fold', 'Scrub through one complete loop. Raise Backlight to brighten the strands on the far side of the fold. Use Web only to see the anchors underneath.'],
]
const fps=60, scrub=$('scrub'), view=$('view')
const leftLabels = { web:'Web only', crest:'Crest only', bare:'No coupling' }
const names = { backlight:'Backlight', beading:'Beading', coupling:'Coupling', turbulence:'Turbulence' }
const quality = matchMedia('(max-width: 706px)').matches ? 'balanced' : 'high'
const baseOptions = { autoplay:false, maxPixels:1670000, quality }
let section=0, frame=0, playing=false, id=0, clock=0, origin=0
let settings={}
const sample=()=>chapters[section]
const preset=()=>sample()[0].toLowerCase()
const lengthInFrames=()=>sample()[1]*fps
const time=()=>frame/fps*Fibril.presets[preset()].speed
const progress = (element,value) => element.style.setProperty('--progress',value+'%')
const fx = Fibril.createFibril($('live'),{...baseOptions,preset:preset()})
const base = Fibril.createFibril($('base'),{...baseOptions,preset:preset(),crest:0})

function draw(n) {
  frame=Math.min(lengthInFrames()-1,Math.max(0,n))
  scrub.value=String(frame)
  const pos=100*frame/(lengthInFrames()-1)
  progress(scrub,pos)
  progress(scrub.parentElement,pos)
  $('elapsed').value=(frame/fps).toFixed(3)+' s'
  $('count').textContent='f'+String(frame).padStart(3,'0')
  fx.seek(time())
  base.seek(time())
}

function model() {
  const spring = preset()==='spring'
  leftLabels.bare = spring?'High pressure':'No coupling'
  view.querySelector('[value=bare]').textContent=leftLabels.bare
  $('left-title').textContent=leftLabels[view.value]
  fx.set({preset:preset(), ...settings})
  if (base) {
    const change = view.value==='web' ? {crest:0} : view.value==='crest' ? {web:0} : spring ?
      {pattern:'plume',roll:17,elevation:20.1,zoom:1.032,target:.209,density:.716,fray:.397,
       glint:1.47,silk:1.32,beading:.94,turbulence:.17,drift:.172,aperture:2.178,focus:-.145,
       coupling:1,backlight:1} : {coupling:0}
    base.set({preset:preset(), ...settings, ...change})
  }
}
function tune() {
  settings={}
  const presetSettings=Fibril.presets[preset()]
  for (const key of Object.keys(names)) {
    const slider=$(key)
    const n=presetSettings[key]
    slider.value=String(n)
    progress(slider,100*n/Number(slider.max))
    $(key+'-out').value=n.toFixed(2)
  }
  model()
}
for (const [key,label] of Object.entries(names)) {
  const row=document.createElement('label')
  row.htmlFor=key
  row.innerHTML='<span>'+label+'</span><input id="'+key+'" type="range" min="0" max="'+(key==='turbulence'?'1.2':'1')+'" step=".001"><output id="'+key+'-out" for="'+key+'"></output>'
  $('params').append(row)
  $(key).oninput=e=>{
    const v=e.target.valueAsNumber
    settings[key]=v
    progress(e.target,100*v/Number(e.target.max))
    $(key+'-out').value=v.toFixed(2)
    model()
  }
}
function chapter(i) {
  pause()
  section=i
  const [title,seconds,initial,topic,caption]=sample()
  $('right-title').textContent='Fibril / '+title
  $('material').textContent=title+' controls'
  $('marker').textContent=title+'  /  '+seconds+' s'
  $('topic').textContent=topic
  $('caption').textContent=caption
  $('guide').replaceChildren(...Array.from({length:seconds-1},(_,j)=>{
    const marker=document.createElement('i')
    marker.style.left=100*(j+1)/seconds+'%'
    return marker
  }))
  for (const [j,button] of [...$('chapters').children].entries()) button.setAttribute('aria-pressed',String(j===i))
  scrub.max=lengthInFrames()-1
  tune()
  draw(initial)
}
for(const [i,[label]] of chapters.entries()) {
  const button=document.createElement('button')
  button.textContent=label
  button.addEventListener('click',()=>chapter(i))
  $('chapters').append(button)
}

function pause() {
  playing=false
  cancelAnimationFrame(id)
  $('play').setAttribute('aria-label','Play')
}
function animation(now) {
  if (!playing) return
  const delta=(now-clock)*fps*.001*Number($('rate').value)
  const n=Math.floor(origin+Math.max(0,delta))%lengthInFrames()
  if (n!==frame) draw(n)
  id=requestAnimationFrame(animation)
}
function play() {
  pause()
  playing=true
  origin=frame
  clock=performance.now()
  $('play').setAttribute('aria-label','Pause')
  id=requestAnimationFrame(animation)
}
function step(delta) {
  pause()
  const end=lengthInFrames()
  draw((frame+delta+end)%end)
}
$('play').onclick=()=>playing?pause():play()
$('next').onclick=()=>step(1)
$('prev').onclick=()=>step(-1)
$('rate').onchange=()=>{ if(playing) play() }
scrub.oninput=()=>{pause();draw(scrub.valueAsNumber)}
$('wipe').onclick=()=>{
  const on=$('pair').classList.toggle('wipe')
  $('split').hidden=!on
  $('wipe').setAttribute('aria-pressed',String(on))
}
$('wipe-position').oninput=e=>$('pair').style.setProperty('--x',e.target.value+'%')
$('reset').onclick=tune
view.onchange=()=>{pause();model();draw(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('keydown',e=>{
  if (e.metaKey || e.altKey || e.ctrlKey || e.target.matches('select,input'))return
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault()
    step(e.key==='ArrowRight'?1:-1)
  }
  if (e.code==='Space' && !e.target.matches('button') && !e.repeat) {
    e.preventDefault()
    $('play').click()
  }
})
window.addEventListener('pagehide',e=>{
  pause()
  if (e.persisted) return
  base.destroy()
  fx.destroy()
})
chapter(section)
