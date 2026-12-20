// Three live print designs. Draw a frame of each material into a second
// canvas with the typography, so exporting preserves the whole composition.
;(() => {
  const $=s=>document.querySelector(s)
  const palettes=['#ffb293','#41399f','#adffd9']
  const originals=[
    {title:'Sonic',subtitle:'Rift',caption:'Live sessions',date:'May 18'},
    {title:'Flux',subtitle:'',caption:'Sound as form',date:''},
    {title:'Orbit',subtitle:'',caption:'Spatial audio',date:'June 14'},
  ]
  const designs=originals.map(x=>({...x}))
  const parameters=[
    {preset:'satin',background:null,roll:47,zoom:.89,palette:'copper',web:.2,
      glint:1.39,bloom:.77,target:.29,turbulence:.32,fray:.39},
    {preset:'shell',background:null,zoom:1.013,palette:['#201733','#573fbe','#b477fb'],
      roll:74,elevation:79,glint:1.57,fray:.58,silk:2.72},
    {preset:'spiral',palette:'kelp',zoom:1.12,roll:-13,fray:.85,turbulence:.82,glint:1.31,elevation:51}
  ]
  const rects=[[0,107,568,622],[3,170,562,562],[0,0,568,795]]
  const area=$('main')
  const dialog=$('dialog')
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let disposed=false,playing=!media.matches,selected=0,time=.73,last,id
  $('#logo').innerHTML=Array.from({length:10},(_,i)=>{
    const a=i/9
    return '<path d="M'+(2+6*a)+' '+(21+14*a)+' C'+(11+12*a)+' '+(19+18*a)+
      ' '+(12+10*a)+' '+(2+8*a)+' '+(29+11*a)+' '+(6+14*a)+'"/>'
  }).join('')
  const jobs=designs.map((design,i)=>{
    const panel=document.createElement('article')
    panel.innerHTML='<canvas role="img"></canvas><div class="row">'+
      '<button class="name"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20l1-5L17 4l4 4L10 19zM15 6l4 4"/></svg></button>'+
      '<button class="png"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15v5h18v-5M12 2v13M6 9l6 6 6-6"/></svg>PNG</button></div>'
    area.append(panel)
    const canvas=panel.querySelector('canvas')
    const source=document.createElement('canvas')
    const fx=Fibril.createFibril(source,{...parameters[i],resize:false,autoplay:false,quality:'balanced'})
    const edit=panel.querySelector('.name')
    edit.onclick=canvas.onclick=()=>open(i)
    const save=panel.querySelector('.png')
    save.onclick=()=>download(i)
    return {canvas,source,fx,edit,save,visible:true}
  })
  function label(i) {
    const {canvas,edit,save}=jobs[i],d=designs[i]
    const name=[d.title,d.subtitle].filter(Boolean).join(' ')
    edit.querySelector('span').textContent=name
    edit.setAttribute('aria-label','Edit '+name)
    save.setAttribute('aria-label','Save '+name+' as PNG')
    canvas.setAttribute('aria-label',name+', '+d.caption+', animated '+parameters[i].preset+' poster')
  }
  function paint(i,target,scale,fx) {
    const w=Math.round(568*scale),h=Math.round(795*scale)
    if(target.width!==w || target.height!==h) {
      target.width=w;target.height=h
    }
    const ctx=target.getContext('2d')
    ctx.setTransform(scale,0,0,scale,0,0)
    const d=designs[i],c=palettes[i],fg=i===1?'#111114':'#f6f6f4'
    const fill=i===1?'#fbfaf3':'#060607'
    ctx.fillStyle=fill;ctx.fillRect(0,0,568,795)
    const [x,y,bw,bh]=rects[i]
    const cw=Math.round(bw*scale),ch=Math.round(bh*scale)
    if(fx.canvas.width!==cw || fx.canvas.height!==ch)fx.resize(cw,ch)
    fx.seek([.58,.61,.82][i]+time*[.47,.72,.55][i])
    ctx.drawImage(fx.canvas,x,y,bw,bh)
    if(i!==1) {
      const g=ctx.createLinearGradient(0,y,0,y+bh)
      for(const [stop,opacity] of [[0,'ff'],[.15,'50'],[.4,'00'],[.69,'00'],[.89,'bd'],[1,'ff']])
        g.addColorStop(stop,fill+opacity)
      ctx.fillStyle=g;ctx.fillRect(x,y-1,bw,bh+2)
    }
    function text(val,ax,ay,size,max=504,mono=false,tint=fg,weight=470) {
      ctx.font=(mono?500:weight)+' '+size+'px '+(mono?'Plex, monospace':'Geist, sans-serif')
      ctx.fillStyle=tint
      ctx.textAlign=ax>288?'right':'left'
      ctx.letterSpacing=size*(mono?.05:-.079)+'px'
      ctx.fillText(mono?val.toUpperCase():val,ax,ay,max)
    }
    function star(x,y,r,rotation=0) {
      ctx.save();ctx.translate(x,y);ctx.rotate(rotation)
      ctx.lineWidth=r*.172;ctx.lineCap='round';ctx.strokeStyle=c
      for(let j=0;j<12;j++){
        ctx.rotate(Math.PI/6);ctx.beginPath()
        ctx.moveTo(r*.21,0);ctx.lineTo(r*.9,0);ctx.stroke()
      }
      ctx.restore()
    }
    if(i!==1) {
      text('0'+(i+1),37,59,22,96,true,c)
      text(d.date,531,59,22,355,true,c)
    }
    if(i===0) {
      text(d.title,27,185,141)
      text(d.subtitle,29,297,141)
      text(d.caption,37,715,20,380,true,c)
      text('Vol. 01     20:00',37,751,20,381,true)
      star(493,722,34)
    } else if(i===1) {
      text(d.title,19,166,169,384,false,fg,553)
      star(476,86,44,time*1.4)
      ctx.fillStyle=fg;ctx.fillRect(37,207,494,2.5);ctx.fillRect(37,694,494,2.5)
      text('02',37,754,21,50,true)
      text(d.caption,531,754,21,429,true)
    } else {
      text(d.caption,37,611,20,476,true,c)
      text(d.title,28,751,151,351,false,fg,441)
      ctx.strokeStyle=c;ctx.lineWidth=3.7
      for(const r of [24,38,52]) {
        ctx.beginPath();ctx.arc(465,699,r,0,2*Math.PI);ctx.stroke()
      }
    }
  }
  function draw() {
    if(disposed)return
    for(const [i,j] of jobs.entries())if(j.visible) {
      const scale=Math.min(1.6,j.canvas.clientWidth*Math.min(2,devicePixelRatio)/568)
      if(scale>0)paint(i,j.canvas,scale,j.fx)
    }
  }
  function tick(stamp) {
    if(last)time+=Math.min(70,stamp-last)*.001
    last=stamp
    draw()
    if(playing && !document.hidden)id=requestAnimationFrame(tick)
  }
  function sync() {
    if(disposed)return
    cancelAnimationFrame(id);last=undefined
    $('#play').textContent=playing?'Pause':'Play'
    if(playing && !document.hidden)id=requestAnimationFrame(tick)
    else draw()
  }
  function fill(d) {
    for(const k of Object.keys(d))$('#'+k).value=d[k]
  }
  function open(i) {
    selected=i
    $('#second').hidden=i!==0
    $('#event').hidden=i===1
    fill(designs[i])
    dialog.showModal()
    $('#title').select()
  }
  $('#editor').onsubmit=e=>{
    e.preventDefault()
    if(!$('#title').value.trim())return $('#title').focus()
    const d=designs[selected]
    for(const k of Object.keys(d))d[k]=$('#'+k).value.trim()
    label(selected);draw();dialog.close()
  }
  $('#cancel').onclick=()=>dialog.close()
  $('#reset').onclick=()=>fill(originals[selected])
  $('#play').onclick=()=>{playing=!playing;sync()}
  async function download(i) {
    const canvas=document.createElement('canvas')
    // Sharing the paused clock makes the saved design match the visible frame.
    const source=jobs[i].fx
    paint(i,canvas,4,source)
    draw()
    const url=URL.createObjectURL(await new Promise(ok=>canvas.toBlob(ok)))
    const a=document.createElement('a')
    a.download='fibril-poster-0'+(i+1)+'.png';a.href=url;a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    $('#notice').value='Saved '+designs[i].title+' as PNG'
  }
  jobs.forEach((_,i)=>label(i))
  window.addEventListener('resize',draw)
  media.addEventListener('change',e=>{playing=!e.matches;sync()})
  document.addEventListener('visibilitychange',sync)
  if('IntersectionObserver' in window) {
    const visible=new IntersectionObserver(entries=>{
      for (const e of entries) jobs.find(j=>j.canvas===e.target).visible=e.isIntersecting
      if(!playing)draw()
    })
    for(const j of jobs)visible.observe(j.canvas)
  }
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return
    disposed=true
    cancelAnimationFrame(id)
    for(const j of jobs)j.fx.destroy()
  })
  Promise.all([document.fonts.load('470 141px Geist'),document.fonts.load('500 22px Plex')])
    .then(sync).catch(sync)
})()

