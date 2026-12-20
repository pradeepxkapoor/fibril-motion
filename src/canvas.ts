import { project } from './camera.js'
import { stride } from './field.js'
import { clamp } from './math.js'
import type { Renderer } from './scene.js'
import { colors } from './settings.js'
import { traceFloats } from './traces.js'

/** Reduced-cost 2D renderer. It consumes the same simulation and cubic curves. */
export function canvasRenderer(ctx: CanvasRenderingContext2D): Renderer {
  return {
    draw(mesh, data, traces, view, m, _t, quality) {
      const w = ctx.canvas.width, h = ctx.canvas.height
      const unit = h / view.height / 306
      const [base,tint,peak] = colors(m.palette)
      const step = quality === 'draft' ? 2 : 1

      ctx.save()
      ctx.clearRect(0,0,w,h)
      if (m.background) {
        ctx.fillStyle = m.background
        ctx.fillRect(0,0,w,h)
      }
      ctx.lineCap = 'round'
      ctx.globalCompositeOperation = 'lighter'
      if (m.web > 0) {
        const knots = []
        for (let i = 0; i < mesh.count; i++) {
          const j = stride*i
          const p = project(view,data[j]+data[j+4],data[j+1]+data[j+5],data[j+2]+data[j+6])
          knots.push({x:p.x*w,y:p.y*h,alpha:data[j+8],e:data[j+7]})
        }
        ctx.strokeStyle = base
        ctx.fillStyle = tint
        for (let i=0; i<mesh.edges.length; i+=2*step) {
          const x = mesh.edges[i], y = mesh.edges[i+1]
          const a = knots[x], b = knots[y]
          if (a.alpha+b.alpha < .01 || Math.min(a.x,b.x)>w || Math.max(a.x,b.x)<0 ||
              Math.min(a.y,b.y)>h || Math.max(a.y,b.y)<0) continue
          const ai = x*stride, bi = y*stride
          const mid = project(view,(data[ai]+data[bi])/2,(data[ai+1]+data[bi+1])/2,
            (data[ai+2]+data[bi+2])/2+.24*m.tension*(data[ai+6]+data[bi+6]))
          const power = (a.e+b.e)*.5
          ctx.globalAlpha = clamp((.19+.19*power)*(a.alpha+b.alpha)*m.silk)
          ctx.lineWidth = Math.max(.42,unit*(.83+power))
          ctx.beginPath()
          ctx.moveTo(a.x,a.y)
          ctx.quadraticCurveTo(mid.x*w,mid.y*h,b.x,b.y)
          ctx.stroke()
          if (a.e>.04) {
            ctx.globalAlpha = clamp(a.e*m.glint*a.alpha*.54)
            ctx.beginPath()
            ctx.arc(a.x,a.y,Math.max(.47,1.65*unit),0,Math.PI*2)
            ctx.fill()
          }
        }
      }

      const path = traces.data
      const p = (i:number) => project(view,path[i],path[i+1],path[i+2])
      for (let i=traces.paths*(traces.samples+1)-1; i>=0; i-=step) {
        const j = i*traceFloats, opacity = path[j+3]
        if (opacity < .002) continue
        const a = p(j), b = p(j+4), c = p(j+8), d = p(j+12)
        const energy = path[j+7]
        const blur = m.aperture * Math.min(10,Math.max(0,Math.abs(d.depth-view.focus)-.12)*6) * unit
        const width = Math.max(.55,.94*unit+blur)
        const light = opacity * (.63+energy*.42) * step * unit / (width * m.density)
        ctx.beginPath()
        ctx.moveTo((a.x*.512+b.x*.384+c.x*.096+d.x*.008)*w,
          (a.y*.512+b.y*.384+c.y*.096+d.y*.008)*h)
        ctx.bezierCurveTo((b.x*.64+c.x*.32+d.x*.04)*w,(b.y*.64+c.y*.32+d.y*.04)*h,
          (c.x*.8+d.x*.2)*w,(c.y*.8+d.y*.2)*h,d.x*w,d.y*h)
        ctx.lineWidth = width
        ctx.strokeStyle = base
        ctx.globalAlpha = clamp(light * m.silk * .43 * path[j+15])
        ctx.stroke()
        ctx.strokeStyle = tint
        ctx.beginPath()
        ctx.moveTo((.44*c.x+.56*d.x)*w,(.44*c.y+.56*d.y)*h)
        ctx.lineTo(d.x*w,d.y*h)
        ctx.lineWidth = width * 1.35
        ctx.globalAlpha = clamp(light * energy * m.glint * .39)
        ctx.stroke()
        for (let pass=0; pass<2; pass++) {
          ctx.globalAlpha = clamp(light * energy * m.glint * (pass ? .78 : .09*m.bloom))
          ctx.fillStyle = pass ? peak : tint
          ctx.beginPath()
          ctx.arc(d.x*w,d.y*h,width + (pass ? .75 : 6)*unit,0,Math.PI*2)
          ctx.fill()
        }
      }
      ctx.restore()
    },
    dispose() {},
  }
}
