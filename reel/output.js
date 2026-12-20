import { outline } from '../src/outline'
import { lerp } from '../src/math'
import { S, out, ease, mixColor, ink, paper, ice, violet, ember, copper } from './camera'
import { flat } from './interactions'

export async function outputShots(camera,info) {
  const {ctx,px,field,type,tag,group,disc,line,rect,ray,shade,gradient,reveal,pointer}=camera
  const images = info ? await Promise.all(info.frames.map(async src=>{
    const img = new Image()
    img.src=src
    await img.decode()
    return img
  })) : []
  const logo=outline('M50 11 C56 39 61 44 90 50 C61 56 56 61 50 89 C44 61 39 56 10 50 C39 44 44 39 50 11 Z',
     {size:.88,width:.15,curl:.28,flutter:.63})

  function studio(t) {
    const {art,scrub,elapsed,touch,dialog}=info
    const cursor=touch.map(r=>[r.x+r.width*.47,r.y+r.height*.57])
    const s1=S(t,.094,.95),s2=ease(t,1.21,1.932),s3=ease(t,2.27,2.92)
    const film=out(t,0,.347),modal=out(t,2.95,3.38)
    const k1=S(t,.43,.96)-S(t,1.13,1.83)
    const k2=S(t,1.14,1.95)-S(t,2.6,3.3)
    const zoom=1+.46*k1+.31*k2+.17*modal+.89*ease(t,3.62,4.15)
    const wall=1.48+Math.min(.97,t)*.88
    const preset=t>=.97,swatch=t>=1.96
    const before=scene=>{
      if(preset) {
        scene.set({preset:'spiral'},.65)
        scene.advance(Math.min(t,1.96)-.97)
      }
      if(swatch) {
        scene.set({palette:'nacre'},.32)
        scene.advance(t-1.96)
      }
    }
    rect(0,0,1920,1080,'#eae8df')
    const windowScale=1.5*zoom
    group(960,540,windowScale,()=>{
      const bound=(v,n)=>Math.sign(v)*Math.min(Math.abs(v),n*(1-1/zoom))
      ctx.translate(-640+bound(146*k1-158*k2,637),-360+bound(-112*k1+84*k2+22*s3*k2,358))
      rect(0,0,1280,720,ink)
      const shot=field('workbench',wall,{preset:'tide'},{
        x:art.x,y:art.y,w:art.width,h:art.height,resolution:1.6,before,
      })
      ctx.drawImage(images[swatch?2:preset?1:0],0,0,1280,720)
      const v=shot.scene.time
      const step=scrub.x+v/12*scrub.width
      const y=scrub.y+.5*scrub.height
      tag('00:0'+v.toFixed(1),elapsed.x,y+3.9,12,{track:0})
      line(scrub.x,y,scrub.x+scrub.width,y,'#ffffff52',2.35)
      line(scrub.x,y,step,y,paper,2.35)
      disc(step,y,5,paper)
      const loc=(j,initial)=>lerp(initial,cursor[0][j],s1)+(cursor[1][j]-cursor[0][j])*s2+(cursor[2][j]-cursor[1][j])*s3
      pointer(loc(0,588),loc(1,352)-54*Math.sin(s2*Math.PI),t,t<1.5?.97:t<2.48?1.96:2.95,S(t,0,.34)*(1-modal),.76)
      if(modal) {
        rect(0,0,1280,720,'rgba(3,6,10,'+(.73*modal)+')')
        group(640,360,.926+.074*modal,()=>ctx.drawImage(images[3],-640,-360,1280,720),0,modal)
      }
    })
  }

  function code(t) {
    field('output',3.828+t*.73,{preset:'spiral',palette:'nacre',roll:-8+9*t,zoom:1.26,
      turbulence:.56,fray:.78,silk:1.18},{x:566,y:-81,w:1520,h:1242})
    rect(0,0,1920,1080,gradient(0,0,1920,0,['#08090b','#08090b','#08090bf5','#08090b40','#08090b00']))
    const lines=[
      [['createFibril',ice],['(canvas, {',paper]],
      [['  preset',paper],[": 'spiral',",'#ffc69e']],
      [['  palette',paper],[": 'nacre',",'#ffc69e']],
      [['  interactive',paper],[': true',violet]],
      [['})',paper]],
    ]
    const entry=out(t,0,.43)
    group(121,350+85*(1-entry),1,()=>{
      tag('JAVASCRIPT',1,-127,26,{color:ice,track:.091})
      lines.forEach((tokens,i)=>{
        const u=out(t,.13*i,.13*i+.43)
        group(-39*(1-u),i*109,1,()=>{
          let x=0
          for(const [text,color] of tokens) x+=type(text,x,0,71,{mono:true,track:-.056,color})
          if(i===4 && (t*2.88%1>.44))line(x+8,-50,x+8,8,'#f8fafc',3)
        },0,u)
      })
    },0,entry)
  }

  function skill(t) {
    rect(0,0,1920,1080,ink)
    const roll=out(t,.49,1.4)
    ray(1444,520,650,'#ff5c1129')
    const scale=.52+.48*roll+.57*ease(t,1.75,2.18)
    group(1437,519,scale,()=>{
      ctx.translate(-960,-540)
      field('mark',.32+t*1.59,{...flat,bloom:.61,fray:.62,glint:1.33,
        palette:ember.palette,roll:29*(1-roll)-11*roll},
        {trace:logo})
    })
    const shift=out(t,0,.43)
    group(121,384,1,()=>{
      tag('AGENT SKILL',0,-89,25,{color:copper,track:.09,alpha:shift})
      type('$fibril-motion',0,16,66,{mono:true,track:-.059,color:copper,alpha:shift})
      reveal('Turn my logo',-3,182,109,t+.03)
      reveal('into a loader.',-3,290,109,t-.068)
    })
    const show=out(t,.52,1.09)
    tag('LOADING',1437,948,26,{align:'center',track:.12,alpha:show*(1-S(t,1.64,1.94))})
  }
  return {studio,code,skill}
}
