import type { Trace, Vec3 } from './traces.js'
import { TAU } from './math.js'

const { sin, cos } = Math
const PI = Math.PI
function point(p: Vec3, a: number, r: number, h: number) {
  p[0]=cos(a)*r
  p[1]=sin(a)*r
  p[2]=h
}

// An overhand knot on a torus. The feet sit along its inside and rotate
// against the rim so that each crossing is visible through the fine fibers.
const knot: Trace = (f,u,t) => {
  const x=TAU*u
  const theta=x*2+t*.53
  const wave=3*x-1.26*t
  const r=.809+.303*cos(wave)
  const z=.37+.39*sin(wave)
  const twist=.24+.44*cos(6*x+t*3.1)
  const n=.03*sin(21*x-3*t)
  point(f.root,theta-.45,r-.21,z-.14+.09*cos(3*x+t))
  point(f.knee,theta-.35,r-.28+.31*twist,z-.17)
  point(f.neck,theta-.09,r+n+.11,z+twist*.18)
  point(f.tip,theta,r+n,z)
  f.intensity=.59+.67*(.5+.5*sin(6*x-2.77*t))**5
  f.spread=.58+.37*cos(24*x+t)
  f.opacity=.92
}

// A rising bell with a scalloped lip. Two concentric surfaces are woven
// with different winding directions and a shared breathing cycle.
const medusa: Trace = (f,u,t,v,j) => {
  const a=TAU*u+.24*t,sign=j?1:-1
  const p=t*3.6+.2*sin(5*a+t)
  const noise=.14*sin(6*a+1.4*t)+.028*sin(26*a-5*t)+.06*cos(9*a+t)
  const r=.64+.198*sin(p)+noise-.128*j
  const h=.22+.12*cos(p)+.052*sin(11*a+2*t)
  point(f.root,a-sign*.66,.091,.86+.09*cos(p))
  point(f.knee,a-sign*.56,.29+.05*sin(4*a),1.04+.22*cos(p))
  point(f.neck,a+sign*.43,r+.416,h+.28)
  point(f.tip,a,r,h)
  f.intensity=.47+.41*(1+sin(8*a+t*3.5))
  f.opacity=.9-.35*j
  f.spread=.67+.56*cos(8*a+t)
}

const twist: Trace = (f,u,t,v,j) => {
  const x=5.4*(u-.5),a=x*4.13+PI*j+t*3.46
  const w=.39+.14*sin(x*1.58-t*2.32)
  const n=.039*sin(25*x+4*t)
  const set=(p: Vec3,dx: number,r: number,q: number,z: number)=>{
    p[0]=x+dx
    p[1]=r*cos(a+q)
    p[2]=z+r*sin(a+q)
  }
  set(f.root,-.46,.03,-.4,.21)
  set(f.knee,-.29,.174,-.146,.22)
  set(f.neck,.04,w+n,.56,.25)
  set(f.tip,0,w+n,0,.25)
  f.intensity=.75+.58*cos(a+2*x)**2
  f.spread=.71+.43*sin(8*x+t*2)
  f.opacity=.94*Math.min(1,u*8,(1-u)*8)
}

// A closed, fluted surface for the Overtone cover. The same callback powers
// the browser example and its two screens in the launch film.
const shell: Trace = (f,u,t,level) => {
  const {pow}=Math
  const a=u*PI*2
  const phase=a+t*.43
  const ridge=sin(5*a+t*1.74+.52*sin(3*a+t*.4))
  const ruffle=sin(11*a-2.8*t+.16*cos(8*phase))
  const p=pow(.5+.5*cos(4*a+t*2.5),2.5)
  const bass=(level-.5)*.13
  const r=.67+.18*ridge+.086*ruffle+.023*sin(24*a+3*t)+bass
  const h=.43+.26*cos(phase*3-t*2.15)+.15*ridge+.08*ruffle+bass*p
  const bend=.84+.21*ridge+.28*cos(3*phase)
  const write=(point: Vec3,angle: number,radius: number,z: number)=>{
    point[0]=cos(angle)*radius
    point[1]=sin(angle)*radius
    point[2]=z
  }
  write(f.root,a-bend*1.54,.061+.051*sin(5*a+t),.05)
  write(f.knee,a-bend,.29+.084*sin(4*a+2.9*t),.13+h*.35)
  write(f.neck,a-bend*.32,r+.069,h+.12*sin(7*a-t))
  write(f.tip,a,r,h)
  f.spread=.82+.41*p
  f.opacity=.83+.17*sin(3*a+t)
  f.intensity=.53+.7*p+.14*ruffle
}

// An accordion of sharp folds opens in two interleaved layers.
const crown: Trace = (f,u,t,value,j) => {
  const a=TAU*u+t*.34
  const q=TAU*14*u+t*1.1
  const height=.5+.5*sin(q)
  const r=.56+.16*height+.12*cos(3*a+t*.5)+j*.22
  const lift=.17+.32*height+.11*cos(4*a+t)
  const size=.12+.2*value
  point(f.root,a-.57,.19+j*.15,.107)
  point(f.knee,a-.19,.29+j*.12,.38*height)
  point(f.neck,a+size,r-.18,lift+.26)
  point(f.tip,a,r,lift)
  f.intensity=.28+1.38*height**3
  f.opacity=j?.66:.92
  f.spread=.28+.35*height
}

// A traveling curtain viewed from below. Six soft crests ride on top
// of a slower sinusoid. The input value sets the floor of the curtain.
const aurora: Trace = (f,u,t,value,j) => {
  const x=(u-.5)*5.1
  const a=3.2*x+t*1.02+1.8*j
  const h=.27+.133*sin(a)+.19*cos(2*x-t*.82-j)
  const y=.34*sin(a)+.15*cos(8*x-t)+.36*(j-1)
  const p=.5+.5*sin(2*a+1.8*t)
  const v=h+.11*sin(6*a+2*t)*sin(x*4-t)*value
  f.root[0]=x-.38; f.root[1]=y-1.18; f.root[2]=1.45+v
  f.knee[0]=x+.15; f.knee[1]=y-.7; f.knee[2]=.92+v
  f.neck[0]=x+.21; f.neck[1]=y-.13; f.neck[2]=.32+v
  f.tip[0]=x; f.tip[1]=y; f.tip[2]=v+.21*value
  f.intensity=.11+.93*p
  f.opacity=(.64+.31*sin(a*.5+t))*Math.min(1,u*8,(1-u)*8)
  f.spread=.72+.18*sin(30*x+t)
}

/** Generator functions for the sculpture presets. Can be combined with morph(). */
export const sculptures = { knot, medusa, twist, shell, crown, aurora } as const
