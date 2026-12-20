import { clamp, lerp, TAU } from '../src/math'
const shellMaterial={preset:'shell',background:null}
import { S, out, ease, beat, ramp, mixColor, mixHex, ink, paper, ice, violet } from './camera'

export function designShots(camera) {
  const {ctx,px,field,type,tag,group,disc,line,rect,ray,shade,level,gradient,reveal,pointer}=camera
  const coral='#ff9972', linen='#eae8df'
  const center={align:'center'}
  const right={align:'right'}
  const matte=document.createElement('canvas')

  function heart(x,y,r,liked) {
    group(x,y,r/54,()=>{
      const h=new Path2D('M0 22C-7 15 -25 3 -25 -8C-25 -22 -8 -26 0 -14C8 -26 25 -22 25 -8C25 3 7 15 0 22Z')
      ctx.strokeStyle=mixHex(paper,coral,liked);ctx.lineWidth=3.9;ctx.stroke(h)
      ctx.globalAlpha*=liked;ctx.fillStyle=coral;ctx.fill(h)
    })
  }
  function play(x,y,r,paused=false,c=ink) {
    group(x,y,r/24,()=>{
      if(!paused) {
        for(const dx of [-14,4])rect(dx,-18,10,36,c,3)
      } else {
        ctx.fillStyle=c;ctx.fill(new Path2D('M-11 -19V19L20 0Z'))
      }
    })
  }
  function step(x,y,dir) {
    group(x,y,1,()=>{
      ctx.scale(dir,1)
      ctx.lineJoin='round'
      const shape=new Path2D('M-18 -17V17L10 0Z M15 -17V17')
      ctx.lineWidth=4;ctx.strokeStyle=paper;ctx.stroke(shape)
      ctx.fillStyle=paper;ctx.fill(shape)
    })
  }
  function soundIcon(x,y,s,t,c) {
    group(x,y,s,()=>{
      for(let n=0;n<7;n++) {
        const h=4+Math.abs(14*Math.sin(t*6+n*.51))
        line(-30+n*10,h,-30+n*10,-h,c,4)
      }
    })
  }

  function signal(t,abs) {
    const form=ease(t,.51,1.68), show=out(t,1.255,1.99)
    // Keep the attack. Smooth the release so transients lift a strand without
    // making the geometry oscillate back and forth on adjacent video frames.
    const env=band=>level(abs,band,true)
    const value=env(0), bass=env(1), mids=env(2), treble=env(3)
    const w=1920-form*486,h=1080-form*542
    const exit=ease(t,3.55,4.26)
    const liked=out(t,2.49,2.66)
    const y=540-78*form
    rect(0,0,1920,1080,'#0b0908')
    ray(960,540,1150,'#ff8b5429')
    group(960,540,1+.022*show+.84*exit,()=>{
      ctx.translate(-960,-540)
      group(960,540,1,()=>{
        ctx.shadowColor='#00000099';ctx.shadowBlur=82*px;ctx.shadowOffsetY=49*px
        rect(-790,-424,1580,848,'#090909',58,'#ffffff2a',2)
        ctx.shadowColor='transparent'
        rect(-788,-422,1576,844,gradient(0,-400,0,400,['#211e1c','#171413','#090909']),57)
      },0,form)
      field('audio',t*1.34+.95,{
        preset:'signal',value,background:null,web:.35,
        amplitude:.53+.52*bass,glint:.8+.72*treble,
        elevation:26+6*form,fray:.72+.4*mids,aperture:.57,roll:11*(1-form),
        density:1.3,bloom:.71+.42*treble,target:.24+.055*value,
        zoom:1.56-.66*form,scale:.93+.25*form, silk:1.3,
      },{x:960-w/2,y:y-h/2,w,h,edgeX:.135*S(t,.54,1.19),edgeY:.212*S(t,.54,1.32)})
      if(form>0) {
        group(0,26*(1-show),1,()=>{
          soundIcon(315,234,.95,t,coral)
          tag('NOW PLAYING',378,243,24,{color:coral})
          heart(1614,236,53*(1+.21*beat(t,2.5,.72)),liked)
          type('Overtone',278,783,76,{weight:535})
          type('Fibril',281,840,36,{color:'#b4ada7',weight:440,track:-.03})
          const progress=abs/56
          const x=281+1358*progress
          line(281,637,1639,637,'#ffffff38',5)
          line(281,637,x,637,coral,5)
          disc(x,637,10.8,coral)
          tag('0:'+Math.floor(abs),281,694,25,{color:'#bbb8b4',track:0})
          tag('0:56',1639,694,25,{...right,color:'#bbb8b4',track:0})
          disc(960,793,72,paper)
          play(960,793,28)
          step(796,793,-1);step(1124,793,1)
          const bars=[bass,mids,treble]
          for(let i=0;i<3;i++) {
            const h=16+bars[i]*42
            rect(1554+i*31,816-h,14,h,coral,7)
          }
        },0,show)
      }
    })
    if(t<1.38) {
      shade(0,0,1920,438,['#000000b3','#00000000'])
      group(105,215,1,()=>{
        reveal('Driven by sound',0,0,112,t+.02,{weight:483})
      },0,1-S(t,.83,1.186))
    }
    const move=out(t,1.72,2.42)
    pointer(1628-315*(1-move)+53*exit,236+227*(1-move)+42*exit,t,2.49,
      S(t,1.66,1.96)*(1-S(t,2.77,3.26)),1.24)
  }

  function typeShot(t) {
    const flip=S(t,.878,1.024)
    const back=mixHex('#080808',linen,flip)
    const q=out(t,0,1.13)
    const z=1+.96*(1-q)+.03*t+.22*ease(t,1.48,2.05)
    field('type',.57+t*.51,{
      preset:'satin',roll:22-39*S(t,.3,1.71),zoom:1.3,web:.88,palette:mixColor('nacre','ice',flip),
      background:mixHex('#6e351c','#102e37',flip),glint:1.44,silk:1.49,bloom:.97,aperture:.55,
      tension:.65,fray:.52,
    })
    if(matte.width!==ctx.canvas.width || matte.height!==ctx.canvas.height) {
      matte.width=ctx.canvas.width;matte.height=ctx.canvas.height
    }
    const m=matte.getContext('2d')
    m.save()
    m.setTransform(px,0,0,px,0,0)
    m.fillStyle=back;m.fillRect(0,0,1920,1080)
    m.globalCompositeOperation='destination-out'
    m.translate(960,540)
    m.scale(z,z)
    m.fillStyle=ink;m.textAlign='center'
    m.font='694 784px Geist';m.letterSpacing='-56px'
    m.fillText('Flow',-38,269,1700)
    m.restore()
    ctx.drawImage(matte,0,0,1920,1080)
    const c=mixHex(paper,ink,flip)
    tag('MOTION TYPE',112,119,26,{color:c,alpha:q})
  }

  function star(x,y,r,c) {
    group(x,y,r/20,()=>{
      for(let i=0;i<12;i++) {
        const a=TAU*i/12
        line(5*Math.sin(a),5*Math.cos(a),18*Math.sin(a),18*Math.cos(a),c,3.8)
      }
    })
  }
  function poster(i,t) {
    const c=i===0?'#ffb293':i===1?'#41399f':'#adffd9'
    const fg=i===1?ink:paper
    rect(0,0,568,795,i===1?'#fbfaf3':'#060607')
    if(i===0) {
      field('poster0',.58+t*.47,{preset:'satin',background:null,roll:47,zoom:.89,palette:'copper',web:.2,
        glint:1.39,bloom:.77,target:.29,turbulence:.32,fray:.39},{x:0,y:113,w:568,h:635,edgeY:.22})
      shade(0,112,568,594,['#060607','#06060700','#06060700','#06060700','#060607'])
      tag('01',37,59,22,{color:c})
      tag('MAY 18',531,59,22,{...right,color:c})
      type('Sonic',27,184,141,{color:fg,weight:460,track:-.08})
      type('Rift',29,295,141,{color:fg,weight:460,track:-.08})
      star(493,723,34,c)
      tag('LIVE SESSIONS',37,719,20,{color:c})
      tag('VOL. 01     20:00',37,754,20)
    } else if(i===1) {
      type('Flux',19,166,169,{color:fg,weight:560,track:-.088})
      group(476,86,1,()=>{star(0,0,44,c)},t*1.4)
      line(37,208,531,208,ink,2.4)
      field('poster1',.61+t*.72,{...shellMaterial,zoom:1.016,density:1.1,palette:['#201733','#573fbe','#b477fb'],
        roll:74,elevation:79,glint:1.57,fray:.58,silk:2.72},{x:3,y:171,w:562,h:562})
      line(37,695,531,695,ink,2.4)
      tag('02',38,754,21,{color:ink})
      tag('SOUND AS FORM',531,754,21,{...right,color:ink})
    } else {
      field('poster2',.82+t*.55,{preset:'spiral',palette:'kelp',zoom:1.12,
        roll:-13+t*12,fray:.85,turbulence:.82,glint:1.31,elevation:51},{x:0,y:0,w:568,h:795})
      shade(0,0,568,795,['#030504d9','#03050400','#03050412','#030504e5'])
      tag('03',37,59,22,{color:c})
      tag('JUNE 14',531,59,22,{...right,color:c})
      tag('SPATIAL AUDIO',37,611,20,{color:c})
      type('Orbit',28,751,151,{track:-.082,weight:441})
      group(465,699,1,()=>{
        disc(0,0,52,null,c,3.7);disc(0,0,38,null,c,3.7);disc(0,0,24,null,c,3.7)
      })
    }
  }
  function posters(t) {
    const k=ease(t,1.54,2.23)
    rect(0,0,1920,1080,linen)
    const pans=[-1,0,1]
    for(const i of [0,2,1]) {
      const p=out(t,-.026+.102*i,.61+.16*i)
      const y=540+(1-p)*(i%2?-980:980)
      const s=.995+.008*t
      group(960+pans[i]*(606+182*k),y,s*(1+.61*k),()=>{
        ctx.translate(-284,-397.5)
        ctx.shadowColor='#211e192b'
        ctx.shadowOffsetY=17*px
        ctx.shadowBlur=42*px
        rect(0,0,568,795,'#ffffff')
        ctx.shadowColor='transparent'
        ctx.save()
        ctx.beginPath();ctx.rect(0,0,568,795);ctx.clip()
        poster(i,t)
        ctx.restore()
      },(1-p)*.39*pans[i]-k*.08*pans[i])
    }
  }
  function sona(x,y,r) {
    group(x,y,r/30,()=>{
      for(let i=0;i<4;i++) {
        ctx.beginPath()
        ctx.moveTo(0,18-i*6)
        ctx.bezierCurveTo(11,18-i*6,13,-1-i*6,25,-1-i*6)
        ctx.lineWidth=2.85;ctx.strokeStyle=paper;ctx.stroke()
      }
      type('Sona',34,13.5,37,{track:-.074,weight:631})
    })
  }
  function album(mobile,t,abs,scale) {
    const w=mobile?453:1920, h=mobile?902:1080
    const x=mobile?33:106
    rect(0,0,w,h,'#070912')
    ray(mobile?204:1447,mobile?339:571,mobile?359:967,'#3433cc4c')
    const z=mobile?500:1224
    const off=mobile?[-23,55]:[780,-55]
    const v=.5+.22*(level(abs)-.5)
    field('album'+mobile,t*.62+1.05,{...shellMaterial,zoom:mobile?1.039:1.092,value:v},
       {x:off[0],y:off[1],w:z,h:z,resolution:scale})
    sona(x,mobile?81:94,mobile?28:37)
    if(!mobile) {
      type('Original recordings',918,105,30,{weight:446,track:-.031,color:'#eceefc',...center})
    }
    soundIcon(w-x-(mobile?24:30),mobile?81:94,mobile?.62:.93,t,'#ecedfb')
    const y=mobile?532:382
    tag('SINGLE    /    001',x,y,mobile?17:25,{color:'#a7afff',track:.084})
    type('Overtone',x-(mobile?4:13),y+(mobile?98:202),mobile?89:214,{track:-.083,weight:497})
    type('Fibril',x,y+(mobile?148:286),mobile?33:53,{track:-.04,weight:428,color:'#c4c5d0'})
    const yb=mobile?769:815,r=mobile?36:50
    const length=mobile?209:295
    rect(x,yb-r,length,2*r,paper,r)
    play(x+.254*length,yb,mobile?14:21,true)
    type('Play track',x+.589*length,yb+(mobile?8:12),mobile?24:35,{...center,color:ink,track:-.042})
    const heartX=x+length+1.51*r
    disc(heartX,yb,r,null,'#e0e4ff61',mobile?1.3:2.1)
    heart(heartX,yb,mobile?28:42,1)
    if(!mobile)tag('00:56',w-106,1001,25,{track:.026,...right})
  }
  function site(t,abs) {
    const p=ease(t,1.28,2.58)
    const q=out(t,1.89,2.87)
    const z=1+.021*t
    rect(0,0,1920,1080,linen)
    group(960-128*p,540,(1-.297*p)*z,()=>{
      ctx.translate(-960,-540)
      const radius=28*p
      ctx.shadowOffsetY=36*p*px;ctx.shadowBlur=85*px*p;ctx.shadowColor='#08071366'
      rect(0,0,1920,1080,ink,radius)
      ctx.shadowColor='transparent'
      rect(0,0,1920,1080,null,radius);ctx.clip()
      album(false,t,abs,1)
    })
    if(q)group(1609+(1-q)*206,517+(1-q)*937,1.009+.017*Math.sin(t),()=>{
      ctx.translate(-226.5,-451)
      ctx.shadowOffsetY=23*px;ctx.shadowBlur=52*px;ctx.shadowColor='#0407196f'
      rect(-11,-11,475,924,'#161722',71,'#a1a4ad',5)
      ctx.shadowColor='transparent'
      rect(-3,-3,459,908,null,64,'#05060d',9)
      rect(0,0,453,902,null,61);ctx.clip()
      album(true,t,abs,1.08)
      rect(166,14,121,31,'#000',24)
      rect(145,875,163,5,'#edecf9',4)
    },.19*(1-q))
  }
  return {signal,type:typeShot,poster,posters,site}
}
