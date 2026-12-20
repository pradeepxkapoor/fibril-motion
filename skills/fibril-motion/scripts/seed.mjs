#!/usr/bin/env node
// Offline starter. The runtime is embedded so a single document can travel.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { presets, palettes } from '../assets/module/fibril.js'

const [dest,preset='undertow',palette]=process.argv.slice(2)
if(!dest || !/\.html?$/i.test(dest))throw new Error('Use node seed.mjs new-page.html [preset] [palette]')
if(!Object.hasOwn(presets,preset))throw new Error('Choose '+Object.keys(presets).join(', '))
if(palette && !Object.hasOwn(palettes,palette))throw new Error('Choose '+Object.keys(palettes).join(', '))
const js=readFileSync(new URL('../assets/fibril.global.js',import.meta.url),'utf8')
const times = {undertow: 5.62, surge: 1.71, breaker: .76, spring: .465, gyre: .883, rain: 1.61, corona: .205}
const opt = {preset, palette, time: times[preset] ?? 1.48, interactive: true}
const doc=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fibril · ${preset}</title>
<style>
body { margin:0; background:#050607 }
canvas { display:block; width:100%; height:100vh; height:100dvh }
button { position:fixed; bottom:24px; right:24px; font:500 15px system-ui;
  color:white; padding:10px 19px; background:#090b10bf; border:1px solid #ffffff68; border-radius:32px }
</style></head>
<body>
<canvas aria-hidden="true"></canvas><button type="button">Play</button>
<script>
${js}
</script>
<script>
// Edit the material here.
const canvas=document.querySelector('canvas')
const fx=Fibril.createFibril(canvas,${JSON.stringify(opt,null,2)})
const control=document.querySelector('button')
function label(){control.textContent=fx.playing?'Pause':'Play'}
control.onclick=()=>{ fx.playing ? fx.pause() : fx.play(); label() }
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',label)
label()
</script>
</body></html>
`
writeFileSync(resolve(dest),doc,{flag:'wx'})
console.log('Created '+resolve(dest))
