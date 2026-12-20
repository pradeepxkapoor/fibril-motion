import { S, out, ease, mixColor, beat } from './camera'

export function finalShots(camera) {
  const {field,level,rect,shade}=camera
  function rush(t,a) {
    const hit=level(a,1)
    if(t<1) {
      const s=t
      field('knot',1.21+.71*s,{preset:'knot',zoom:1.73-1.07*out(s,0,.95)+.045*hit,
        aperture:.97-.37*s,roll:-60+74*out(s,0,1.5),elevation:49+21*s,orbit:15+29*s,
        glint:1.16+.47*hit})
    } else if(t<2) {
      const s=t-1
      field('medusa',1.36+.83*s,{preset:'medusa',zoom:1.28-.25*s,
        roll:-32+26*s,orbit:-7+24*s,glint:1.27+.56*hit,
        elevation:11+24*S(s,.22,1),aperture:.93,focus:-.21+.59*s})
    } else if(t<3) {
      const s=t-2
      field('twist',.37+s*1.35,{preset:'twist',zoom:1.07+.12*hit,aperture:.73,
        palette:mixColor('kelp','ice',s),roll:31-45*S(s,0,1),elevation:38+25*s,
        seed:646,fray:1.04})
    } else if(t<4) {
      const s=t-3
      field('rush',.29+s*.65,{preset:'satin',palette:['#cf2534','#ff751f','#ffdba6'],
        seed:237,zoom:1.33+.26*hit,roll:38-24*s,aperture:.83,
        orbit:-12+17*s,fray:.45+.49*s,glint:1.21,web:.66})
    } else if(t<4.5) {
      const s=t-4
      field('rush',.45+s*.58,{preset:'orbit',palette:'ultraviolet',elevation:49+54*s,zoom:1.5-1.2*s,
        web:.14,glint:1.8,bloom:.74,fray:.86,roll:53*s})
    } else if(t<5) {
      const s=t-4.5
      field('rush',.36+s*.87,{preset:'gyre',palette:'nacre',fray:.69,
        elevation:22+26*s,zoom:1.05,roll:26-61*s,glint:1.32})
    } else if(t<5.5) {
      const s=t-5
      field('rush',5.11+.83*s,{preset:'undertow',palette:'ice',
        scale:.929,seed:573,zoom:1.23,aperture:1.24,roll:17-27*s,glint:1.36})
    } else {
      const s=t-5.5
      field('rush',.002+s*.74,{preset:'corona',palette:'ice',seed:148,
        elevation:66+40*s,roll:23+43*s,zoom:1.21+.51*s,
        web:.68,turbulence:.77,glint:1.32,fray:.78,aperture:.69})
      rect(0,0,camera.W,camera.H,'rgba(0,0,0,'+.76*S(s,.33,.5)+')')
    }
  }
  return {rush}
}
