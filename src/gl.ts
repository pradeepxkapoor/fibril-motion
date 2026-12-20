import type { Camera } from './camera.js'
import { textureWidth } from './field.js'
import type { Membrane } from './membrane.js'
import { colors, rgb, type Material, type Quality } from './settings.js'
import { type Traces, traceWidth } from './traces.js'
import * as shader from './shaders.js'

type GL = WebGL2RenderingContext

const budgets = {
  draft: [1, 12, 3],
  balanced: [3, 16, 7],
  high: [6, 22, 14],
  ultra: [12, 28, 26],
} as const

function compile(gl: GL, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  try {
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(kind)!
      gl.shaderSource(s, source)
      gl.compileShader(s)
      gl.attachShader(program,s)
      gl.deleteShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Fibril shader: ' + gl.getShaderInfoLog(s))
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Fibril link: ' + gl.getProgramInfoLog(program))
    const uniforms: Record<string, WebGLUniformLocation> = {}
    for (let i = 0; i < gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(program,i)!.name
      uniforms[name] = gl.getUniformLocation(program,name)!
    }
    return {program, uniforms}
  } catch (e) {
    gl.deleteProgram(program)
    throw e
  }
}

export function gpu(gl: GL) {
  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
  const bed = compile(gl, shader.bedVertex, shader.bedFragment)
  const silk = compile(gl, shader.silkVertex, shader.silkFragment)
  const tips = compile(gl, shader.tipVertex, shader.tipFragment)
  const ribbons = compile(gl,shader.traceVertex,shader.silkFragment)
  const pearls = compile(gl,shader.pearlVertex,shader.tipFragment)
  const traceTexture = gl.createTexture()
  let traceSize = 0
  const resolve = compile(gl, shader.fullscreen, shader.resolveFragment)
  const walls = compile(gl,shader.wallVertex,shader.wallFragment)
  const wallDepth = gl.createTexture()
  const light = gl.createTexture(), meshTexture = gl.createTexture()
  const edges = gl.createBuffer(), faces = gl.createBuffer()
  const frame = gl.createFramebuffer(), depth = gl.createRenderbuffer()
  const edgeArray = gl.createVertexArray()
  let bufferW = 0, bufferH = 0
  let lastMesh: Membrane | undefined
  const exposure = hdr ? 1 : .15

  gl.activeTexture(gl.TEXTURE3)
  gl.bindTexture(gl.TEXTURE_2D, wallDepth)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, traceTexture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, meshTexture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, light)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.bindVertexArray(edgeArray)
  gl.bindBuffer(gl.ARRAY_BUFFER,edges)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribIPointer(0, 2, gl.UNSIGNED_INT, 0, 0)
  gl.bindVertexArray(null)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces)

  function resize(width: number, height: number) {
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height)
    gl.activeTexture(gl.TEXTURE3)
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RG16F : gl.RGBA8,width,height,0,hdr ? gl.RG : gl.RGBA,hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,null)
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, width, height, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,light,0)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Fibril framebuffer unavailable')
    gl.viewport(0,0,width,height)
    bufferW = width
    bufferH = height
  }

  function draw(mesh: Membrane, data: Float32Array, traces: Traces, c: Camera, m: Material, t: number, quality: Quality) {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
    if (!(w && h) || gl.isContextLost()) return
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    if (w !== bufferW || h !== bufferH) resize(w,h)
    gl.activeTexture(gl.TEXTURE0)
    const rows = data.length / (textureWidth * 4)
    if (mesh !== lastMesh) {
      gl.bindBuffer(gl.ARRAY_BUFFER,edges)
      gl.bufferData(gl.ARRAY_BUFFER,mesh.edges,gl.STATIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.faces,gl.STATIC_DRAW)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,textureWidth,rows,0,gl.RGBA,gl.FLOAT,data)
      lastMesh = mesh
    } else {
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,textureWidth,rows,gl.RGBA,gl.FLOAT,data)
    }
    if (traces.paths) {
      gl.activeTexture(gl.TEXTURE2)
      const height = traces.data.length / (traceWidth * 4)
      if (height !== traceSize) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,traceWidth,height,0,gl.RGBA,gl.FLOAT,traces.data)
        traceSize = height
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,traceWidth,height,gl.RGBA,gl.FLOAT,traces.data)
      }
    }
    const [strands, steps, dots] = budgets[quality]
    const unit = h / c.height / 306
    function scene(pass: typeof silk) {
      gl.useProgram(pass.program)
      const u = pass.uniforms
      gl.uniform1i(u.uMesh, 0)
      gl.uniform1i(u.uTrace,2)
      gl.uniform1i(u.uWalls,traces.paths || m.web > 0 ? 1 : 0)
      gl.uniform1i(u.uScreenDepth,3)
      gl.uniform2f(u.uInvSize,1/w,1/h)
      gl.uniform4f(u.uBundle,traces.samples,strands*2,m.seed % 8192,m.turbulence)
      gl.uniform4f(u.uLens, c.width, c.height, c.distance, c.target)
      gl.uniform4f(u.uPose, c.orbitX, c.orbitY, c.cos, c.sin)
      gl.uniform4f(u.uTilt, c.rollX, c.rollY, c.focus, m.aperture)
      gl.uniform4f(u.uScreen, w,h,unit,exposure)
      gl.uniform4f(u.uWeave, m.tension, m.fray, m.silk, m.glint)
      gl.uniform1f(u.uBeads, m.beading)
      gl.uniform1f(u.uCarry, m.coupling)
      gl.uniform1f(u.uBacklight, m.backlight)
      gl.uniform4f(u.uDetail, strands,steps,dots,t)
    }

    gl.clearColor(0,0,0,0)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    // A shared depth pyramid lets a defocused fiber spill over a silhouette.
    if (traces.paths || m.web > 0) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,wallDepth,0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      if (m.web > 0) {
        scene(bed)
        gl.drawElements(gl.TRIANGLES,mesh.faces.length,gl.UNSIGNED_INT,0)
      }
      if (traces.paths) {
        scene(walls)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(steps+1),traces.paths*traces.samples)
      }
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,light,0)
      gl.activeTexture(gl.TEXTURE3)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.disable(gl.DEPTH_TEST)
    gl.depthMask(false)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    if (m.web > 0) {
      scene(silk)
      gl.bindVertexArray(edgeArray)
      gl.vertexAttribDivisor(0,strands)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(steps+1),mesh.edges.length / 2 * strands)
      gl.bindVertexArray(null)
      scene(tips)
      gl.drawArraysInstanced(gl.POINTS,0,dots,mesh.count)
    }
    if (traces.paths) {
      scene(ribbons)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(steps+1),traces.samples*traces.paths*strands*2)
      scene(pearls)
      gl.drawArraysInstanced(gl.POINTS,0,strands*2,traces.samples*traces.paths)
    }
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.activeTexture(gl.TEXTURE1)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.useProgram(resolve.program)
    const u = resolve.uniforms
    const p = colors(m.palette)
    gl.uniform1i(u.uLight, 1)
    gl.uniform3fv(u.uBase, rgb(p[0]))
    gl.uniform3fv(u.uTint, rgb(p[1]))
    gl.uniform3fv(u.uPeak, rgb(p[2]))
    if (m.background) gl.uniform4f(u.uGround,...rgb(m.background),1)
    else gl.uniform4f(u.uGround,0,0,0,0)
    gl.uniform4f(u.uPost,m.bloom,1/exposure,unit,0)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }

  function dispose() {
    for (const pass of [bed,silk,tips,resolve,ribbons,pearls,walls]) gl.deleteProgram(pass.program)
    gl.deleteVertexArray(edgeArray)
    gl.deleteBuffer(edges)
    gl.deleteBuffer(faces)
    gl.deleteTexture(light)
    gl.deleteTexture(traceTexture)
    gl.deleteTexture(wallDepth)
    gl.deleteTexture(meshTexture)
    gl.deleteFramebuffer(frame)
    gl.deleteRenderbuffer(depth)
  }

  return { draw, dispose }
}
