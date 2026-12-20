import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {buildSync} from 'esbuild'
import * as api from '../dist/fibril.js'

const { presets, defaults, resolveMaterial, Membrane, outline, morph, camera,
  project, unproject, sculptures, renderClip } = api
const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps, a+' should equal '+b+' within '+eps)
const peak=a=>a.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
const fresh=()=>({root:[0,0,0],knee:[0,0,0],neck:[0,0,0],tip:[0,0,0],intensity:1,opacity:1,spread:1})
const sample=(trace,u,time=0,v=0,j=0)=>{
  const f=fresh()
  trace(f,u,time,v,j)
  return f
}
// The clock remains internal. Exercise it through a tiny in-memory test bundle.
const entry=buildSync({entryPoints:['src/scene.ts'],bundle:true,write:false,platform:'node',format:'esm'})
const { Scene }=await import('data:text/javascript;base64,'+Buffer.from(entry.outputFiles[0].contents).toString('base64'))
function inspect(scene) {
  let result
  scene.draw({draw(mesh,data,traces,view,m,time,quality){
    result={mesh,data,traces,view,m,time,quality}
  }},16/9,'high')
  return result
}

test('Node imports both formats without requiring a DOM',()=>{
  const require=createRequire(import.meta.url)
  const cjs=require('../dist/fibril.cjs')
  assert.deepEqual(Object.keys(cjs).sort(),Object.keys(api).sort())
  assert.deepEqual(cjs.presets,presets)
  assert.equal(Object.keys(presets).length,18)
  assert.throws(()=>api.createFibril(null),/canvas/)
  assert.throws(()=>outline('M0 0 L2 4'),/DOM/)
})

test('material overrides copy values, clamp and reset on a new preset',()=>{
  const input=['#ff8293','#004488','#ffffff']
  const a=resolveMaterial({preset:'tide',palette:input,speed:19,seed:1.9,elevation:0})
  input[0]='#000000'
  assert.equal(a.palette[0],'#ff8293')
  assert.equal(a.speed,4)
  assert.equal(a.seed,1)
  assert.equal(a.elevation,5)
  const b=resolveMaterial({fray:-1},a)
  assert.equal(b.fray,0)
  assert.equal(b.speed,4)
  assert.equal(a.fray,presets.tide.fray)
  assert.deepEqual(resolveMaterial({preset:'orbit'},b),presets.orbit)
  assert.equal(resolveMaterial({background:null}).background,null)
  const m=resolveMaterial({preset:'shell'})
  const original=presets.shell.palette[0]
  m.palette[0]='#acaabb'
  assert.equal(presets.shell.palette[0],original)
})

test('invalid palette, pattern and nonfinite controls are rejected',()=>{
  for(const patch of [{preset:'constructor'},{preset:'wax'},{pattern:'__proto__'},
      {speed:Infinity},{seed:NaN},{scale:null},{palette:'mist'},
      {palette:['red','blue','white']},{palette:['#ffffff']},{background:'black'}]) {
    assert.throws(()=>resolveMaterial(patch),TypeError)
  }
})

test('triangular connectivity covers each interior edge exactly twice',()=>{
  const m=new Membrane(.7,84)
  assert.equal(m.count,m.width*m.height)
  assert.equal(m.faces.length,6*(m.width-1)*(m.height-1))
  const key=(a,b)=>Math.min(a,b)*m.count+Math.max(a,b)
  const edges=new Map()
  for(let i=0;i<m.edges.length;i+=2) {
    const k=key(m.edges[i],m.edges[i+1])
    assert.equal(edges.has(k),false)
    edges.set(k,0)
  }
  for(let i=0;i<m.faces.length;i+=3) {
    const [a,b,c]=m.faces.subarray(i,i+3)
    for(const k of [key(a,b),key(b,c),key(a,c)])edges.set(k,edges.get(k)+1)
  }
  let boundary=0
  for(const n of edges.values()) {
    assert.ok(n===1 || n===2)
    if(n===1)boundary++
  }
  assert.equal(boundary,2*(m.width+m.height)-4)
  assert.equal(m.count-edges.size+m.faces.length/3,1)
})

test('seeded mesh and fixed-step solver agree at 24, 60 and 120 fps',()=>{
  const meshes=[24,60,120].map(fps=>{
    const m=new Membrane(1,372)
    assert.equal(m.active,false)
    m.disturb(.03,-.1,1.9,.2)
    for(let i=0;i<fps;i++)m.advance(1/fps,1.9,2.3)
    assert.ok(m.active && peak(m.displacement)>.001)
    return m
  })
  for(const m of meshes.slice(1)) {
    assert.deepEqual(m.displacement,meshes[0].displacement)
    assert.deepEqual(m.velocity,meshes[0].velocity)
    assert.deepEqual(m.random,meshes[0].random)
  }
  assert.notDeepEqual(meshes[0].random,new Membrane(1,371).random)
})

test('a pulse travels, dissipates, and comes to rest',()=>{
  const m=new Membrane()
  m.disturb(0,0,1.35,.14)
  const ring=()=>m.displacement.reduce((p,v,i)=>{
    const r=Math.hypot(m.x[i],m.y[i])
    return r>.67 && r<.85?Math.max(p,Math.abs(v)):p
  },0)
  m.advance(.05)
  const start=ring()
  m.advance(.4)
  assert.ok(ring()>start+.01)
  m.advance(10)
  assert.equal(m.active,false)
  assert.equal(peak(m.velocity),0)
  assert.equal(peak(m.displacement),0)
  m.disturb(.1,.22,-1)
  m.advance(.04)
  assert.ok(Math.min(...m.displacement)<-.04)
  m.reset()
  assert.equal(peak(m.displacement),0)
})

test('solver remains finite and bounded at the fastest supported density/speed',()=>{
  const m=new Membrane(2)
  for(let i=0;i<30;i++){
    m.disturb(Math.sin(i),Math.cos(i),6,.18)
    m.advance(.06,.1,4)
  }
  assert.ok(m.velocity.every(Number.isFinite))
  assert.ok(peak(m.displacement)<1.801)
  assert.throws(()=>m.disturb(0,0,0,0))
  for(const n of [Infinity,-.01,61])assert.throws(()=>m.advance(n))
})

test('camera projection inverts over aspect, roll, orbit and elevation',()=>{
  for(const aspect of [.56,1,16/9,2.39])for(const elevation of [15,45,90]){
    const view=camera({...defaults,elevation,roll:73,orbit:-123,drift:.9},aspect,1.35)
    for(const [x,y,z] of [[0,0,0],[.41,.72,.28],[-.55,-.18,.44]]) {
      const uv=project(view,x,y,z)
      const p=unproject(view,uv.x,uv.y,z)
      close(p.x,x);close(p.y,y)
    }
  }
})

test('polyline sampling follows distance, preserves aspect and ignores repeated points',()=>{
  const line=outline([[0,0],[0,0],[10,0],[90,0],[90,10]],{size:1.8,flutter:0,width:0})
  close(sample(line,0).tip[0],-.9,1e-6)
  close(sample(line,.25).tip[0],-.4,1e-6)
  close(sample(line,.75).tip[0],.6,1e-6)
  close(sample(line,1).tip[1],-.1,1e-6)
  assert.throws(()=>outline([[0,0],[0,0]]),/length/)
  assert.throws(()=>outline([[0,0],[1,NaN]]),/finite/)
  assert.throws(()=>outline([[0,0],[1,0]],{width:-2}))
  const loop=outline([[0,0],[1,1],[0,1]],{closed:true})
  close(sample(loop,0).tip[0],sample(loop,1).tip[0])
})

test('progress prefix is hidden at zero and tracks the supplied percent',()=>{
  const line=outline([[0,0],[0,1]],{progress:true})
  assert.equal(sample(line,0,2,0).opacity,0)
  assert.equal(sample(line,.3,2,.45).opacity,1)
  assert.equal(sample(line,.6,2,.45).opacity,0)
  assert.ok(sample(line,.45,2,.45).intensity>sample(line,.3,2,.45).intensity)
  assert.ok(sample(line,.999,2,1).opacity>.36)
})

test('morph blends cubic controls, opacity and intensity, supports per-path delay',()=>{
  const a=outline([[0,0],[1,1]]),b=sculptures.shell
  for(const t of [0,.23,.84,1]) {
    const x=sample(a,t,1.1,.25),y=sample(b,t,1.1,.25)
    const m=sample(morph(a,b),t,1.1,.25)
    for(const k of ['root','knee','neck','tip'])for(let i=0;i<3;i++)close(m[k][i],.75*x[k][i]+.25*y[k][i])
    for(const k of ['opacity','intensity','spread'])close(m[k],.75*x[k]+.25*y[k])
    const byIndex=morph(a,b,(_u,_t,_v,j)=>j)
    assert.deepEqual(sample(byIndex,t,1.1,.25,0),x)
    assert.deepEqual(sample(byIndex,t,1.1,.25,1),y)
  }
  assert.throws(()=>morph(a,b,NaN))
})

test('all preset geometry is finite, reproducible and nonempty through wraps',()=>{
  for(const preset of Object.keys(presets)){
    const scene=new Scene({preset})
    for(const t of [0,.27,.759,1.0201,3.811]){
      scene.seek(t)
      const {data,traces}=inspect(scene)
      assert.ok(data.every(Number.isFinite),preset)
      assert.ok(traces.data.every(Number.isFinite),preset)
      assert.ok(traces.paths>0)
      const frame=traces.data.slice()
      scene.advance(.25)
      scene.seek(t)
      assert.deepEqual(inspect(scene).traces.data,frame)
    }
  }
})

test('transitions integrate pattern time exactly across overshoot and frame rates',()=>{
  const times=[1,24,60,120].map(fps=>{
    const s=new Scene({speed:.26})
    s.seek(.31)
    s.set({preset:'spiral',speed:1.73},.62)
    for(let i=0;i<fps;i++)s.advance(1/fps)
    assert.equal(s.transitioning,false)
    assert.equal(s.material.speed,1.73)
    return s.time
  })
  for(const t of times)close(t,.31+.62*(.26+1.73)/2+.38*1.73)
})

test('seek clears disturbances and finishes a transition with correct geometry',()=>{
  const scene=new Scene({preset:'tide'})
  scene.set({preset:'corona'},.67)
  scene.disturb(1,.5,.5,1,.3)
  scene.advance(.15)
  assert.equal(scene.mesh.active,true)
  assert.equal(scene.transitioning,true)
  assert.ok(inspect(scene).traces.data.every(Number.isFinite))
  scene.seek(.39)
  assert.deepEqual(scene.material,presets.corona)
  assert.equal(scene.time,.39)
  assert.equal(scene.mesh.active,false)
  assert.equal(scene.transitioning,false)
  assert.equal(inspect(scene).traces.paths,3)
})

test('custom field and trace receive the time, signal and path index',()=>{
  const s=new Scene({paths:3,value:.52,density:.43,pattern:'still',
    field(k,t,v){ k.lift=.1; k.energy=v+t },
    trace(f,u,t,v,j){f.tip[0]=u;f.tip[1]=v;f.tip[2]=t+j}
  })
  s.seek(.33)
  const {data,traces}=inspect(s)
  assert.equal(traces.paths,3)
  assert.ok(data[7]>.6)
  for(let j=0;j<3;j++){
    const start=j*(traces.samples+1)*16
    close(traces.data[start+13],.52,1e-6)
    close(traces.data[start+14],.33+j,1e-6)
  }
  assert.throws(()=>new Scene({paths:0}))
  assert.throws(()=>new Scene({paths:33}))
})

test('MP4 options reject invalid encodes before touching a canvas',async()=>{
  for(const invalid of [{width:321},{height:0},{seconds:0},{fps:23.5},{bitrate:-1}]){
    await assert.rejects(renderClip({},invalid),RangeError)
  }
  await assert.rejects(renderClip({},{}),/WebCodecs/)
  await assert.rejects(renderClip({}, {signal:AbortSignal.abort()}),{name:'AbortError'})
})

function frameAt(scene,t) {
  scene.seek(t)
  const {data,traces,view,time} = inspect(scene)
  return {knots:data.slice(),paths:traces.data.slice(),view,time}
}
function difference(a,b) {
  assert.equal(a.length,b.length)
  let d=0
  for(let i=0;i<a.length;i++)d=Math.max(d,Math.abs(a[i]-b[i]))
  return d
}

test('Undertow closes its geometry, lens and lighting with continuous seam velocity',()=>{
  const s=new Scene({preset:'undertow'})
  const start=frameAt(s,0)
  assert.deepEqual(frameAt(s,12),start)
  for (const t of [.125,2.5,4.125,7.875,9.125,11.75]) {
    assert.deepEqual(frameAt(s,t+12),frameAt(s,t))
  }
  const eps=1/4096
  const left=frameAt(s,12-eps),right=frameAt(s,eps)
  for(const key of ['knots','paths']){
    const avg=left[key].map((v,i)=>(v+right[key][i])/2)
    assert.ok(difference(avg,start[key])<.00005,key)
  }
})

for (const pattern of ['spring','plume']) test(pattern+' repeats six emissions with a continuous join',()=>{
  const s=new Scene({preset:'spring',pattern,coupling:pattern==='plume'?1:0})
  assert.equal(s.material.speed,.75)
  for(const t of [0,.125,.5,.875,1.5,3.25,5.75]) {
    assert.deepEqual(frameAt(s,t+6),frameAt(s,t))
  }
  const eps=1/4096
  const a=frameAt(s,6-eps),b=frameAt(s,eps),c=frameAt(s,0)
  for (const key of ['knots','paths']) {
    const mid=a[key].map((v,i)=>(v+b[key][i])/2)
    assert.ok(difference(mid,c[key])<.0001,key)
  }
  s.set({backlight:1.2})
  assert.equal(s.material.backlight,1)
  s.set({backlight:-2})
  assert.equal(s.material.backlight,0)
})

test('all current phases stay finite, including dormant fronts and the release',()=>{
  for(const preset of ['undertow','breaker','spring','gyre','surge','rain']){
    const scene=new Scene({preset,density:.42})
    const len=preset==='undertow'?288:preset==='spring'?144:114
    for(let i=0;i<=len;i++){
      scene.seek(i/24)
      const {data,traces}=inspect(scene)
      assert.ok(data.every(Number.isFinite) && traces.data.every(Number.isFinite),preset+' '+i)
      assert.ok(traces.paths>=1,preset+' '+i)
    }
  }
})

test('morph slots remain stable while a new front appears and an old one disappears',()=>{
  const s=new Scene({preset:'surge',speed:1,density:.4})
  s.seek(1.35)
  s.set({preset:'rain',speed:1,density:.4},2.4)
  const samples=inspect(s).traces.paths
  for(let f=0;f<56;f++) {
    s.advance(1/24)
    const {traces}=inspect(s)
    assert.equal(traces.paths,samples)
    assert.ok(traces.data.every(Number.isFinite))
  }
})

test('ripple cues support births across a loop boundary, seeks and independent playback',()=>{
  const event={at:3.91,x:-.1,y:.084,skew:.15,teeth:68,spin:.42}
  const ripples=new api.RippleTrack([event],4)
  event.x=5
  assert.equal(ripples.events[0].x,-.1)
  assert.ok(Object.isFrozen(ripples.events)&&Object.isFrozen(ripples.events[0]))
  const s=new Scene({ripples})
  assert.equal(s.material.pattern,'rain')
  assert.equal(s.material.speed,1)
  assert.deepEqual(frameAt(s,0),frameAt(s,4))
  assert.deepEqual(frameAt(s,.5),frameAt(s,4.5))
  assert.equal(inspect(s).traces.paths,1)
  const still=frameAt(s,.54)
  ripples.add({at:.25,roughness:.93})
  assert.notDeepEqual(frameAt(s,.54),still)
  ripples.remove(1)
  assert.deepEqual(frameAt(s,.54),still)
  ripples.clear()
  assert.equal(inspect(s).traces.paths,0)
  assert.equal(new api.RippleTrack([{at:4.125}],4).events[0].at,.125)
  const short=new Scene({ripples:new api.RippleTrack([{at:.1}])})
  for(const [t,n] of [[0,0],[.09,0],[.64,1],[2.1,0],[.64,1]]){
    short.seek(t)
    assert.equal(inspect(short).traces.paths,n)
  }
})

test('recorded taps land at the requested pixel and validate before editing',()=>{
  const fx={canvas:{width:1234,height:743},time:6.22,material:resolveMaterial({preset:'rain',scale:1.2})}
  const track=new api.RippleTrack()
  const cue=track.tap(fx,.48,.57,{radius:.6,spin:-.4})
  const point=project(camera(fx.material,1234/743,fx.time),cue.x/1.2,cue.y/1.2,0)
  close(point.x,.48); close(point.y,.57)
  for(const bad of [{at:-1},{radius:0},{spin:NaN},{teeth:28.3},{skew:7},{rate:Infinity}]){
    assert.throws(()=>track.add(bad))
  }
  assert.equal(track.events.length,1)
  assert.throws(()=>new api.RippleTrack([{}],1))
  assert.throws(()=>new api.RippleTrack([],0))
  for(let j=0;j<32;j++) track.tap(fx,.5,.5)
  assert.equal(track.events.length,32)
  assert.throws(()=>track.add({}))
  assert.throws(()=>track.remove(-1))
})
