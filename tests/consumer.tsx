// Copied into the isolated project beside Studio's exported components.
import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { RippleTrack, type Options, type Trace } from 'fibril-motion'
import Wave from './undertow.js'
import Spring from './spring.js'
import Sculpture from './shell.js'
import Custom from './custom.js'
import Manual from './manual.js'
import Blend from './blend.js'

const options:Options={ripples:new RippleTrack([{at:0,radius:.7}],3)}
const draw:Trace=(f,u)=>{ f.shaft=u }
const views={Wave,Spring,Sculpture,Custom,Manual,Blend}
let root:Root|undefined
function mount(name:keyof typeof views) {
  const View=views[name]
  root=createRoot(document.querySelector('main')!)
  root.render(<StrictMode><View /></StrictMode>)
}
function unmount() {
  root?.unmount()
  root=undefined
}
Object.assign(window,{mount,unmount,views,options,draw})
