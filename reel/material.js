import { RippleTrack } from '../src/ripples'
import { lerp, clamp } from '../src/math'
import { S, out, ease, beat, ramp, mixColor, ink, paper, ice, violet, ember, copper, projectURL } from './camera'

export function materialShots(camera) {
  const {ctx,type,tag,group,rect,line,disc,ray,shade,field,label,pointer,logo,crosses,reveal}=camera

  function emerge(s) {
    const hit=ease(s,.6,1.25)
    const time=.012+s*.130+.081*hit+.22*ease(s,1.36,2.22)
    field('emerge',time,{preset:'corona',...ember,zoom:1.46-.54*out(s,0,1.48)+.44*ease(s,1.57,2.16),
      target:.417-.224*out(s,.1,1.62),orbit:-17+26*hit,roll:17-11*hit,
      elevation:17+10*S(s,.33,2),focus:-.15+.38*hit,aperture:1.38,
      turbulence:.39,glint:1.16,fray:.62,bloom:.39+.31*beat(s,.9)})
    rect(0,0,1920,1080,'rgba(0,0,0,'+(.64*(1-out(s,0,.57)))+')')
  }

  function breaker(s) {
    const r=ease(s,.53,1.47)
    field('breaker',.99+.54*s+.66*r,{preset:'tide',...ember,scale:.87,
      zoom:1.25-.24*out(s,0,.94)+.27*S(s,.92,2),elevation:19+7*r,
      orbit:-4+8*s,roll:12-27*r,drift:.34,focus:.15-.32*r,glint:1.18,silk:1.08,
      fray:.62, aperture:1.19,target:.32-.08*r})
    const fade=S(s,1.47,2)
    rect(0,0,1920,1080,'rgba(0,0,0,'+.69*fade+')')
    if (s>1.56) brand(s-1.56,false)
  }

  function brand(t,ending) {
    const exit=ending?0:ease(t,1.99,2.47)
    const w=1.079-.087*out(t,0,1.28)+.024*t+1.03*exit
    group(960,540,w,()=>{
      const k=out(t,0,.81)
      logo(-527+12*k,-114,256,paper,t*1.51,1.1-k)
      let x=-191
      const word='Fibril'
      for(let i=0;i<word.length;i++) {
        const f=t-.056*i-.048
        ctx.font='545 315px Geist'
        ctx.letterSpacing='-19px'
        const inc=ctx.measureText(word[i]).width
        reveal(word[i],x,74,315,f,{weight:545,track:-.063})
        x+=inc
      }
      const sub=out(t,.44,1.23)
      if(!ending) {
        type('A motion material for the web',0,194+20*(1-sub),47,{align:'center',weight:405,track:-.033,alpha:sub})
      } else {
        type('Open-source library, studio and skill',0,186+18*(1-sub),43,
          {align:'center',weight:435,track:-.032,alpha:sub})
        tag(projectURL,0,300,39,
          {align:'center',track:-.04,color:copper,alpha:out(t,.77,1.37)})
        tag('MIT LICENSE   /   ZERO RUNTIME DEPENDENCIES',0,374,22,
          {align:'center',track:.047,color:'#d8dde3',alpha:out(t,.96,1.58)})
      }
    },0,1-exit)
  }

  function identity(s) {
    field('breaker',2.73+s*.36,{preset:'tide',...ember,scale:.87,elevation:26,
        zoom:1.28+.11*s,orbit:12+s*3,roll:-15,drift:.34,silk:1.08,
        aperture:1.19,target:.24,focus:-.17,glint:1.18,fray:.62})
    rect(0,0,1920,1080,'rgba(0,0,0,'+(.69+.1*S(s,0,.54)-.33*ease(s,1.54,2))+')')
    brand(s+.44,false)
  }

  function numberPanel(t,name,index,value,low,high,tint) {
    const show=out(t,.035,.52),hide=ease(t,1.68,2.04)
    const k=clamp((value-low)/(high-low))
    shade(0,0,1920,1080,['#00000000','#00000000','#00000046','#000000cf'])
    group(112,912+89*(1-show)+124*hide,1,()=>{
      tag(index===1?'FILAMENTS':'LENS',0,-123,23,{color:tint})
      type(name,-5,-11,112,{weight:500})
      tag(value.toFixed(2),1692,-14,54,{align:'right',track:-.06})
      for(let i=0;i<=120;i++) {
        const x=i*14.1
        line(x,54,x,i%10===0 ? 24 : i%5===0 ? 33 : 41,i/120<k?tint:'#ffffff63',2.1)
      }
      const cursor=1692*k
      rect(cursor-3.5,14,7,49,paper,3)
    },0,show*(1-hide))
  }

  function fray(t) {
    const p=S(t,.26,1.52)
    const f=lerp(.06,1.9,p)
    field('fray',1.442+.089*t,{preset:'tide',palette:'nacre',
      fray:f,scale:.77,drift:.11,zoom:1.27-.09*p,roll:-12+7*p,
      focus:.035,turbulence:.68,aperture:.68,glint:1.25,web:.7,
      target:.31,elevation:23})
    numberPanel(t,'Fray',1,f,0,2,'#ffc38f')
  }

  function lens(t) {
    const f=ramp(t,.15,1.67,-1.06,1.12)
    field('lens',.26+t*.09,{preset:'corona',palette:'ultraviolet',zoom:1.37-.25*out(t,0,1.6),
      roll:2-24*S(t,0,2),elevation:19+15*S(t,.36,2),target:.266,glint:1.25,web:1.1,
      turbulence:.56,fray:.79,focus:f,aperture:1.83})
    numberPanel(t,'Focus',2,f,-1.3,1.3,violet)
  }

  const drops = new RippleTrack()
  function touch(t) {
    const events=[[.5,.38,.622,1.65],[1.5,.66,.45,2.32]]
    const k=out(t,.51,1.29)
    const dive=ease(t,1.53,2.24)
    const mat={preset:'rain',ripples:drops,speed:1,palette:'ice',web:1.01,roll:9-5*k,orbit:0,
      elevation:31+9*k,zoom:1.16+.37*dive,target:.063,drift:0,
      focus:-.08,aperture:1.03,tension:.38,density:1.04,fray:.59,
      turbulence:.385,glint:1.18,propagation:2.05,damping:2.52,bloom:.56}
    field('touch',t,mat,{before(scene){
      let at=0
      drops.clear()
      for(const [stamp,x,y,gain] of events) {
        if(t<stamp)continue
        scene.mesh.advance(stamp-at,mat.damping,mat.propagation)
        const f=out(stamp,.51,1.29)
        drops.tap({canvas:{width:16,height:9},time:stamp,
          material:{...scene.material,zoom:1.16,roll:9-5*f,elevation:31+9*f}},x,y,
          {height:.41,radius:.57,rate:1.62,skew:stamp<1?.067:-.081,roughness:.34})
        scene.disturb(16/9,x,y,gain*.68,.209)
        at=stamp
      }
      scene.mesh.advance(t-at,mat.damping,mat.propagation)
    }})
    const r=out(t,0,.5), j=ease(t,.74,1.46)
    const x=lerp(1150,729.6,r)+537.6*j
    const y=lerp(854,671.76,r)-185.76*j-76*Math.sin(j*Math.PI)
    const show=out(t,0,.22)*(1-S(t,1.68,1.95))
    pointer(x,y,t,t<1?.5:1.5,show,1.31)
    shade(0,0,1920,1080,['#000000ef','#0000009e','#0000000d','#00000000','#00000000','#00000000'])
    group(105,103,1,()=>{
      label('LIVE SIMULATION',7,0,1,ice)
      reveal('Touch sends a wave',-3,130,108,t-.03)
    },0,show)
    ray(1267,486,1140, '#71edff'+Math.round(35*dive).toString(16).padStart(2,'0'))
  }
  function dive(t) {
    const r=S(t,.13,1.85)
    field('dive',.012+.31*r+.127*t,{preset:'corona',palette:mixColor('ice','kelp',.15*r),
      elevation:42+41*r,roll:11+56*r,zoom:1.37-.69*S(t,0,1.31)+1.47*ease(t,1.3,2.07),
      target:.27-.19*r,turbulence:.99,fray:.58,glint:1.23,web:1-r*.93,
      aperture:1.09-.72*r,focus:-.29+.18*r})
  }
  function signature(t) {
    const fade=S(t,3.46,4)
    field('close',.77+t*.31,{preset:'tide',...ember,roll:-20+2*t,zoom:1.48,target:.62,web:.35,
      turbulence:.62,fray:.86,scale:.77,aperture:1.39,glint:.84})
    shade(0,0,1920,1080,['#000000df','#000000ef','#000000ec','#0000009a'])
    brand(t+.09,true)
    if(fade)rect(0,0,1920,1080,'rgba(0,0,0,'+fade+')')
  }
  return {emerge,breaker,identity,fray,lens,touch,dive,signature}
}
