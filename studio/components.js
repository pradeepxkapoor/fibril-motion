// Component definitions double as exportable examples. Keep setup functions
// closed over only their arguments so every export is independently runnable.
function mountExamples({open,icon,percentage}) {
  const examples=[
    {
      name:'Bookmark', title:'Save button',
      html:'<button id="bookmark" aria-pressed="false"><canvas aria-hidden="true"></canvas><span><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3H18V21L12 17L6 21Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg><b>Save</b></span></button>',
      css:`#bookmark { position:relative; width:158px; height:52px; cursor:pointer; padding:0; border:none; background:none; color:white; font:500 17px/1 system-ui,sans-serif; border-radius:30px }
#bookmark canvas { width:246px; height:124px; position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); pointer-events:none }
#bookmark span { display:flex; align-items:center; justify-content:center; gap:10px; position:absolute; inset:1px; border-radius:30px; background:linear-gradient(#102a2ecf,#09191cde); border:1px solid #b7f5ff42 }
#bookmark b { font-weight:550; font-size:16px }
#bookmark svg { fill:none }
#bookmark[aria-pressed="true"] svg { fill:currentColor }`,
      setup:function bookmark(root,{createFibril,outline}) {
        const button=root.querySelector('button')
        const fx=createFibril(button.querySelector('canvas'),{
          pattern:'still', web:0, palette:'ice', elevation:90, target:.18, roll:0, drift:0,
          background:null, density:.88, speed:.81, aperture:.12, bloom:.87, turbulence:.24, fray:.63,
          trace:outline('M26 0 H132 A26 26 0 0 1 132 52 H26 A26 26 0 0 1 26 0 Z',
            {size:2.06,width:.16,curl:.37,flutter:.48}),
        })
        button.onclick=()=>{
          const on=button.getAttribute('aria-pressed')!=='true'
          button.setAttribute('aria-pressed',String(on))
          button.querySelector('b').textContent=on?'Saved':'Save'
          fx.transition({palette:on?'kelp':'ice',speed:on?1.3:.81},fx.playing?.33:0)
          fx.disturb(.5,.7,1.26,.41)
        }
        return fx
      },
    },
    {
      name:'Progress', title:'Progress ring',
      html:'<div id="meter"><canvas aria-hidden="true"></canvas><output for="percent">72%</output><input id="percent" aria-label="Progress in percent" type="range" min="0" max="100" value="72"></div>',
      css:`#meter { position:relative; width:182px; display:grid; justify-items:center; padding-bottom:6px }
#meter canvas { display:block; width:184px; height:184px }
#meter:before { content:""; pointer-events:none; position:absolute; top:29px; left:29px; width:124px; height:124px; border-radius:50%; border:1px solid #ffffff20; z-index:-1 }
#meter output { position:absolute; top:92px; transform:translateY(-50%); color:#f6f6fc; font-size:27px; font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:-.07em }
#meter input { width:148px; margin:0; cursor:pointer; accent-color:#bea8ff }`,
      setup:function meter(root,{createFibril,outline}) {
        const input=root.querySelector('input')
        const fx=createFibril(root.querySelector('canvas'),{
          pattern:'still', web:0, background:null, palette:'ultraviolet', elevation:90, roll:0,
          drift:0, target:.19, aperture:.27, density:.9, turbulence:.26, speed:1.12,
          value:input.valueAsNumber/100, bloom:.74,
          trace:outline('M50 0 A50 50 0 1 1 49.999 0 Z',
            {size:1.86,width:.18,curl:.22,flutter:.51,progress:true}),
        })
        input.oninput=()=>{
          root.querySelector('output').value=input.value+'%'
          fx.set({value:input.valueAsNumber/100})
        }
        return fx
      },
    },
    {
      name:'Switch', title:'Toggle switch',
      html:'<button id="switch" role="switch" aria-checked="true" aria-label="Ambient light"><canvas aria-hidden="true"></canvas><span></span></button>',
      css:`#switch { position:relative; isolation:isolate; width:130px; height:68px; overflow:hidden; cursor:pointer; padding:0; border-radius:40px; border:1px solid #c4c9ca44; background:#171819; transition:background .3s }
#switch canvas { position:absolute; inset:0; width:100%; height:100%; opacity:.2; transition:opacity .28s }
#switch span { position:absolute; top:6px; left:6px; background:#e2e2e3; width:54px; height:54px; border-radius:50%; box-shadow:inset 0 1px 5px #fff,0 2px 7px #0005; transition:transform .38s cubic-bezier(.22,1.32,.36,1) }
#switch[aria-checked="true"] { background:#063124; border-color:#74ffc75c }
#switch[aria-checked="true"] canvas { opacity:1 }
#switch[aria-checked="true"] span { transform:translateX(62px); background:white }
@media (prefers-reduced-motion: reduce) { #switch, #switch canvas, #switch span {transition:none} }`,
      setup:function toggle(root,{createFibril}) {
        const button=root.querySelector('button')
        const fx=createFibril(root.querySelector('canvas'),{
          preset:'tide', background:null, palette:'kelp', speed:.55, density:.59,
          glint:1.9, bloom:.94, aperture:.6, zoom:1.32, roll:26,
        })
        button.onclick=()=>{
          const on=button.getAttribute('aria-checked')!=='true'
          button.setAttribute('aria-checked',String(on))
          fx.transition({palette:on?'kelp':'pearl',speed:on?.55:0},fx.playing?.33:0)
          fx.disturb(on?.33:.77,.5,1.8,.38)
        }
        return fx
      },
    },
    {
      name:'Signal', title:'Level control',
      html:'<div id="level"><canvas aria-hidden="true"></canvas><label for="gain">Gain <output for="gain">58%</output></label><input id="gain" type="range" min="0" max="100" value="58"></div>',
      css:`#level { display:grid; gap:7px; width:min(270px,82vw) }
#level canvas { width:100%; height:118px; border-radius:8px; mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent) }
#level label { display:flex; justify-content:space-between; font-size:12px; color:#eee }
#level output { color:#ffb781; font-variant-numeric:tabular-nums }
#level input { margin:0; width:100%; accent-color:#ff9766; cursor:pointer }`,
      setup:function signal(root,{createFibril}) {
        const input=root.querySelector('input')
        const fx=createFibril(root.querySelector('canvas'),{
          preset:'signal',background:null,value:.58,amplitude:.86,density:.8,bloom:.69,
        })
        input.oninput=()=>{
          const value=input.valueAsNumber/100
          root.querySelector('output').value=input.value+'%'
          fx.set({value,amplitude:.42+.76*value,glint:.48+.89*value})
        }
        return fx
      },
    },
    {
      name:'Type', title:'Motion type',
      html:'<span id="type"><canvas aria-hidden="true"></canvas><span>Flow</span></span>',
      css:`#type { display:block; position:relative; width:min(280px,78vw); aspect-ratio:2.4 }
#type canvas { width:100%; height:100%; mask-size:100% 100%; mask-repeat:no-repeat }
#type span { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden }`,
      setup:function type(root,{createFibril}) {
        const canvas=root.querySelector('canvas')
        const mask=document.createElement('canvas')
        mask.width=1200
        mask.height=500
        const ink=mask.getContext('2d')
        ink.font='bold 536px Arial, sans-serif'
        ink.textAlign='center'
        ink.letterSpacing='-30px'
        ink.fillText(root.querySelector('#type span').textContent,600,443,1150)
        canvas.style.maskImage='url('+mask.toDataURL()+')'
        const fx=createFibril(canvas,{
          preset:'satin', density:.77, speed:.45, bloom:1.28, glint:1.42, web:.85,
          silk:1.5, aperture:.42, roll:22, background:'#814847', interactive:true,
        })
        return fx
      },
    },
    {
      name:'Loader', title:'Activity indicator',
      html:'<div id="loader" role="status"><canvas aria-hidden="true"></canvas><span>Listening</span></div>',
      css:`#loader { width:190px; position:relative; color:#e1f7ff; font-size:13px; font-weight:500 }
#loader canvas { width:190px; height:190px; vertical-align:top }
#loader span { display:grid; place-items:center; position:absolute; pointer-events:none; inset:0 }`,
      setup:function loader(root,{createFibril}) {
        const fx=createFibril(root.querySelector('canvas'),{
          preset:'orbit', background:null, palette:'ice', zoom:1.32, glint:1.52,
          bloom:.71, aperture:.26, speed:1.16, density:.8, interactive:true,
        })
        return fx
      },
    },
  ]
  const area=document.querySelector('.examples')
  const play=document.querySelector('#component-play')
  let wanted=!matchMedia('(prefers-reduced-motion: reduce)').matches, current=0
  function preview(i) {
    const {setup,html,css,name}=examples[i]
    current=i
    const markup='<div class="example">'+html+'</div>'
    const style='body { display:grid; min-height:100dvh; place-items:center; margin:0; background:#090a0c; font:16px Arial,sans-serif; color:white }\n.example { position:relative; isolation:isolate }\n.example * { box-sizing:border-box }\n'+css
    const invoke='const fx = ('+setup.toString()+')(document.querySelector(".example"), {createFibril, outline})'
    open({name,markup,css:style,invoke,imports:'createFibril, outline'})
  }
  const live=examples.map(({title,html,css,setup},i)=>{
    const section=document.createElement('section')
    section.className='sample'
    section.innerHTML='<style>'+css+'</style><div class="row"><h2>'+title+'</h2><button class="icon" title="Get '+title.toLowerCase()+' code" aria-label="Get '+title.toLowerCase()+' code">'+icon('code')+'</button></div><div class="demo">'+html+'</div>'
    area.append(section)
    section.querySelector('.icon').onclick=()=>preview(i)
    const root=section.querySelector('.demo')
    root.onpointerdown=()=>current=i
    const fx=setup(root,Fibril)
    const slider=root.querySelector('input')
    if (slider) {
      percentage(slider)
      slider.addEventListener('input',()=>percentage(slider))
    }
    return fx
  })
  function setMotion(on) {
    wanted=on
    play.innerHTML=icon(wanted?'pause':'play')+(wanted?'Pause':'Play')
    for (const fx of live) wanted ? fx.play() : fx.pause()
  }
  play.onclick=()=>setMotion(!wanted)
  return {setMotion,suspend:()=>live.forEach(fx=>fx.pause()),resume:()=>setMotion(wanted),code:()=>preview(current)}
}
