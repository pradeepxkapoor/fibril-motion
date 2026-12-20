import { lerp, smooth, TAU } from './math.js'
import { springModel, springPeriod, springSlots } from './spring.js'
import type { Ripple, RippleTrack } from './ripples.js'
import type { Knot } from './field.js'
import type { Filament, Vec3 } from './traces.js'
import type { Material, Pattern } from './settings.js'

/**
 * A front has two speeds. A pressure pulse gathers the roots of the fabric.
 * The exposed rim continues further, pulling strands out of the denser bed.
 * Everything is evaluated from the same emission time, including older poses
 * used as controls of a moving strand. Seeking never needs a video or a cache.
 */
const { abs, cos, exp, max, sin, sqrt } = Math
const set = (p: Vec3, x: number, y: number, z: number) => {
  p[0] = x
  p[1] = y
  p[2] = z
}
export const currentCounts = { undertow: 8, surge: 7, breaker: 4, spring: 6, plume: springSlots, gyre: 4, rain: 8 } as const
export type Current = keyof typeof currentCounts
export function isCurrent(p: Pattern): p is Current {
  return Object.prototype.hasOwnProperty.call(currentCounts,p)
}

// For the 12 second study all micro-motion must close too, including the
// light grating, fiber fray and the small undulations below the surface.
export function detailTime(p: Pattern, time: number) {
  if (p === 'spring' || p === 'plume') time=(time % springPeriod)*12/springPeriod
  else if (p !== 'undertow') return time
  const u = (time%12) * TAU/12
  return 1.23*sin(u) + .68*sin(2*u) + .21*sin(5*u)
}

type Stream = {
  kind:'stream'
  age: number
  id: number
  mask: number
  choppiness: number
}
function stream(age: number, id: number, weight: number, choppiness: number): Stream {
  return {kind:'stream', age, id, mask:weight*smooth(1.97,1.24,abs(age)), choppiness}
}
type Sample = { x: number, y: number, roll: number, face: number, height: number,
                slope: number, spill: number, foam: number }
const sample = (): Sample => ({x:0,y:0,roll:0,face:0,height:0,slope:0,spill:0,foam:0})
function follow(out: Sample, x: number, age: number, j: number, chop: number) {
  const a = 2.32*x-2.97*age+2.19*j
  const b = 3.59*x+1.67*age+.69*j
  const v = .91*x+3.16*age-.94*j
  const ca = cos(a), cb = cos(b)
  out.y = -2.37*age+chop*(.526*sin(a)+.203*sin(b)+.105*sin(v))
  out.slope = chop*(1.22*ca+.73*cb+.096*cos(v))
  out.x = chop*(.272*ca+.162*cb+.12*cos(3.34*x-4.03*age-.59*j))
  out.roll = .5+.5*cos(3.58*x-3.61*age+2.13*j)
  out.face = .5+.5*sin(2.24*x-3.54*age+.67*j)
  out.height = .262+.276*out.roll+.163*out.face+.092*chop*sin(4.81*x+3.11*age+.77*j)
  out.spill = .5+.5*cos(v*.9+.38*x)
  out.foam = 1+.37*sin(3.31*x-3.62*age+2.44*j)
}

function streamTrace(f: Filament, u: number, a: Stream, now: Sample, mid: Sample, tail: Sample, coupling: number) {
  const x = (u-.5)*7.2
  const {age,id:j,choppiness:c} = a
  f.opacity = a.mask*smooth(3.54,2.64,abs(x))
  if (!f.opacity) return
  // Follow the same label backwards along the front. Recent displacement
  // steers the neck, the longer trail at the root makes the breaker curl.
  follow(now,x,age,j,c)
  follow(mid,x,age-.144,j,c)
  follow(tail,x,age-.36,j,c)
  const theta = 53*x+3.3*cos(3*x-2*age)+1.4*sin(7*x+.2*j)
  const tuft = .5+.5*cos(theta)
  const tx = x+now.x+c*.253*sin(2.06*x-3.93*age+.47*j)-.0185*sin(theta)
  const ty = now.y-.13-.276*now.spill+.117*c*sin(5.2*x-2.4*age+j)-.031*cos(theta)
  const h = now.height+c*(.064*sin(9*x+3*age+.24*j)+.054*cos(12*x-4*age)+
    .012*cos(23*x+2*age)+.06*(tuft-.5))
  // Increasing coupling trails the foot behind the current and pulls the
  // neck over the hollow, with the crest reaching past it on the way down.
  const lag=coupling*(.28+.65*now.spill)
  set(f.root,x+tail.x-.42*now.x+.23*lag*tail.slope,tail.y-.18+.19*lag,-.095+.124*coupling)
  set(f.knee,x+.45*tail.x-.39*now.x-.26*lag*now.slope,now.y+.089*now.roll+.24*lag,.035-.137*lag)
  set(f.neck,x+.79*mid.x-.17*now.x-.12*lag,mid.y-.31-.18*lag,h*(1.22-.73*now.spill+.45*lag))
  set(f.tip,tx,ty,h)
  f.opacity *= .43+.57*smooth(.14,.39,h)
  f.intensity = now.foam*(.96+.96*now.face)*(.43+.77*tuft+.45*now.roll)
  f.shaft = 1.08+.9*now.roll-.78*now.face
  f.spread = .29+.37*(1-tuft)
}

// A narrow moving seam opens across its short axis. Turn the whole sheet,
// including the roots, as the top outruns the pressure pulse underneath.
function breaker(age: number, id: number, weight: number, chop: number) {
  const q = smooth(.29,.54,age)*smooth(1.24,.56,age)
  const growth = smooth(.26,.74,age)
  const d = max(0,age-.125), m = max(0,age-.548)
  const width = .043+2.5*m*m/(.20+m)
  const depth = .516+1*d+.32*smooth(.02,.83,age)
  const height = smooth(-.19,.397,age)*(.546+.155*q-.024*growth)
  const shear = .248+.11*sin(id*.7)+.48*q-.32*growth
  const twist = -.08-.317*sin(3.64*age+.15*id)
  const mask = weight*smooth(-.16,.151,age)*smooth(2.08,1.55,age)
  const bend=.5+.5*cos(id*3.09)
  const rot = .016+.387*bend-.206*q*bend+.269*growth+.085*chop*sin(3.4*age+.86*id)
  const baseX = .02+.62*width, baseY = .02+.666*depth
  return { kind:'breaker' as const, age,id,q,growth,width,depth,height,shear,twist,mask,
    baseX,baseY,bend,ratio:(baseY+.19)/(baseX+.19),radius:sqrt(baseX*baseY),chop,
    c:cos(rot),s:sin(rot) }
}
type Breaker = ReturnType<typeof breaker>

function rotated(p: Vec3, a: Breaker, x: number, y: number, z: number) {
  set(p,x*a.c+y*a.s,y*a.c-x*a.s,z)
}
function breakingTrace(f: Filament, u: number, a: Breaker, coupling: number) {
  const {age,id:n,q,growth:g,width:W,depth:D,height:H,shear:s,twist,chop}=a
  const theta = TAU*u+.21*sin(n*.81)
  const comb = 97*theta+6.9*sin(3*theta+2*age)+4.1*cos(5*theta-2*age+n)
  const tuft = .5+.5*cos(comb)
  const b = theta-(.009+.0016*cos(theta*6))*sin(comb)+twist
  const co = cos(b), si = sin(b)
  const w = chop*(.22*sin(3*b+2.8*age+.71*n)+.13*cos(5*b-2*age-.81*n))
  const w2 = chop*(.075*cos(7*b+age*5)+.044*cos(12*b+age*3.21))
  const yaw = .47*cos(4.64*age-.43*n)
  const sx = s*(1.09*si+.21*sin(3*si))
  const bx = a.baseX*co*(1+w)+sx*a.baseY, by = a.baseY*si*(1+w)
  const neck = .65-.9*smooth(.41,1.34,age)
  const outward = 1+.8*w+.54*w2
  const curl = chop*(.73*q*sin(b+.81)+.75*g*cos(3*b+3.34*age+n))
  const wave = a.mask*chop*(.09*sin(4*b+6*age+n)+.054*cos(8*b+3.7*age)+
    .033*cos(19*b+2*age)+.079*(tuft-.52))
  // A trough moves from the near shoulder across the seam. One side
  // curls over while the other is already falling into the next trough.
  const fall = smooth(.68+.14*si,1.182+.19*si,age)*smooth(1.72,1.13,age)
  const lip = smooth(.41,.74,age)*smooth(1.16,.84,age)
  const collapse = .18*si*si*(1-g)+.376*fall*(.92-.62*co)-.126*lip*sin(2*b-3.5*age+n*.19)
  const h = H*(1+.32*w-.166*q*co+.08*curl)+wave-.061*g*si-.14*(1-g)*abs(si)-
    coupling*(collapse*(.51+.49*a.bend)+.057*g-.105*q*cos(5*si-7*age+.44*n)+.079*si)
  const tx = W*co*outward+D*sx+chop*.09*sin(4*b+3.21*age+n)+.129*curl+.12*yaw
  const ty = D*si*outward+.54*g*curl+.32*yaw+.31*fall*coupling
  const carry=coupling*(.34+.66*q)
  rotated(f.root,a,bx+(neck+.28*carry)*co-.25*curl,by+(neck+.15*carry)*si,-.066+.126*carry)
  rotated(f.knee,a,bx-.07*curl+.17*carry*co,by+.04*w,.052-.098*carry)
  rotated(f.neck,a,bx-.21*curl-.165*carry*co,by+.16*curl,h*(1.12-.43*g+.19*carry))
  rotated(f.tip,a,tx,ty,h)
  f.opacity = a.mask
  f.intensity = max(0,(1.095+1.231*g)*(.66+.74*tuft+.35*curl)*(1-.55*q)*(1-.24*fall))
  f.shaft = (.485+.874*g)*(1-.32*coupling*lip)
  f.spread = .31+.42*(1-tuft)
}

function jet(age: number, spec: Ripple, weight: number, chop: number, style: 'bloom'|'wave'|'train'|'spring'='train') {
  const rough = (spec.roughness ?? .073)*chop
  const delay = .201+.086*rough
  const a = max(0,age-delay)
  const gain = spec.height ?? 1
  const scale = spec.radius ?? 1
  const flare = style==='bloom'?smooth(.53,.795,age):smooth(.23,.63,age)
  const bloom = style==='bloom'
  const d=max(0,age-.557)
  const lip = bloom ? .026+.294*smooth(-.02,.44,age)+3.87*d*d/(d+.106) : .015+2.97*a*a/(a+.169)
  // The neck continues spreading more slowly after the rim has broken.
  const active = style==='train' || style==='spring'
  const radius = bloom ? .012+.251*smooth(.01,.26,age)+1.47*max(0,age-.523) : .016+1.31*a**1.32*(active?1/(1+(style==='spring' ? .28 : .15)*a**4):1)
  const height = gain*smooth(-.047,.238,age)*(.656+.041*sin(age*4.8)-.106*smooth(.72,1.16,age))
  const mask = weight*smooth(-.08,.133,age)*(active?smooth(1.73,1.279,age):smooth(1.27,.825,age))
  const tilt = style==='wave' && (spec.skew??0)<0 ? .31*smooth(.26,.62,age) : (.319*smooth(.13,.31,age)*smooth(.59,.39,age)-.035*smooth(.68,.9,age))*(1-.59*rough)*(active?1:.22)
  const skew=(spec.skew??0)*sin(Math.PI*smooth(-.08,active?1.73:1.27,age))
  // Rougher, faster impacts leave a longer disturbance behind them.
  const recoil=.197+.74*smooth(.057,.224,rough)+.56*smooth(1,1.204,spec.rate??1)
  return {kind:'jet' as const,age,skew,recoil,spec,weight,chop,flare,lip,radius,height,mask,tilt,scale,rough,style,
    cx:spec.x??0,cy:spec.y??0,spin:(spec.spin??0)*flare,teeth:spec.teeth??76}
}
type Jet = ReturnType<typeof jet>
function jetTrace(f: Filament, u: number, j: Jet, coupling: number) {
  const a=TAU*u
  // A delayed side uncoils after the leading side has already opened.
  // Zero lag at birth and death keeps the entire contour continuous.
  const curl=j.skew*cos(a)
  if(curl) j=jet(j.age-curl,j.spec,j.weight,j.chop,j.style)
  const {age,height:H,radius:R,flare:g,cx,cy,scale,spin,rough,teeth,style}=j
  const tooth=teeth*a+2.8*sin(4*a+.63*age)+1.72*cos(9*a-1.62*age)
  const k=.5+.5*cos(tooth)
  const theta=a-(.91-.41*g)*sin(tooth)/teeth
  const x=cos(theta+spin), y=sin(theta+spin)
  const ruffle=rough*(.16*sin(4*a+3.64*age)+.082*cos(7*a-4.15*age)+.061*sin(12*a+age*4.8))
  const group=rough*(.043*cos(21*a+age*6)+.04*sin(35*a-4.3*age))
  const bud=style==='bloom'?coupling*smooth(.755,.576,age):0
  const gather=1-bud*(.256+.131*sin(41*a+1.4*age)+.20*cos(17*a-2.1*age))
  const lip=max(.006,j.lip*gather+.014*k+.009*cos(3*a+age)+.007*sin(13*a+age)+
    (ruffle+group)*smooth(.021,.38,age)*(1-.56*bud))
  const foot=R+.65-.93*smooth(.23,.59,age)+bud*.85+coupling*(.2+.066*g)
  const neck=max(.03,R-.027-.026*g+.32*ruffle)
  const h=H-.76*curl+bud*(.07*k-.102)-.012*(1-k)+.009*cos(12*a+.7*age)-j.tilt*lip*y+
    ((.54-.33*bud)*ruffle+group+.083*rough*(k-.5))*smooth(.08,.32,age)
  const nx=cos(theta+spin*.34),ny=sin(theta+spin*.34)
  const footHeight=.037+.183*g+coupling*(.085+.121*g)+.083*bud
  const knee=neck+.21*bud+.04*coupling
  set(f.root,cx+scale*cos(a)*foot,cy+scale*sin(a)*foot,footHeight)
  set(f.knee,cx+scale*cos(theta)*knee,cy+scale*sin(theta)*knee,H*(.277+.36*g-.36*bud+.135*coupling*g))
  set(f.neck,cx+scale*nx*neck,cy+scale*ny*neck,h*(.90-.16*g-.095*bud))
  set(f.tip,cx+scale*x*lip,cy+scale*y*lip,h)
  f.opacity=j.mask*(.46+.22*g+(.54-.22*g)*k)
  f.intensity=(.078+1.17*g+.54*smooth(.25,.52,age)+.38*rough)*(.42+.97*k+.11*rough)
  f.shaft=.088+2.15*smooth(.436,.848,age)+.29*rough+coupling*.5*smooth(.09,.31,age)*smooth(.58,.37,age)
  if (style==='wave') f.shaft*=.68
  if (style==='train') {
    f.intensity*=1.23
    f.shaft*=1-.49*smooth(.92,1.26,age)
  }
  if (style==='bloom') {
    f.intensity*=1.31*(1-.932*bud)
    f.shaft+=4.51*bud
  }
  f.spread=.074+.256*g+.38*rough+.24*bud
}

type Front = Stream | Breaker | Jet
const cues: Ripple[] = [
  {at:2.135,roughness:1.04,teeth:89,rate:.927,spin:.15},
  {at:7.154,x:.031,y:.06,roughness:.09,spin:-.48,rate:1.045,skew:.208,height:1.0},
  {at:7.895,x:.205,y:.036,roughness:.158,rate:1.146,spin:.17,skew:-.107,height:.78},
  {at:8.61,roughness:.042,rate:.995,teeth:54,height:1.062},
  {at:9.735,roughness:.07,rate:1.163,teeth:64,height:1.085},
]
const rain: Ripple[] = [
  {at:0,x:-.63,y:.18,height:.45,radius:.53,rate:1.24},
  {at:.51,x:.57,y:-.26,height:.54,radius:.74,rate:1.19},
  {at:1.08,x:-.23,y:-.45,height:.39,radius:.60,rate:1.44},
  {at:1.61,x:.67,y:.47,height:.48,radius:.54,rate:1.19},
  {at:2.16,x:-.14,y:.25,height:.63,radius:.88,rate:1.1},
  {at:2.84,x:-.94,y:-.5,height:.34,radius:.47,rate:1.53},
  {at:3.06,x:.88,y:-.34,height:.29,radius:.48,rate:1.57},
  {at:3.57,x:-.13,y:-.31,height:.47,radius:.66,rate:1.45},
]
const wrap = (x: number,period: number) => x - Math.floor(x/period)*period
function gather(pattern: Current,time: number,chop: number, stable: boolean, track?:RippleTrack) {
  const fronts: Front[] = []
  // During a morph keep a given front in the same slot, even if an older
  // one ends. Normal renders skip invisible slots and their GPU instances.
  const count = pattern==='rain' && track ? track.events.length : currentCounts[pattern]
  const slots = stable ? new Array<Front | undefined>(count) : undefined
  const add = (a: Front, slot: number) => {
    if (a.mask <= 0) return
    fronts.push(a)
    if(slots) slots[slot]=a
  }
  switch (pattern) {
    case 'undertow': {
      const t = wrap(time,12)
      // The first two folds straddle the seam. They use the same local time on both sides.
      const local = t<6?t:t-12
      const surf = smooth(-1.66,-1.02,local)*smooth(2.099,1.65,local)
      if (surf) {
        const last=breaker((local+1.42)*.601,3,surf*.73*smooth(.79,-.19,local),chop*.91)
        const wave=breaker((local+.131)*.376,9,surf*.811,chop*.82)
        const angle=.44-.182*wave.growth
        wave.bend=.73
        wave.c=cos(angle)
        wave.s=sin(angle)
        add(last,2)
        add(wave,3)
        add(stream((local+.27)*.395,4,surf*.33,chop*.872),4)
        add(stream((local-.58)*.326,6,surf*.21,chop*1.043),5)
      }
      if (t>1.32 && t<2.68) add(jet((t-1.345)*1.039,
        {roughness:.46,height:.72,radius:1.191,spin:.344},smooth(1.57,2.02,t),chop,'wave'),7)
      const e = smooth(2.87,3.4,t)*smooth(7.83,7.05,t)
      if (e) for(let i=0;i<3;i++) add(breaker(t-3.169-i*34/24,i,e,chop),i+2)
      for (const [index,cue] of cues.entries()) {
        const age = (t-cue.at!)*cue.rate!
        if(age>-.08 && age<1.73) add(jet(age,cue,1,chop,cue.at!<3?'bloom':cue.at!<8?'wave':'train'),6+index%2)
      }
      break
    }
    case 'surge': {
      const center = Math.round(time*24/17)
      for (let i=center-3;i<=center+3;i++) add(stream(time-i*17/24,i,1,chop),wrap(i+3,7))
      break
    }
    case 'breaker': {
      const n = Math.floor(time*24/34)
      for(let j=n-2;j<=n+1;j++) add(breaker(time-j*34/24,j,1,chop),wrap(j+2,4))
      break
    }
    case 'spring': {
      // Original rolling Spring. Carry the last pulse over the loop boundary.
      // Emit once per pattern second, preserving the original 1.03 s envelope.
      const local = wrap(time, springPeriod)
      for (let i=0; i<currentCounts.spring; i++) {
        const age = wrap((local-i)*1.03+.08,springPeriod*1.03)-.08
        const cue = {roughness:.114+.068*cos(i*.91),spin:.071*sin(i*1.72)}
        if (age < 1.73) add(jet(age,cue,1,chop,'spring'),i)
      }
      break
    }
    case 'gyre': {
      const interval = .778
      const n = Math.floor((time+.08)/interval)
      for(let i=n-2;i<=n;i++) {
        const cue = {x:.18*sin(1.3*i),y:.16*cos(1.73*i),roughness:.94,spin:1.51,teeth:53}
        add(jet(time-i*interval,cue,1,chop),wrap(i+1,currentCounts[pattern]))
      }
      break
    }
    case 'rain':
      if (track) {
        for (const [index,cue] of track.events.entries()) {
          let dt=time-(cue.at??0)
          if (track.period) dt=wrap(dt,track.period)
          const age=dt*(cue.rate??1)-.08
          if (age>-.08 && age<1.73) add(jet(age,cue,1,chop),index)
        }
      } else {
        for(const [index,cue] of rain.entries()) {
          const age = wrap((time-cue.at!)*cue.rate!+.08,4.22*cue.rate!)-.08
          add(jet(age,cue,1,chop),index)
        }
      }
      break
  }
  const period = pattern==='spring' ? springPeriod : pattern==='rain' && track?.period || 12
  return {fronts, slots, phase:(time%period)*TAU/period}
}

/** The same pressure profile controls the web, the neck and the moving tip. */
function model({fronts, slots, phase}: ReturnType<typeof gather>, time: number, scale: number, chop: number, coupling: number) {
  const s = sample(), mid = sample(), tail = sample()
  let flowing=0,breaking=0
  for(const a of fronts) {
    if(a.kind==='stream') flowing=max(flowing,a.mask)
    if(a.kind==='breaker') breaking=max(breaking,a.mask)
  }
  const fluid = max(flowing,breaking)
  // Two crossed modes advect all parts of the wave. Their derivatives
  // cancel in the plane, so the first-order flow preserves local area.
  const warp = coupling*chop
  const width = .064+.158*fluid-.197*flowing
  const vel = {x:0,y:0,z:0}
  function driftAt(x: number,y: number) {
    const a=3.13*x+phase*5, b=3.13*y-phase*7
    const c=5.73*x-3.47*y-phase*10
    const d=2.15*x+4.36*y+phase*4
    const short=.32*sin(c)
    vel.x=width*(sin(a)*cos(b)+.61*short-.49*cos(d))
    vel.y=width*(short-cos(a)*sin(b)+.24*cos(d))
    vel.z=(.04+.065*fluid-.127*flowing)*(cos(c)*sin(d)+.63*sin(b-a))
  }
  function advect(p:Vec3, weight:number) {
    driftAt(p[0],p[1])
    p[0]+=vel.x*warp*weight
    p[1]+=vel.y*warp*weight
    p[2]+=vel.z*warp*weight
  }
  function field(k: Knot) {
    const x=k.x*scale, y=k.y*scale
    let dx=0,dy=0,z=0,lift=0,power=0,disturbance=0,mask=1
    let relief=0,carryX=0,carryY=0,shade=1,tug=0
    for (const a of fronts) {
      if(a.kind==='stream') {
        if (abs(y+2.37*a.age)>2.9+chop) continue
        follow(s,x,a.age,a.id,a.choppiness)
        const d=(y-s.y)/sqrt(1+.55*s.slope*s.slope)
        const g=a.mask/(1+(d/.42)**2), p=a.mask/(1+(d/.224)**4)
        dx+=(.41*s.x+.29*s.slope*d)*g
        dy+=(-.73*d-.11*s.spill)*g
        z+=s.height*(.41*g+.24*p)-.073*g
        // The displaced bed has a raised windward side and a trough in
        // its wake. Spatial derivatives rotate the wave's direction of pull.
        const wake=a.mask/(1+((d+.45)/.35)**2)
        const slack=a.mask/(1+((d-.39)/.41)**2)
        relief+=.27*(g-.62*wake-.82*slack)*s.height+.045*(s.face-.53)*p
        carryX+=.19*s.x*g+.099*s.slope*(wake-slack)
        carryY+=.105*(slack-wake)-.055*s.spill*p
        shade*=1-.74*wake
        tug=max(tug,.078*g)
        power=max(power,.162*p)
        disturbance=max(disturbance,g)
      } else if(a.kind==='breaker') {
        const Y=y*a.c+x*a.s
        const X=x*a.c-y*a.s-a.shear*Y-.048*sin(4.1*Y+a.id)
        const d=sqrt(X*X*a.ratio+Y*Y/a.ratio)-a.radius
        const g=a.mask/(1+(d/.313)**2)
        const p=a.mask/(1+(d/.20)**4)
        const r=sqrt(X*X+Y*Y+.001)
        dx-=(X*a.c+Y*a.s)/r*d*.65*g
        dy-=(Y*a.c-X*a.s)/r*d*.47*g
        z=max(z,a.height*(.42*g+.13*p))
        const w=a.mask/(1+((d-.41)/.36)**2)
        relief+=a.height*(.123*g-.385*w-.252*p)
        k.bendX-=.064*p*a.c
        k.bendY+=.067*p*a.s
        carryX-=(X*a.c+Y*a.s)/r*(.064*g+.161*w)
        carryY-=(Y*a.c-X*a.s)/r*(.057*g+.149*w)
        tug=max(tug,.09*g)
        shade*=1-.552*w-.39*p
        power=max(power,.094*p)
        disturbance=max(disturbance,g)
      } else {
        const X=(x-a.cx)/a.scale,Y=(y-a.cy)/a.scale
        const r=sqrt(X*X+Y*Y+.0002)
        const offset=a.skew*X/r
        const shift=offset*(1.31*1.32*max(.001,a.age-.201)**.32)
        const d=r-a.radius+shift+.032*chop*cos(8*X+10*Y)
        const spring = a.style==='spring'
        const front=a.mask/(1+(d/(spring ? .177 : .181))**4)
        const tube=a.mask/(1+(d/.34)**2)
        const glint=a.mask*exp(-d*d/.018)
        const pull=-d*(.57*front+.18*tube)+.033*front*sin(11*X+6*Y)
        const turn=a.spin*front*.12
        dx+=a.scale*(X/r*pull-Y*turn)
        dy+=a.scale*(Y/r*pull+X*turn)
        mask*=1-(.91-.14*coupling)*a.mask*smooth(-.03+.13*coupling,.096+.17*coupling,d)*smooth(max(a.lip+.04,a.radius+.17),a.radius+.09,r)*smooth(.23,.63,a.age)
        const tip=a.scale*(-.23*d+.044*(a.lip-a.radius))*front
        k.bendX+=X/r*tip
        k.bendY+=Y/r*tip
        z+=a.height*(.413*tube+.093*front)*(1-.38*a.flare)
        lift+=a.height*(spring ? .049*tube+.047*front : .039*tube+.038*front)
        // A compact neck stretches the fabric into a cone. As the lip
        // outruns the neck it leaves an elevated pool inside, and casts a
        // moving shadow on the outside of the returning wave.
        const pool=a.mask*smooth(.15,-.34,d)*a.flare
        const wake=a.mask/(1+((d-.51)/.37)**2)
        const bud=a.style==='bloom'?a.mask*smooth(.68,.487,a.age):0
        // A packet of capillary waves leaves the neck. Its orbital
        // displacement is in quadrature, so the trough also moves sideways.
        const envelope=a.recoil*a.mask*smooth(-.46,.19,d)*smooth(2.56,.36,d)*smooth(-.04,.22,a.age)
        const wakePhase=6.71*r-12.04*a.age+.21*chop*sin(4*X-3*Y)
        const radial=.091*envelope*cos(wakePhase)
        const turning=a.scale*((.048+.019*a.flare)*tube+.096*pool+radial)*smooth(0,.19,r)
        const pulling=a.scale*(.32*d*tube-.084*wake)
        carryX+=(X*(pulling+turning)-Y*.23*turn)*(1/r)
        carryY+=(Y*(pulling+turning)+X*.23*turn)*(1/r)
        const cap=a.height*((.023+.054*a.flare)*tube+.185*pool-.106*wake)-.59*offset*tube
        relief+=cap+.082*envelope*sin(wakePhase)
        tug=max(tug,.026*tube+.009*pool)
        shade*=1-.52*wake+.265*tube+.867*pool
        shade*=1-.92*bud*smooth(1.16,.82,r)
        shade*=1-.836*a.mask*(1-smooth(.16,.38,d))*(1-a.flare)
        if (bud) {
          const wave=bud*exp(-((r-1.12)**2)/.122)
          shade+=1.71*wave
          relief+=.169*wave
          power+=.48*wave
        }
        power+=glint*.121+.063*front
      }
    }
    const drift=.33+.69*fluid
    k.baseX=dx+(.018+.036*fluid)*chop*sin(3.6*y+2.9*x+.7*time)+.023*(k.random-.5)
    k.baseY=dy+(.022+.014*fluid)*chop*cos(4*x-1.5*y+.33*time)
    k.baseZ=z-.082*fluid+drift*.082*chop*sin(4.9*x+1.2*time+3*y)*cos(3.24*y-1.5*time+x)
    k.lift=.062+lift+.056*disturbance+.036*(k.random-.5)
    driftAt(x+dx,y+dy)
    const carrier=phase*12+3.9*y-1.54*x
    const roll=.095*fluid*(1-flowing)*warp
    k.baseX+=coupling*carryX+vel.x*warp+.52*roll*sin(carrier)
    k.baseY-=roll*sin(carrier)
    k.baseZ+=roll*cos(carrier)
    k.baseY+=coupling*carryY+vel.y*warp
    k.baseZ+=coupling*relief+vel.z*warp
    k.lift+=coupling*tug
    k.energy=(.031+.047*k.random+power)*(1-.47*coupling)
    k.opacity*=lerp(1,shade*(.871+.42*disturbance-.779*flowing),coupling)
    k.opacity*=mask*lerp(.789,.674-.25*disturbance,fluid)
  }
  function trace(f: Filament,u: number,_t: number,_v: number,index: number) {
    const a=(slots ?? fronts)[index]
    if(!a) { f.opacity=0; return }
    if(a.kind==='jet') jetTrace(f,u,a,coupling)
    else if(a.kind==='breaker') breakingTrace(f,u,a,coupling)
    else streamTrace(f,u,a,s,mid,tail,coupling)
    if (warp && f.opacity) {
      const w = a.kind === 'jet' ? (a.style === 'train' ? .081 : .24) : a.kind === 'stream' ? .68 : .41
      advect(f.root,.88*w)
      advect(f.knee,.89*w)
      advect(f.neck,1.21*w)
      advect(f.tip,1.12*w)
    }
  }
  return {field,trace,paths:slots?.length ?? fronts.length}
}

export type CurrentModel = ReturnType<typeof model>

export function currentModel(m: Material,t: number, stable = false, track?:RippleTrack) {
  if(!isCurrent(m.pattern)) return
  if(m.pattern==='plume') return springModel(m,t,stable)
  const chop=.53+.99*m.turbulence
  const focus = m.pattern==='rain' && track?.period
    ? detailTime('undertow',(t%track.period)*12/track.period) : detailTime(m.pattern,t)
  return model(gather(m.pattern,t,chop,stable,track),focus,m.scale,chop,m.coupling)
}
