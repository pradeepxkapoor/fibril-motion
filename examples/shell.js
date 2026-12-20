// The album artwork and player share one transport. Only the visible material
// is animated. This demo never asks for microphone access.
;(() => {
  const $=s=>document.querySelector(s)
  const all=s=>Array.from(document.querySelectorAll(s))
  const song=$('#song'),player=$('#player'),seek=$('#seek')
  const prefer=matchMedia('(prefers-reduced-motion: reduce)')
  const art=Fibril.createFibril($('#bloom'),{
    preset:'shell',time:1.36,interactive:true,background:null,zoom:.973,
    aperture:.72,glint:1.37,autoplay:false,
  })
  const wave=Fibril.createFibril($('#signal'),{
    preset:'signal',time:.81,value:.31,background:null,autoplay:false,
    web:.34,aperture:.57,bloom:.71,silk:1.3,scale:1.18,zoom:.93,
  })
  let disposed=false,moving=!prefer.matches,starred=false
  let audioContext,analyser,bytes,frame,bass=0,mids=0,high=0
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  function drawTime() {
    const t=song.currentTime||0
    const end=Number.isFinite(song.duration)?song.duration:56
    seek.max=end
    seek.value=t
    seek.setAttribute('aria-valuetext',time(t)+' of '+time(end))
    seek.style.setProperty('--pct',100*t/end+'%')
    $('#elapsed').value=time(t)
  }
  function sample() {
    if(analyser && moving) {
      analyser.getByteFrequencyData(bytes)
      // Three bands drive three different features of the material.
      function level(hz1,hz2) {
        const k=analyser.fftSize/audioContext.sampleRate
        let first=Math.round(hz1*k),last=Math.round(hz2*k),sum=0
        for(let i=first;i<last;i++)sum+=bytes[i]**2
        return Math.min(1,Math.sqrt(sum/(last-first))/206)
      }
      bass=Math.max(bass*.84,level(28,152))
      mids=Math.max(mids*.77,level(310,2530))
      high=Math.max(high*.85,level(4100,9500))
      if(player.open)wave.set({
        value:bass,amplitude:.47+.67*bass,fray:.64+.72*mids,
        bloom:.64+.71*high,glint:.8+1.33*high,
      })
      else art.set({value:bass,glint:.98+high,sweep:.94+.16*mids})
    }
    drawTime()
    if(!song.paused && !document.hidden) frame=requestAnimationFrame(sample)
  }
  function refresh() {
    if(disposed)return
    cancelAnimationFrame(frame)
    const playing=!song.paused
    $('#toggle use').setAttribute('href',playing?'#pause':'#play')
    $('#toggle').setAttribute('aria-label',playing?'Pause':'Play')
    $('.playing').textContent=playing?'NOW PLAYING':song.ended?'FINISHED':'PAUSED'
    $('#open span').textContent=playing?'Pause track':song.ended?'Replay':'Play track'
    $('#open use').setAttribute('href',playing?'#pause':'#play')
    for(const el of all('.motion')) {
      el.setAttribute('aria-pressed',String(moving))
      el.querySelector('span').textContent=moving?'Motion on':'Motion off'
    }
    if(moving && !player.open)art.play()
    else art.pause()
    if(moving && player.open && playing)wave.play()
    else wave.pause()
    if(!document.hidden && playing)frame=requestAnimationFrame(sample)
    drawTime()
  }
  for(const el of all('.motion'))el.onclick=()=>{moving=!moving;refresh()}
  function favorite(value) {
    starred=value
    for(const el of all('.heart'))el.setAttribute('aria-pressed',String(value))
  }
  try {favorite(localStorage.getItem('sona:fibril:favorite')==='yes')} catch {}
  for(const el of all('.heart'))el.onclick=()=>{
    favorite(!starred)
    try {localStorage.setItem('sona:fibril:favorite',starred?'yes':'no')}catch{}
  }
  async function play() {
    $('#error').textContent=''
    try {
      // An unpacked file:// audio resource is not necessarily readable by Web
      // Audio. Serve the source on localhost or use the embedded release.
      if(!audioContext && typeof AudioContext!=='undefined' && !song.src.startsWith('file:')) {
        audioContext=new AudioContext()
        const source=audioContext.createMediaElementSource(song)
        analyser=audioContext.createAnalyser()
        analyser.fftSize=2048
        analyser.smoothingTimeConstant=.36
        analyser.minDecibels=-88
        analyser.maxDecibels=-8
        bytes=new Uint8Array(analyser.frequencyBinCount)
        source.connect(analyser)
        analyser.connect(audioContext.destination)
      }
      if(audioContext?.state==='suspended')await audioContext.resume()
      await song.play()
    }catch(error){
      $('#error').textContent='Playback could not start. '+error.message
      refresh()
    }
  }
  function toggle() {if(song.paused)play();else song.pause()}
  function show() {player.showModal();wave.resize();refresh()}
  $('#open').onclick=()=>{
    if(!song.paused)return song.pause()
    show()
    play()
  }
  $('#show').onclick=show
  $('#toggle').onclick=toggle
  $('#close').onclick=()=>player.close()
  player.addEventListener('close',refresh)
  player.addEventListener('click',e=>{
    const r=player.getBoundingClientRect()
    if(e.target===player && (e.clientX<r.left || e.clientY<r.top || e.clientX>r.right || e.clientY>r.bottom))player.close()
  })
  seek.oninput=()=>{song.currentTime=seek.valueAsNumber;drawTime()}
  $('#backward').onclick=()=>{song.currentTime=Math.max(0,song.currentTime-10);drawTime()}
  $('#forward').onclick=()=>{song.currentTime=Math.min(song.currentTime+10,song.duration||56);drawTime()}
  for(const name of ['play','pause','ended','loadedmetadata'])song.addEventListener(name,refresh)
  document.addEventListener('visibilitychange',refresh)
  prefer.addEventListener('change',e=>{moving=!e.matches;refresh()})
  document.addEventListener('keydown',e=>{
    if(!e.repeat && e.key===' ' && !e.target.matches('button,input')){e.preventDefault();toggle()}
  })
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return
    disposed=true
    song.pause()
    cancelAnimationFrame(frame)
    audioContext?.close()
    wave.destroy()
    art.destroy()
  })
  refresh()
})()
