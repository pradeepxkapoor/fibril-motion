import { outline } from '../src/outline'
import { morph } from '../src/morph'
import { clamp, lerp, TAU } from '../src/math'
import { S, out, ease, ramp, beat, mixColor, mixHex, ink, paper, ice, violet } from './camera'

export const flat = {
  pattern:'still', background:null, web:0, roll:0, orbit:0, elevation:90,
  target:.19, drift:0, aperture:.19, turbulence:.29, density:1.24, fray:.61,
  silk:1.26, glint:1.67, bloom:.82, palette:'ice',
}

export function interactionShots(camera) {
  const {ctx,px,type,tag,reveal,group,rect,disc,line,ray,gradient,shade,field,pointer,crosses}=camera
  const ribbon=outline('M50 50 C33 23 6 21 6 50 S33 77 50 50 S94 21 94 50 S67 77 50 50 Z',
    {size:1.76,width:.158,curl:.226,flutter:.21,progress:true})
  const flower=outline('M50 17 C52 -2 73 -6 75 14 C94 6 104 25 90 37 C108 45 103 65 84 64 C91 83 72 95 60 79 C53 102 28 93 32 73 C13 85 0 64 15 51 C-6 46 0 22 18 27 C11 7 36 -3 50 17 Z',
    {size:1.05,width:.153,curl:.187,flutter:.5})
  const button=outline('M26 0 H132 A26 26 0 0 1 132 52 H26 A26 26 0 0 1 26 0 Z',
    {size:1.18,width:.122,curl:.192,flutter:.29})
  const ring=outline('M50 0 A50 50 0 1 1 49.999 0 Z',
    {size:.944,width:.136,curl:.177,flutter:.22,progress:true})

  function bed(color, strength=1) {
    rect(0,0,1920,1080,'#050608')
    group(960,540,1,()=>{
      ray(0,0,888,color+'18')
      ctx.scale(1,.42)
      ray(0,50,731,color+'12')
    },0,strength)
  }
  function guide(t,show) {
    group(0,0,1,()=>{
      for (let i=0;i<=40;i++) for(let j=0;j<=22;j++)
        disc(i*48,12+j*48,1.6,'#c2dae323')
      const r=out(t,.035,.5)
      const w=1.76*1920/(1.78*1.53),h=42.02*w/88
      const x=960-w/2,y=540-h/2
      rect(x,y,w,h,null,0,'#81d6ff78',1.4)
      for(const a of [x,960,1920-x])for(const b of [y,y+h]) {
        rect(a-6,b-6,12,12,'#d0f8ff',1,'#5ba8ed',1.4)
      }
      type('Draw a path',960,188+38*(1-r),107,{align:'center',weight:475,alpha:r})
      tag('SVG TO FILAMENTS',960,955,26,{align:'center',color:ice,alpha:r})
      const trace=new Path2D('M50 50 C33 23 6 21 6 50 S33 77 50 50 S94 21 94 50 S67 77 50 50 Z')
      group(960,540,w/88,()=>{
        ctx.translate(-50,-50)
        ctx.strokeStyle='#93deffac'
        ctx.lineWidth=.133
        ctx.stroke(trace)
        for(const x of [6,50,94])disc(x,50,.51,'#9be0fd')
      })
    },0,show)
  }
  function outlineShot(t) {
    const f=S(t,1.907,2.63), b=ease(t,2.97,3.984)
    const d=S(t,.48,2.016)
    const flash=beat(t,1.996,.58)
    bed(mixHex(ice,violet,f-b),.68)
    if(t<2.06)guide(t,1-S(t,1.6,2.06))
    const r=field('path',.45+t*.98,{
      ...flat, palette:mixColor('ice','ultraviolet',f-b),
      value:d,roll:-67*Math.sin(f*Math.PI)+44*Math.sin(b*Math.PI),
      zoom:1+.12*Math.sin(f*Math.PI)-.05*Math.sin(b*Math.PI),
      elevation:90-52*Math.sin(f*Math.PI)-40*Math.sin(b*Math.PI),
      bloom:.79+.78*flash,glint:1.62+.6*flash,
    },{trace:morph(morph(ribbon,flower,f),button,b)})
    if(t<2.11) {
      const [x,y]=r.tip(d)
      const p=out(t,0,.49)
      ray(x,y,71,ice+'69')
      disc(x,y,6.45,'#d8ffff')
      pointer(x+347*(1-p),y+211*(1-p),t,.48,S(t,0,.2)*(1-S(t,1.75,2.1)),1.27)
    }
    if(t>3.37) insideButton(t-4,S(t,3.82,4),0)
  }
  function insideButton(t,appear,on) {
    const edge=mixHex(ice,'#98ffbb',on)
    group(960,540,1,()=>{
      rect(-407,-129,814,258,gradient(0,-128,0,128,['#10212cf5','#0a0f16ed','#0d151df9']),129,edge+'70',2)
      rect(-400,-121,800,242,null,123,'#ffffff0c',1.6)
      const cursor=-49-25*on
      group(-125-23*on,0,1,()=>{
        const p=new Path2D('M-23 -35H23 Q28 -35 28 -30V35L0 17L-28 35V-30Q-28 -35 -23 -35Z')
        ctx.strokeStyle=mixHex(paper,edge,on);ctx.lineWidth=6.9;ctx.stroke(p)
        ctx.fillStyle=edge;ctx.globalAlpha*=on;ctx.fill(p)
      })
      const advance=type('Save',cursor,-1,97,{baseline:'middle',weight:490,track:-.043})
      type('d',cursor+advance,18*(1-on)-1,97,{baseline:'middle',weight:490,alpha:on,track:-.043})
    },0,appear)
  }
  function save(t) {
    const press=S(t,.846,.98)-out(t,.979,1.234)
    const q=out(t,1.02,1.56)
    const on=S(t,.99,1.23)
    const color=mixHex(ice,'#8bffbb',q)
    const hit=beat(t,1.076,.81)
    const exit=ease(t,1.63,2.21)
    const scale=1+.18*out(t,0,1.2)-.087*press+.046*hit-.41*exit
    bed(color,.76+hit)
    group(960,540,scale,()=>{
      ctx.translate(-960,-540)
      ray(960,561,580,color+'1e')
      field('path',4.37+t*(.79+.21*on),{
        ...flat,palette:mixColor('ice','kelp',q),glint:1.44+.72*hit,bloom:.53+.54*hit,fray:.63+hit,
      },{trace:button,before(scene){
        if (q>0) {
          scene.disturb(16/9,.594,.61,1.15,.22)
          scene.mesh.advance(t-1.02,3,1.7)
        }
      }})
      insideButton(t,1-exit,on)
    })
    tag(on>.5?"fx.transition({ palette: 'kelp' })":"fx.transition({ palette: 'ice' })",960,886,38,{
      align:'center',track:-.053,color:on>.5?'#9dffc8':ice,alpha:out(t,.08,.58)*(1-S(t,1.71,1.98))
    })
    pointer(1143+343*(1-out(t,.26,.951))+122*exit,595+277*(1-out(t,.26,.96))+154*exit,t,.98,
      S(t,.23,.51)*(1-S(t,1.39,1.84)),1.48)
  }
  function toggle(t) {
    const click=t-.98
    const x=clamp(click/.516)
    const jump=1+2.2*(x-1)**3+1.2*(x-1)**2
    const lit=out(t,1,1.47)
    const pull=S(t,.86,.98)-out(t,.984,1.32)
    const hit=beat(t,1.048,.81)
    const a=out(t,0,.37)
    const exit=ease(t,1.64,2)
    const w=lerp(827,776,a)-397*exit,h=274+132*a-24*exit
    const pos=(w-h)*(jump-.5)
    const scale=1+.031*t+.047*hit-.049*pull+exit*.68
    bed(mixHex('#98bdcc','#81ffbf',lit),.55+.72*lit)
    group(960,540,scale,()=>{
      ctx.shadowColor='#000000bf';ctx.shadowBlur=90*px;ctx.shadowOffsetY=35*px
      rect(-w/2,-h/2,w,h,'#0a0d12',h/2)
      ctx.shadowColor='transparent'
      rect(-w/2,-h/2,w,h,gradient(0,-h/2,0,h/2,['#121416','#242529']),h/2,'#afb9c84c',2)
      ctx.save()
      rect(-w/2,-h/2,w,h,null,h/2)
      ctx.clip()
      rect(-w/2,-h/2,w,h,'rgba(2,53,37,'+(.96*lit)+')')
      field('switch',.35+.12*t+Math.max(0,click)*.54,{
        preset:'tide',background:null,palette:mixColor('pearl','kelp',lit),speed:.55,
        glint:1.9,bloom:1.11,aperture:.61,zoom:1.12,roll:26,fray:.75,
      },{x:-w/2,y:-h/2,w,h,alpha:(.15+.85*lit)*(1-exit),resolution:1.25})
      ctx.restore()
      rect(-w/2,-h/2,w,h,null,h/2,mixHex('#828991','#90ffac',lit)+'b1',3)
      const r=h*.397*(.69+.31*a+.184*exit)
      group(pos,0,1,()=>{
        ctx.scale(1+.08*Math.sin(x*Math.PI)+.03*pull,1-.03*pull)
        ctx.shadowBlur=32*px;ctx.shadowOffsetY=8*px;ctx.shadowColor='#000000b0'
        disc(0,0,r,'#eceff1')
        ctx.shadowColor='transparent'
        const gl=ctx.createRadialGradient(-r*.31,-r*.6,0,-r*.07,-r*.12,r*1.18)
        for(const [k,c] of [[0,'#ffffff'],[.65,'#f6f7fa'],[.84,'#e6e8ee'],[.94,mixHex('#c8cdd3','#bfe5d4',lit)],[1,'#ffe']])
          gl.addColorStop(k,c)
        disc(0,0,r,gl,'#ffffffc5',3.5)
      },0,1-exit)
    })
    pointer(1130+181*(1-out(t,.21,.91)),579+243*(1-out(t,.21,.91)),t,.98,
      S(t,.18,.54)*(1-S(t,1.1,1.45)),1.51)
    if(exit>0)ray(960,540,560,'#b6a0ff'+Math.round(67*exit).toString(16).padStart(2,'0'))
  }
  function check(k) {
    if(k<=0)return
    const steps=[[895,543],[939,588],[1034,488]]
    for(let i=0;i<2;i++) {
      const r=clamp(k*2.98-i)
      if(r)line(...steps[i],...steps[i].map((v,j)=>lerp(v,steps[i+1][j],r)),paper,17.5)
    }
  }
  function meter(t) {
    const d=clamp((t-.12)/2.84)
    const value=.025+.975*(.64*d+.36*d*d)
    const done=S(t,2.919,3.16)
    const j=out(t,2.96,3.5)
    const exit=ease(t,3.51,4.11)
    const impact=beat(t,2.955,.66)
    const open=out(t,0,.38)
    bed(mixHex(violet,ice,done),.88+.55*impact)
    group(960,493,.89+.068*open+.014*t+.062*impact+exit*1.78,()=>{
      ctx.translate(-960,-540)
      disc(960,540,331.9,null,'#f0f2ff1b',2.6)
      for (let n=0;n<100;n++) {
        const [x,y]=[Math.sin(n*TAU/100),-Math.cos(n*TAU/100)]
        const a=n%5===0?389:398
        line(960+x*a,540+y*a,960+x*406,540+y*406,n/100<value?'#ded0ff98':'#d2daff32',2.2)
      }
      const r=field('meter',.83+t*1.24,{
        ...flat,palette:mixColor('ultraviolet','ice',done),value,
        bloom:1+impact,glint:1.84+.93*impact,aperture:.3,fray:.49,
      },{trace:ring})
      const [x,y]=r.tip(value)
      group(x,y,1,()=>{ray(0,0,73,'#f7beff64');disc(0,0,7.8,'#fcefff')},0,1-done)
      type(Math.round(value*100)+'%',960,581-35*done,141,{align:'center',alpha:1-done,track:-.078,weight:510})
      if(j>0) {
        ray(960,540,204,ice+'28')
        check(out(t,3,3.58))
      }
    })
    tag('fx.set({ value: '+value.toFixed(2)+' })',960,999,40,{align:'center',track:-.053,
       color:done>.5?ice:violet,alpha:out(t,.05,.62)*(1-S(t,3.4,3.79))})
  }
  return {outline:outlineShot,save,switch:toggle,meter}
}
