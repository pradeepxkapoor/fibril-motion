import { RippleTrack } from '../src/ripples'
import { outline } from '../src/outline'
import { morph } from '../src/morph'
import { S, out, ease, mixColor, ink, paper, ice, violet, ember, copper, projectURL } from './camera'
import { interactionShots,flat } from './interactions'
import { designShots } from './design'
import { finalShots } from './finale'

export function verticalShots(camera) {
  const {W,H,ctx,field,group,type,tag,logo,disc,line,ray,gradient,shade,rect,reveal,level}=camera
  const mid=W/2,cy=H/2
  const center={align:'center'}
  function insert(scale) {
    return {...camera,
      field:(key,t,mat,opts={})=>field('insert-'+key,t,mat,{w:1920,h:1080,...opts,
        resolution:(opts.resolution||1)*scale})}
  }
  const ui=interactionShots(insert(1.58))
  const pages=designShots(insert(2.54))
  const last=finalShots(camera)
  const coral='#ff9972'

  function lockup(t,credit=false) {
    const enter=out(t,0,.63)
    group(mid,cy,.98+.027*t+.08*(1-enter),()=>{
      logo(-716,-173,391,paper,t*1.65,1-enter)
      reveal('Fibril',-250,117,463,t-.01,{weight:544,track:-.064})
      if(credit) {
        type('Library, studio & skill',0,364,111,{...center,weight:421,alpha:out(t,.19,.72)})
        tag(projectURL,0,609,68,{...center,color:copper,track:-.041,alpha:out(t,.29,.89)})
        tag('OPEN SOURCE    /    MIT',0,806,52,{...center,color:'#b8b9bd',alpha:out(t,.39,1.06)})
      } else {
        type('Real-time filaments',0,353,113,{...center,weight:433,alpha:out(t,.22,.7)})
      }
    })
  }
  function hook(t) {
    if(t<1) {
      const d=ease(t,.26,1.21)
      field('opening',.019+t*.09+.151*d,{preset:'corona',...ember,elevation:19+15*d,
        roll:18-15*d,zoom:1.42-.61*S(t,.075,.96),target:.414-.17*d,
        turbulence:.51,glint:1.21,aperture:1.36,focus:-.23+.33*d})
    } else {
      const u=t-1
      field('wave',.89+u*.83,{preset:'tide',...ember,roll:38-39*S(u,0,1.33),
        zoom:1.21,drift:.69,aperture:1.17,scale:.79,glint:1.26})
      rect(0,0,W,H,'rgba(0,0,0,'+(.79*S(t,1.52,2))+')')
      if(t>1.69)lockup(t-1.69)
    }
  }
  function wordmark(t) {
    field('wave',1.72+.42*t,{preset:'tide',...ember,roll:5-11*t,
      zoom:1.21,drift:.69,aperture:1.17,scale:.79,glint:1.26})
    rect(0,0,W,H,'rgba(0,0,0,'+(.79-.51*ease(t,1.4,2.1))+')')
    group(mid,cy,1+1.78*ease(t,1.53,2.07),()=>{
      ctx.translate(-mid,-cy)
      lockup(t+.31)
    },0,1-S(t,1.61,2))
  }
  const drops=new RippleTrack()
  function tap(t) {
    const events=[[.5,.39,.572],[1.5,.68,.616]]
    field('tap',t,{preset:'rain',ripples:drops,speed:1,palette:'ice',web:1.03,roll:6,elevation:42,
      zoom:1.07,target:.066,drift:0,focus:-.15,aperture:1.04,
      turbulence:.49,fray:.37,glint:1.18,propagation:1.86,damping:2.45,bloom:.63},
      {before(scene){
        let previous=0
        drops.clear()
        for(const [at,x,y] of events) {
          if(at>t)break
          scene.mesh.advance(at-previous,2.45,1.86)
          drops.tap({canvas:{width:W,height:H},time:at,material:scene.material},x,y,
            {height:.42,radius:.415,rate:1.55,skew:at<1?.043:-.057,roughness:.22})
          scene.disturb(W/H,x,y,1.41,.22)
          previous=at
        }
        scene.mesh.advance(t-previous,2.45,1.86)
      }})
    shade(0,0,W,1327,['#000000bc','#0000008d','#00000000'])
    tag('LIVE SIMULATION',137,473,52,{color:ice,alpha:out(t,0,.37)})
    reveal('Touch sends',116,723,210,t+.12,{weight:481})
    reveal('a wave',116,928,210,t+.04,{weight:481})
    for(const [at,x,y] of events) {
      if(t>at-.16 && t<at+.46) {
        const s=out(t,at,at+.42)
        group(x*W,y*H,1,()=>{
          disc(0,0,38*(1-s),paper)
          disc(0,0,60+126*s,null,ice,5.6)
        },0,S(t,at-.16,at)*(1-s))
      }
    }
  }
  const infinity=outline('M50 50 C33 23 6 21 6 50 S33 77 50 50 S94 21 94 50 S67 77 50 50 Z',
    {size:1.27,width:.122,curl:.184,flutter:.23,progress:true})
  const button=outline('M26 0 H132 A26 26 0 0 1 132 52 H26 A26 26 0 0 1 26 0 Z',
    {size:1.155,width:.12,curl:.19,flutter:.29})
  function path(t) {
    rect(0,0,W,H,'#050608')
    ray(mid,cy,1256,'#49d2fd1c')
    const k=1-S(t,1.39,1.875)
    group(0,0,1,()=>{
      for(let x=0;x<W;x+=68)for(let y=0;y<H;y+=68)disc(x,y,2.9,'#c9faff25')
      const w=W*1.27/(1.78*W/H/.59)
      const h=w*42.02/88
      rect(mid-w/2,cy-h/2,w,h,null,0,'#a6f2ff79',2.2)
      for(const x of [mid-w/2,mid,mid+w/2])for(const y of [cy-h/2,cy+h/2]) {
        rect(x-11,y-11,22,22,ice)
      }
      group(mid,cy,w/88,()=>{
        ctx.translate(-50,-50)
        ctx.lineWidth=.24;ctx.strokeStyle=ice+'a8'
        ctx.stroke(new Path2D('M50 50 C33 23 6 21 6 50 S33 77 50 50 S94 21 94 50 S67 77 50 50 Z'))
      })
    },0,k)
    const progress=S(t,.378,1.56)
    const blend=ease(t,1.36,2.04)
    const curve=field('svg',2.61+t*.87,{...flat,
      roll:27*Math.sin(blend*Math.PI),value:progress,glint:1.48,bloom:.49},
      {trace:morph(infinity,button,blend)})
    const [x,y]=curve.tip(progress)
    group(x,y,1,()=>{
      ray(0,0,133,'#83f5ffbc')
      disc(0,0,21,paper)
    },0,k)
    group(mid,783,1,()=>{
      tag('SVG TO FILAMENTS',0,-221,52,{...center,color:ice})
      reveal('Draw a path',0,0,197,t+.06,center)
    },0,k)
  }
  function control(name,title,t,index,accent) {
    rect(0,0,W,H,'#050608')
    const d=name==='meter'?1.59:name==='save'?1.486:1.64
    group(mid,cy,d,()=>{
      ctx.translate(-960,-540)
      ui[name](t)
    })
    const end=name==='meter'?3.752:2
    const opacity=out(t,0,.44)*(1-S(t,end-.3,end))
    group(mid,815,1,()=>{
      tag('0'+index+'    /    INTERFACE',0,-222,51,{...center,color:accent})
      reveal(title,0,0,179,t+.02,{...center,weight:488})
    },0,opacity)
  }
  const save=t=>control('save','Save a favorite',t,1,ice)
  const toggle=t=>control('switch','Flip a switch',t,2,'#9fffd0')
  const meter=t=>control('meter','Show progress',t,3,violet)
  function player(t) {
    const shrink=ease(t,.65,1.97)
    const abs=26+t
    const w=1920-457*shrink,h=H-2529*shrink
    const fade=out(t,1.29,2.05)
    const env=n=>level(abs,n,true)
    rect(0,0,W,H,'#0b0908')
    ray(mid,cy,1730,'#ff8b5424')
    group(mid,cy,1,()=>{
      rect(-838,-1071,1676,2142,gradient(0,-1071,0,1071,['#2e2724','#13100f','#0d0d0e']),121,'#ffffff30',3)
    },0,shrink)
    field('music',.9+t*1.29,{preset:'signal',background:null,value:env(0),amplitude:.55+.6*env(1),
        web:.36,bloom:.71+.43*env(3),glint:1.26+.6*env(3),zoom:1.33-.48*shrink,
        roll:-19*(1-shrink),target:.22},{x:mid-w*.5,y:cy-h/2-236*shrink+361*(1-shrink),
        w,h,edgeX:.12*shrink,edgeY:.22*shrink})
    if(t<1.375)group(0,0,1,()=>shade(0,0,W,1300,['#0b0908cd','#0b09086f','#0b090800']),0,1-S(t,.6,1.32))
    group(mid,712,1,()=>{
      reveal('Driven by',0,0,202,t+.076,center)
      reveal('sound',0,195,202,t+.035,center)
    },0,1-S(t,.78,1.236))
    group(mid,cy,1,()=>{
      tag('NOW PLAYING',0,-808,52,{...center,color:coral})
      const p=-704+1408*abs/56
      line(-704,258,704,258,'#ffffff38',7)
      line(-704,258,p,258,coral,7)
      disc(p,258,24,coral)
      tag('0:'+Math.floor(abs),-704,358,50,{track:0})
      tag('0:56',704,358,50,{track:0,align:'right'})
      type('Overtone',-716,567,151,{weight:520})
      type('Fibril',-704,666,74,{weight:419,color:'#beb4b1'})
      const pop=out(t,2.49,2.73)
      group(592,548,1+.16*Math.sin(pop*Math.PI),()=>{
        const heart=new Path2D('M0 49C-25 29 -62 4 -62 -22C-62 -56 -19 -63 0 -37C19 -63 62 -56 62 -22C62 4 25 29 0 49Z')
        ctx.lineWidth=8;ctx.strokeStyle=coral;ctx.stroke(heart)
        ctx.fillStyle=coral;ctx.globalAlpha*=pop;ctx.fill(heart)
      })
      disc(0,784,136,paper)
      rect(-49,722,33,124,ink,9)
      rect(16,722,33,124,ink,9)
      for(const sign of [-1,1])group(sign*344,784,1,()=>{
        ctx.fillStyle=paper;ctx.scale(sign,1)
        ctx.fill(new Path2D('M-52 -43L4 0 -52 43ZM7 -43L63 0 7 43Z'))
      })
    },0,fade)
  }
  function prints(t) {
    rect(0,0,W,H,'#eae8df')
    tag('MOTION POSTERS',mid,382,55,{...center,color:ink})
    for(const [i,start,dir] of [[0,0,-1],[2,.49,1],[1,1,-1]]) {
      const k=out(t,start-.118,start+.51)
      if(!k)continue
      group(mid+(1-k)*2040*dir,cy+76+(1-k)*566,2.36+.055*(t-start),()=>{
        ctx.translate(-284,-397.5)
        ctx.shadowBlur=76*camera.px;ctx.shadowColor='#0000004a'
        rect(0,0,568,795,'#fff')
        ctx.shadowColor='transparent'
        ctx.beginPath();ctx.rect(0,0,568,795);ctx.clip()
        pages.poster(i,t+.73)
      },dir*((1-k)*.24+(i===1?0:.129)))
    }
  }
  function api(t) {
    field('code',2.44+t*.67,{preset:'spiral',roll:40-22*t,zoom:.96,
      fray:.82,palette:mixColor('ultraviolet','nacre',S(t,.19,1.85))})
    shade(0,0,W,H,['#08090b00','#08090b00','#08090b96','#08090bff','#08090bff'])
    tag('JAVASCRIPT',128,1966,50,{color:ice})
    const lines=['createFibril(canvas, {',"  preset: 'spiral',",'  interactive: true','})']
    lines.forEach((s,i)=>{
      const k=out(t,.112*i,.112*i+.43)
      tag(s,120+(1-k)*124,2196+i*174,121,{track:-.049,color:i===1?'#ffd5ae':i===2?violet:paper,alpha:k})
    })
  }
  const star = outline('M50 11 C56 39 61 44 90 50 C61 56 56 61 50 89 C44 61 39 56 10 50 C39 44 44 39 50 11 Z',
    {size:.95,width:.15,curl:.28,flutter:.63})
  function encore(t) {
    if (t>=2) { last.rush(t+2,t+48); return }
    rect(0,0,W,H,ink)
    ray(mid,cy,1320,'#ff5c112a')
    const roll=out(t,.28,1.32)
    field('loader',.32+t*1.59,{...flat,bloom:.63,fray:.62,glint:1.33,
      zoom:.9+.16*roll+.25*ease(t,1.67,2.12),palette:ember.palette,roll:29*(1-roll)-11*roll},
      {trace:star})
    const k=out(t,0,.44)*(1-S(t,1.63,2))
    group(mid,862,1,()=>{
      tag('AGENT SKILL',0,-224,51,{...center,color:copper})
      tag('$fibril-motion',0,0,156,{...center,track:-.051,color:paper})
      type('Turn my logo into a loader.',0,1883,104,{...center,track:-.04,weight:449})
    },0,k)
  }
  function end(t) {
    field('signature',.77+t*.41,{preset:'tide',...ember,zoom:1.22,glint:.95,roll:-17})
    shade(0,0,W,H,['#000000a3','#000000ea','#000000ee','#000000c1'])
    lockup(t+.085,true)
    if(t>1.72)rect(0,0,W,H,'rgba(0,0,0,'+S(t,1.72,2)+')')
  }
  return {hook,wordmark,tap,path,save,toggle,meter,player,prints,api,encore,end}
}
