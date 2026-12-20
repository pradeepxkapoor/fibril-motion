import { Scene } from '../src/scene'
import { gpu } from '../src/gl'
import { project } from '../src/camera'
import { lerp, clamp, smooth, TAU } from '../src/math'
import { palettes } from '../src/settings'

export const S = (t,a,b) => smooth(a,b,t)
export const ease = (t,a=0,b=1) => {
  const u=clamp((t-a)/(b-a))
  return u < .5 ? 8*u**4 : 1-8*(1-u)**4
}
export const out = (t,a=0,b=1) => 1-(1-clamp((t-a)/(b-a)))**4
export const ramp=(t,a,b,lo,hi)=>lerp(lo,hi,S(t,a,b))
export const beat=(t,start,length=.28)=>t<start?0:Math.exp(-(t-start)*4/length)
export const ink='#08090b', paper='#f6f6f4', silver='#a2a5ad', ice='#87f8fb', violet='#c3b7ff'
export const ember = { palette:['#70372c','#ff580d','#ffbf60'], background:'#060506' }
export const copper = '#ff9149'
export const projectURL = 'github.com/pradeepxkapoor/fibril-motion'
export const mixHex=(a,b,t)=>{
  let h='#'
  for (const i of [1,3,5]) {
    const x=parseInt(a.slice(i,i+2),16), y=parseInt(b.slice(i,i+2),16)
    h+=Math.round(lerp(x,y,clamp(t))).toString(16).padStart(2,'0')
  }
  return h
}
export const mixColor=(a,b,t)=>palettes[a].map((c,i)=>mixHex(c,palettes[b][i],t))

export function makeCamera({width,height,quality,levels}) {
  const canvas=document.getElementById('film')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false})
  const px=width/1920
  const W=1920, H=height/px
  const source=document.createElement('canvas')
  const feather=document.createElement('canvas')
  const mask=feather.getContext('2d')
  const gl=source.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true})
  if(!gl) throw Error('WebGL 2 required for the film')
  const renderer=gpu(gl)
  const layers = new Map()
  let view
  const camera={...renderer,draw(mesh,data,traces,c,m,t,q){
    view=c
    renderer.draw(mesh,data,traces,c,m,t,q)
  }}
  function field(key,t,settings,opts={}) {
    const {x=0,y=0,w=W,h=H,trace=settings.trace,paths=settings.paths??1,field=settings.field,alpha=1,
      mix='source-over',before,detail=quality,resolution=1,edgeX=0,edgeY=0}=opts
    let item=layers.get(key)
    if(!item) {
      item={trace,field}
      item.scene=new Scene({
        ...settings,paths,
        trace:trace?(f,u,s,v,j)=>item.trace(f,u,s,v,j):undefined,
        field:field?(k,s,v)=>item.field(k,s,v):undefined,
      })
      layers.set(key,item)
    }
    item.trace=trace
    item.field=field
    const scene=item.scene
    const sw=Math.max(2,Math.round(w*px*resolution))
    const sh=Math.max(2,Math.round(h*px*resolution))
    if(source.width!==sw)source.width=sw
    if(source.height!==sh)source.height=sh
    scene.set(settings)
    scene.seek(t)
    if(before)before(scene)
    scene.draw(camera,sw/sh,detail)
    if(gl.isContextLost() || gl.getError()) throw Error('WebGL failed in '+key)
    ctx.save()
    ctx.globalAlpha*=clamp(alpha)
    ctx.globalCompositeOperation=mix
    if(edgeX>0 || edgeY>0) {
      if(feather.width!==sw)feather.width=sw
      if(feather.height!==sh)feather.height=sh
      mask.globalCompositeOperation='copy'
      mask.drawImage(source,0,0)
      mask.globalCompositeOperation='destination-in'
      for(const [margin,dx,dy] of [[edgeX,sw,0],[edgeY,0,sh]]) {
        if(!margin)continue
        const g=mask.createLinearGradient(0,0,dx,dy)
        g.addColorStop(0,'#0000')
        g.addColorStop(margin,'#000')
        g.addColorStop(1-margin,'#000')
        g.addColorStop(1,'#0000')
        mask.fillStyle=g
        mask.fillRect(0,0,sw,sh)
      }
      ctx.drawImage(feather,x,y,w,h)
    } else ctx.drawImage(source,x,y,w,h)
    ctx.restore()
    return {
      scene, view,
      tip(u=1,path=0) {
        const tr=scene.traces
        const i=16*((tr.samples+1)*path+Math.round(clamp(u)*tr.samples))
        const p=project(this.view,tr.data[i+12],tr.data[i+13],tr.data[i+14])
        return [x+p.x*w,y+p.y*h]
      }
    }
  }
  const smoothed=[]
  for (let i=0; i<levels.length; i++) {
    const prev=smoothed[i-1] || levels[i]
    smoothed.push(levels[i].map((n,j)=>lerp(prev[j],n,n>prev[j]?.61:.17)))
  }
  function level(t,band=0,filter=false) {
    const i=Math.floor(t*60+1e-6)
    return (filter?smoothed:levels)[i]?.[band] ?? .5
  }
  function frame() {
    ctx.setTransform(px,0,0,px,0,0)
    ctx.globalAlpha=1
    ctx.globalCompositeOperation='source-over'
    ctx.imageSmoothingQuality='high'
    ctx.lineCap='round'
    ctx.lineJoin='round'
    ctx.fillStyle='#000'
    ctx.fillRect(0,0,W,H)
  }
  function group(x,y,s,fn,rot=0,alpha=1) {
    if(alpha<=0 || !s)return
    ctx.save()
    ctx.translate(x,y)
    if(rot)ctx.rotate(rot)
    ctx.scale(s,s)
    ctx.globalAlpha*=clamp(alpha)
    fn()
    ctx.restore()
  }
  function rect(x,y,w,h,color=ink,r=0,stroke,weight=1) {
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}
  }
  function disc(x,y,r,c,stroke,sw=1) {
    if(r<=0)return
    ctx.beginPath()
    ctx.arc(x,y,r,0,TAU)
    if(c){ctx.fillStyle=c;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke()}
  }
  function line(x0,y0,x1,y1,color='#ffffff55',weight=1.5) {
    ctx.strokeStyle=color
    ctx.lineWidth=weight
    ctx.beginPath()
    ctx.moveTo(x0,y0)
    ctx.lineTo(x1,y1)
    ctx.stroke()
  }
  function ray(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    ctx.fillStyle=g
    ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function gradient(x,y,x1,y1,colors) {
    const g=ctx.createLinearGradient(x,y,x1,y1)
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  function type(text,x,y,size,opts={}) {
    const {mono=false,track=mono?.055:-.056,weight=mono?500:510,
      color=paper,align='left',alpha=1,baseline='alphabetic',stroke=0}=opts
    if(alpha<=0)return 0
    ctx.save()
    ctx.globalAlpha*=clamp(alpha)
    ctx.textAlign=align
    ctx.textBaseline=baseline
    ctx.font=weight+' '+size+'px '+(mono?'Plex':'Geist')
    ctx.letterSpacing=(size*track)+'px'
    if(stroke) {ctx.lineWidth=stroke;ctx.strokeStyle=color;ctx.strokeText(text,x,y)}
    else {ctx.fillStyle=color;ctx.fillText(text,x,y)}
    const width=ctx.measureText(text).width
    ctx.restore()
    return width
  }
  function tag(text,x,y,size=23,opts={}) {
    type(text,x,y,size,{mono:true,track:.055,...opts})
  }
  function reveal(word,x,y,size,t,opts={}) {
    const pct=out(t,0,.68)
    if(pct<=0)return
    ctx.save()
    ctx.beginPath()
    ctx.rect(-2000,y-size*1.12,6000,size*1.35)
    ctx.clip()
    type(word,x,y+size*1.19*(1-pct),size,{alpha:clamp(pct*1.4),...opts})
    ctx.restore()
  }
  function pointer(x,y,time,click,opacity=1,scale=1) {
    const q = time - click
    const s = 1-.18*(S(q,-.116,0)-S(q,.006,.19))
    group(x,y,scale*s,()=>{
      if(q>=0 && q<.46) {
        disc(0,0,9+66*out(q,0,.46),null,'rgba(255,255,255,'+(1-S(q,0,.46))+')',2.15)
      }
      ctx.shadowColor='#00000075'
      ctx.shadowBlur=11*px
      ctx.shadowOffsetY=5*px
      const p=new Path2D('M0 0 L8 49 L20 35 L31 55 L39 50 L28 31 L46 29 Z')
      ctx.strokeStyle='#121315'
      ctx.lineWidth=4
      ctx.stroke(p)
      ctx.fillStyle='#fff'
      ctx.fill(p)
    },-.13,opacity)
  }
  function logo(x,y,size,color=paper,progress=1,phase=0) {
    group(x,y,size/42,()=>{
      ctx.lineWidth=1.15
      ctx.strokeStyle=color
      for(let i=0;i<10;i++) {
        const p=out(progress-i*.028,0,.71)
        const a=i/9
        ctx.setLineDash([60*p,100])
        ctx.beginPath()
        ctx.moveTo(2+6*a,21+14*a)
        ctx.bezierCurveTo(11+12*a,19+18*a+phase*(a-.5)*10,12+10*a,2+8*a,29+11*a,6+14*a)
        ctx.stroke()
      }
    },-.171)
  }
  function label(text,x,y,alpha=1,color=paper) {
    group(x,y,1,()=>{
      disc(0,-8,5.5,color)
      tag(text,22,0,22,{color})
    },0,alpha)
  }
  function crosses(x,y,w,h,color='#ffffff69',r=9) {
    for(const a of [x,x+w])for(const b of [y,y+h]) {
      line(a-r,b,a+r,b,color)
      line(a,b-r,a,b+r,color)
    }
  }
  function shade(x,y,w,h,colors) {
    rect(x,y,w,h,gradient(x,y,x,y+h,colors))
  }
  return {canvas,ctx,px,W,H,frame,field,level,group,rect,disc,line,ray,gradient,
    type,tag,reveal,pointer,logo,label,crosses,shade}
}
