import type { Material } from './settings.js'
import type { Knot } from './field.js'
import type { Filament, Vec3 } from './traces.js'
import { smooth, TAU } from './math.js'

/**
 * A pressure column pokes through the pool left by an older wave. Its base
 * pinches in, then relaxes as the lip spreads. The bed is sampled in material
 * coordinates so a row can sink, turn sideways, and climb the next swell.
 */
export const springPeriod = 6
const { exp, abs, sqrt, sin, cos, max } = Math
// Onset, rate, height, expansion of the shoulder, bank, lag, spin and teeth.
// Unequal intervals keep adjacent pulses at different stages of release.
const score = [
  [0,     1,     .714, .216,  .000,  .000,  .025, 82],
  [1.079, 1.139, .707, .339, -.056,  .042, -.076, 72],
  [2.004, 1.023, .674, .296, -.128,  .097, -.359, 70],
  [3.081, .838,  .718, .218,  .039, -.115,  .242, 66],
  [4.41,  1.026, .62,  .347, -.063, -.058,  .373, 78],
  [5.288, 1,     .661, .457,  .124,  .007,  .061, 76],
] as const
export const springSlots = score.length

function pulse(id: number, time: number) {
  const [start, rate, height, throwOut, bank, lag, spin, teeth] = score[id]
  const dt = time - start + .052/rate
  const age = (dt - springPeriod*Math.floor(dt/springPeriod))*rate - .052
  const weight = smooth(-.052,.042,age)*smooth(1.67,1.241,age)
  const open = smooth(.17,.58,age)
  const amp = height*smooth(-.135,.163,age)-.066*smooth(.57,.96,age)
  const roll = .271*smooth(.11,.33,age)*smooth(.58,.416,age)
  const scale = 3.23-.78*throwOut
  const e = max(0,age-.137)
  const radius = .016+1.078*e**1.12+throwOut*smooth(.348,.91,age)
  const lip = .006+scale*e*e/(e+.21)
  const tilt = lag*sin(Math.PI*smooth(-.052,1.67,age))
  return {age,radius,lip,weight,amp,roll,bank,tilt,spin,teeth,open,throwOut,scale}
}
type Pulse = ReturnType<typeof pulse>

function point(p: Vec3, r: number, a: number, z: number) {
  p[0]=r*cos(a)
  p[1]=r*sin(a)
  p[2]=z
}

export function springModel(m: Material, t: number, stable: boolean) {
  const time = t % springPeriod
  const phase = TAU*time/springPeriod
  const waves: Pulse[] = []
  for (let i=0; i<springSlots; i++) {
    const w = pulse(i,time)
    if (stable || w.weight>0) waves.push(w)
  }
  const carry=m.coupling
  const chop=.4+3.5*m.turbulence

  function field(k: Knot) {
    const x=k.x*m.scale, y=k.y*m.scale
    const r=sqrt(x*x+y*y+.00002), nx=x/r, ny=y/r
    const phi = Math.atan2(y,x)
    let shade=1, radial=0, turn=0, h=0, power=0, width=0, tilt=0
    for (const w of waves) {
      const {radius:R,open,weight,amp:H,age:u,lip:L}=w
      if (weight<=0) continue
      const delay=w.tilt*nx
      const d=r-R+1.24*delay+.014*chop*cos(5*x+6*y+2*phase)
      // Smooth the absolute distance inside the narrow throat. A hard cusp
      // made an anchor change direction instantly as the wave passed it.
      const pull=weight*exp(-sqrt(d*d+.000025)*4.1)
      const envelope=weight/(1+(d/.355)**2)
      const inside=smooth(.068,-.293,d)*weight
      const tip=weight*exp(-d*d/.016)
      const pool=smooth(.18,-.267,d)*weight*open
      const wet=weight*exp(-((d-.53)**2)/.143)
      // A small trailing wave moves radially and vertically a quarter cycle
      // apart. This is why the dark water visibly orbits under a passing rim.
      const wakePhase=8.11*r-14.31*u+.22*sin(4*phi+phase)
      const wake=carry*weight*smooth(-.26,.31,d)*smooth(2.44,.53,d)*smooth(-.01,.22,u)
      h+=H*(.262*envelope+.192*tip+.108*pool-.172*wet)+.042*wake*sin(wakePhase)-.57*delay*envelope
      const crest=smooth(.52,.727,u)*smooth(1.534,.862,u)*carry
      h+=crest*(.068*pool+.067*envelope+.014*tip)-.032*wet
      radial+=carry*(-.463*d*envelope-.124*pull-.049*wet+.033*inside)+.057*wake*cos(wakePhase)
      turn+=.37*w.spin*r*envelope*open*carry
      tilt+=-.069*pull+.027*envelope*(L-R)
      shade*=1-.39*smooth(.044,.201,d)*smooth(1.45,.71,d)*weight+.252*wet+.274*inside
      shade*=1-.34*tip-.156*envelope-.543*smooth(.182,.456,u)*smooth(.976,.789,u)*smooth(.81,.138,d)
      shade*=1+crest*(.213*tip+.232*pool)
      power+=.051*envelope+.036*tip
      width+=.049*pull+.052*wet
    }
    const q=radial*smooth(.01,.185,r)+.018*carry*chop*sin(3*phi-5*phase+3*r)
    k.baseX=q*nx-turn*ny
    k.baseY=q*ny+turn*nx
    k.baseZ=h+.039*chop*sin(7*r-6*phase+.7*sin(5*phi))+.003
    k.lift=.021+.192*width+.027*(k.random-.5)
    k.energy=.012+power+.019*k.random
    k.bendX=tilt*nx
    k.bendY=tilt*ny
    k.opacity*=shade*(1.118-.556*smooth(-.28,.58,y))
  }

  function trace(f: Filament,u: number,_t: number,_v: number,index: number) {
    const w=waves[index]
    if (!w.weight) { f.opacity=0; return }
    const {amp:H,weight,roll,age,teeth,open:g}=w
    const a=TAU*u, x=cos(a), y=sin(a)
    const comb=teeth*a+1.81*sin(4*a+age)+.7*cos(6*a-1.64*age)
    const k=.5+.5*cos(comb)
    const theta=a-(.74-.29*g)*sin(comb)/teeth
    const delay=w.tilt*x, e=max(0,age-delay-.137)
    const R=w.radius-1.24*delay
    const L=.006+w.scale*e*e/(e+.21)
    const surface=.022*k+.009*sin(9*a+age)+.014*g*sin(41*a+age*2.8)+.008*g*sin(57*a+age*3.9)
    const h=H-L*(roll*y-w.bank*x)+chop*surface-.84*delay
    const neck=max(.009,R-.065*g)
    const foot=R+carry*(.678-.726*smooth(.29,.585,age))
    const rise=carry*smooth(.46,.747,age)*smooth(1.626,1.086,age)
    point(f.root,foot,a,.058+.196*g+.206*rise)
    point(f.knee,neck+.009+.144*rise,a,H*(.239+.264*g)+.202*rise)
    point(f.neck,neck+.374*rise,theta+.26*w.spin*g,h*(.81-.184*g)+.212*rise)
    point(f.tip,L+.023*k+.014*g*cos(31*a+age),theta+w.spin*g,h)
    // Reduce emission on the near wall. Fine sections silhouette against
    // the light coming through the opposite side of the sheet.
    const side=smooth(-.18,.07,y)
    const close=smooth(.54,.336,age)
    const tooth=.5+.5*cos(37*a+.991*sin(5*a+.83*age))
    const edge=smooth(.65,.997,abs(x))
    const bulb=smooth(.401,.234,age)
    // A quadratic shoulder keeps opacity and its velocity continuous at 1.
    const opacity=weight*(.6+.4*k)*(.75+.25*smooth(-.2,.16,y))*(1+.52*close+.404*bulb)
    f.opacity=opacity<.84 ? opacity : 1 - max(0,1.16-opacity)**2/.64
    f.opacity*=1-.58*close*(.13+.87*side)
    f.intensity=(.00092+.095*smooth(.102,.261,age)+1.487*smooth(.291,.465,age))*(.618+.85*k)
    f.intensity*=(1-.95*smooth(.48,.699,age)*smooth(-.06,.32,y)+.433*g)*(1+.26*close)*(1-.43*bulb*(1-edge))
    f.shaft=(.246+1.84*smooth(.272,.624,age))*(1-.82*smooth(.55,.78,age)*smooth(.03,.61,y))
    f.shaft*=.54+.53*side+.38*g+.53*close*(1-side)*tooth
    f.shaft+=bulb*(.163+1.176*edge)
    f.shaft*=1-.804*close*(1-side)
    f.shaft+=.33*close*side
    const bank=smooth(.21,.45,w.throwOut)*g
    f.shaft*=1+bank*(2.91-3.48*side)+1.231*rise*(1-side)
    f.intensity*=1+bank*(.135-.57*side)+.121*rise
    f.spread=.089+.852*g
  }
  return {field,trace,paths:waves.length}
}
