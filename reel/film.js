import { makeCamera } from './camera'
import { materialShots } from './material'
import { interactionShots } from './interactions'
import { designShots } from './design'
import { outputShots } from './output'
import { finalShots } from './finale'
import { verticalShots } from './vertical'
import wide from './shots.json'
import vertical from './vertical.json'

window.setupFilm = async opts => {
  const camera=makeCamera(opts)
  const shots=opts.portrait?vertical:wide
  const scenes=opts.portrait?verticalShots(camera):{...materialShots(camera),...interactionShots(camera),...designShots(camera),...finalShots(camera),...await outputShots(camera,opts.studio)}
  function draw(time) {
    const [first,,name]=shots.find(([a,b])=>time*60+1e-6>=a && time*60+1e-6<b)
    camera.frame()
    camera.ctx.save()
    scenes[name](time-first/60,time)
    camera.ctx.restore()
  }
  return {draw}
}
