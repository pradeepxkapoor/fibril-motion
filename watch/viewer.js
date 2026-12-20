const video = document.querySelector('video')
const start = document.getElementById('start')
const save = document.getElementById('save')
const error = document.getElementById('error')
const chapters = document.getElementById('chapters')
const names = ['Material', 'Interaction', 'Controls', 'Sound', 'Design', 'Workflow', 'Finale']
let cues, current, cut
const study = document.querySelector('.study')
const summary = document.getElementById('summary')
const description = summary.textContent
const stamp = s => '0:' + String(s).padStart(2, '0')

function play(at) {
  if (video.error) video.load()
  if (typeof at === 'number') video.currentTime = at
  video.controls = true
  start.hidden = true
  error.hidden = true
  video.play().catch(e => {
    if (e.name !== 'AbortError') {
      if (video.error) error.hidden = false
      else start.hidden = false
    }
  })
}
function sync() {
  if (video.loop || !cues) return
  let i = 0
  while (i < cues.length - 1 && video.currentTime >= cues[i + 1]) i++
  if (current !== i) {
    chapters.children[current]?.removeAttribute('aria-current')
    chapters.children[i].setAttribute('aria-current','true')
    current = i
  }
}
function select() {
  const portrait = location.hash === '#portrait'
  const spring = location.hash === '#spring'
  const isLoop = location.hash === '#undertow' || spring
  const next = portrait ? 'portrait' : spring ? 'spring' : isLoop ? 'undertow' : 'showreel'
  if (cut === next) return
  cut = next
  const name = cut.charAt(0).toUpperCase() + cut.slice(1)
  const label = portrait ? 'portrait cut' : isLoop ? name + ' loop' : 'showreel'
  video.loop = isLoop
  chapters.hidden = isLoop
  study.hidden = !isLoop
  if (isLoop) {
    study.querySelector('h2').textContent = name
    study.querySelector('span').textContent = spring ? 'Rolling waves' : 'Liquid filaments'
    study.querySelector('small').textContent = (spring ? '8' : '12') + ' s \u00a0/\u00a0 60 fps \u00a0/\u00a0 Silent loop'
  }
  summary.textContent = spring ? 'A soft blue rim rolls outward across a web of threads. A new wave rises through the hollow as the last one recedes.' : isLoop ? 'A silent loop. Silver-blue strands gather along a moving ridge, curl over, then fan into bright rings and settle back into the web.' : description
  document.body.classList.toggle('vertical', portrait)
  document.title = 'Fibril · ' + name
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + cut) link.setAttribute('aria-current','true')
    else link.removeAttribute('aria-current')
  }
  video.pause()
  video.controls = false
  const version = '5'
  video.poster = cut + '.webp?v=' + version
  video.src = save.href = error.querySelector('a').href = cut + '.mp4?v=' + version
  video.setAttribute('aria-label', 'Fibril ' + label)
  save.download = 'Fibril-' + name + '.mp4'
  save.setAttribute('aria-label', save.title = 'Download ' + label + ' MP4')
  error.hidden = true
  start.hidden = false
  start.setAttribute('aria-label', 'Play ' + label)
  if (isLoop) return
  cues = portrait ? [0,4,8,16,20,22,24] : [0,10,18,26,30,38,46]
  current = -1
  chapters.replaceChildren(...cues.map((t,i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = '<img src="chapter-' + i + '.webp?v=5" width="448" height="252" alt=""><span>' + names[i] + '</span><small>' + stamp(t) + '</small>'
    button.setAttribute('aria-label','Play ' + names[i] + ' from ' + stamp(t))
    button.addEventListener('click', () => {
      play(t)
      const box = video.getBoundingClientRect()
      if (box.top < 0 || box.bottom > window.innerHeight) video.scrollIntoView({block:'center'})
    })
    return button
  }))
  sync()
}
start.addEventListener('click', () => play())
video.addEventListener('playing', () => { start.hidden = error.hidden = true; video.controls = true })
video.addEventListener('ended', () => {
  video.controls = false
  video.load()
  start.hidden = false
  start.setAttribute('aria-label','Replay ' + cut)
})
video.addEventListener('error', () => { error.hidden = false; start.hidden = true })
video.addEventListener('timeupdate',sync)
window.addEventListener('hashchange',select)
window.addEventListener('keydown', e => {
  if (e.target !== document.body || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Space') {
    e.preventDefault()
    if (video.paused) play()
    else video.pause()
  }
})
select()
