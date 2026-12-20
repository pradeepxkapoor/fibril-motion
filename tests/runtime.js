// Runs in a page with only the classic build loaded.
async () => {
  const F=window.Fibril
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const delay=ms=>new Promise(r=>setTimeout(r,ms))
  const raf=()=>new Promise(requestAnimationFrame)
  const samples={}
  const create=()=>{
    const c=document.createElement('canvas')
    c.width=522;c.height=312
    c.style.cssText='display:block;width:522px;height:312px'
    document.body.replaceChildren(c)
    return c
  }
  const copy=document.createElement('canvas')
  const ctx=copy.getContext('2d',{willReadFrequently:true})
  async function pixels(fx) {
    const blob=await fx.snapshot()
    assert(blob.type==='image/png' && blob.size>200,'Snapshot')
    const bmp=await createImageBitmap(blob)
    copy.width=bmp.width;copy.height=bmp.height
    ctx.drawImage(bmp,0,0);bmp.close()
    const rgb=ctx.getImageData(0,0,copy.width,copy.height).data
    let light=0,transparent=0,bright=0,checksum=0
    for(let i=0;i<rgb.length;i+=4) {
      light+=rgb[i+1]
      transparent+=rgb[i+3]===0?1:0
      bright+=Math.max(rgb[i],rgb[i+1],rgb[i+2])>85?1:0
      checksum=(Math.imul(31,checksum)+rgb[i+1])|0
    }
    return {light,transparent,bright,checksum}
  }
  for (const renderer of ['webgl2','canvas2d']) {
    const c=create()
    const fx=F.createFibril(c,{renderer,autoplay:false,resize:false,pattern:'still',reducedMotion:'ignore'})
    const gl=renderer==='webgl2'?c.getContext(renderer):null
    const good=()=>{if(gl)assert(gl.getError()===gl.NO_ERROR,'GL operation failed')}
    good()
    fx.disturb(.4,.6,1.3,.18)
    fx.advance(.13)
    assert((await pixels(fx)).light>1000,'Empty pulse')
    let n=0
    for(const preset of Object.keys(F.presets)) {
      fx.set({preset});fx.seek(preset==='corona'?.202:1.47)
      const s=await pixels(fx)
      good()
      assert(s.bright>20 && s.transparent===0,renderer+' / '+preset+' '+JSON.stringify(s))
      n++
    }
    fx.set({preset:'tide',time:0})
    fx.seek(.26)
    const s=await pixels(fx)
    fx.disturb()
    fx.advance(.31)
    assert((await pixels(fx)).checksum!==s.checksum,'No reaction')
    fx.seek(.26)
    assert((await pixels(fx)).checksum===s.checksum,'Seek is not repeatable')
    fx.transition({preset:'medusa'},.72)
    fx.advance(.36)
    assert(fx.transitioning && Array.isArray(fx.material.palette),'Expected intermediate material')
    assert((await pixels(fx)).bright>100,'Empty transition')
    fx.advance(.36)
    assert(!fx.transitioning && fx.material.pattern==='medusa','Transition goal')
    fx.set({preset:'orbit',background:null,zoom:.8})
    const a=await pixels(fx)
    assert(a.transparent>500 && a.bright>20,'Transparent rendering')
    fx.resize(414,319)
    assert(c.width===414 && c.height===319,'Resize')
    good()
    if(gl) {
      const ext=gl.getExtension('WEBGL_lose_context')
      if(ext){
        const event=type=>new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error(type+' timed out')),4500)
          c.addEventListener(type,()=>{clearTimeout(timer);resolve()},{once:true})
        })
        const lost=event('webglcontextlost')
        ext.loseContext()
        await lost
        const restored=event('webglcontextrestored')
        await delay(140)
        ext.restoreContext()
        await restored
        assert((await pixels(fx)).bright>20,'Context restore')
        good()
        samples.restored=true
      }
    }
    fx.destroy();fx.destroy()
    assert(!fx.playing,'Destroyed clock')
    let failed=false
    try{fx.render()}catch{failed=true}
    assert(failed,'Render after teardown')
    samples[renderer]=n
  }
  {
    const c=create()
    const fx=F.createFibril(c,{preset:'medusa',interactive:true,maxPixels:50000})
    assert(fx.reducedMotion && !fx.playing,'Reduced motion')
    fx.transition({palette:'ice'},1)
    assert(!fx.transitioning && fx.material.palette==='ice','Reduced motion transition')
    assert(c.width*c.height<=50500,'Automatic pixel cap')
    const before=fx.time
    fx.play()
    for(let i=0;i<6;i++)await raf()
    assert(fx.time>before,'Opt into playback')
    fx.pause()
    const stop=fx.time
    await raf();await raf()
    assert(fx.time===stop,'Pause')
    c.style.width='230px';c.style.height='160px'
    for(let i=0;i<5;i++)await raf()
    assert(c.width===230 && c.height===160,'ResizeObserver')
    fx.destroy()
  }
  {
    const c=create()
    const fx=F.createFibril(c,{preset:'tide',reducedMotion:'ignore',time:.87,
      speed:0,interactive:true,resize:false})
    const s=await pixels(fx)
    const rect=c.getBoundingClientRect()
    c.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,clientX:rect.left+241,clientY:rect.top+157}))
    for(let i=0;i<9;i++)await raf()
    assert((await pixels(fx)).checksum!==s.checksum,'A stationary field should respond to pointer input')
    fx.destroy()
  }
  {
    const c=create()
    const fx=F.createFibril(c,{pattern:'still',roll:0,elevation:90,web:0,crest:1,
      drift:0,background:null,autoplay:false,resize:false,
      trace:F.outline('M50 0 A50 50 0 1 1 49.999 0 Z',{size:1.16,progress:true}),value:0})
    const empty=await pixels(fx)
    assert(empty.bright===0 && empty.transparent===c.width*c.height,'Progress at zero')
    fx.set({value:.48})
    const half=await pixels(fx)
    fx.set({value:1})
    assert((await pixels(fx)).bright>half.bright*1.15 && half.bright>50,'Visible progress')
    fx.destroy()
  }
  {
    const c=create()
    // Exercise the 8-bit light buffer when half-float targets are unavailable.
    const gl=c.getContext('webgl2')
    const get=gl.getExtension.bind(gl)
    gl.getExtension=name=>name.startsWith('EXT_color_buffer') ? null:get(name)
    const fx=F.createFibril(c,{preset:'corona',time:.2,resize:false,autoplay:false})
    assert((await pixels(fx)).bright>15,'8-bit resolve')
    assert(gl.getError()===gl.NO_ERROR,'8-bit GL pass')
    fx.destroy()
  }
  return samples
}
