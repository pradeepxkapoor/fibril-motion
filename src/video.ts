import { createFibril, type Options, type Fibril } from './runtime.js'
import { movie, type Packet } from './mp4.js'

export interface ClipOptions {
  /** Even output dimensions. Defaults to 1920 × 1080. */
  width?: number
  height?: number
  /** Duration in seconds, rounded to the nearest frame. */
  seconds?: number
  /** Integer frames per second. */
  fps?: number
  /** Target AVC bit rate in bits per second. */
  bitrate?: number
  /** Optional per-frame input after stepping the clock. Time starts at zero. */
  update?: (fx: Fibril, elapsed: number, frame: number) => void
  /** Completion from 0 to 1. */
  onProgress?: (fraction: number) => void
  signal?: AbortSignal
}

function copyBuffer(data: AllowSharedBufferSource) {
  const view=ArrayBuffer.isView(data) ?
    new Uint8Array(data.buffer,data.byteOffset,data.byteLength) : new Uint8Array(data)
  return new Uint8Array(view)
}

/**
 * Render a silent MP4 in a separate canvas, stepping one exact interval per frame.
 * Intended for explicit export, including in offline pages. Requires a browser
 * with a WebCodecs AVC encoder. The active preview and its clock are untouched.
 */
export async function renderClip(options: Options = {}, clip: ClipOptions = {}): Promise<Blob> {
  const { width=1920, height=1080, seconds=4, fps=60, onProgress, update, signal } = clip
  if (![width,height].every(n=>Number.isInteger(n) && n>0 && n<=8192 && n%2===0)) {
    throw new RangeError('Use even dimensions from 2 to 8192 pixels')
  }
  const count=Math.round(seconds*fps)
  if (!Number.isInteger(fps) || fps<1 || fps>120 || !Number.isFinite(count) || count<1 || count>36000) {
    throw new RangeError('Use an integer frame rate from 1 to 120 and 1 to 36000 frames')
  }
  const bitrate=clip.bitrate ?? Math.round(Math.max(2000000,Math.min(160000000,width*height*fps*.27)))
  if (!Number.isFinite(bitrate) || bitrate<1) throw new RangeError('Use a positive bitrate')
  signal?.throwIfAborted()
  if (typeof document==='undefined' || typeof VideoEncoder==='undefined' || typeof VideoFrame==='undefined') {
    throw new Error('MP4 export needs WebCodecs in a secure browser context')
  }
  const config: VideoEncoderConfig={
    codec:width*height>2100000 || fps>60 || Math.max(width,height)>2048 ? 'avc1.640034' : 'avc1.64002A',
    width,height,bitrate,framerate:fps,latencyMode:'realtime',hardwareAcceleration:'prefer-software',
    avc:{format:'avc'},
  }
  if (!(await VideoEncoder.isConfigSupported(config)).supported) {
    config.hardwareAcceleration='no-preference'
    if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('This browser cannot encode the chosen H.264 size and frame rate')
  }
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const fx=createFibril(canvas,{...options,quality:options.quality??'high',autoplay:false,
    resize:false,interactive:false,reducedMotion:'ignore'})
  const frames: Packet[]=[]
  let avcc: Uint8Array | undefined
  let fault: DOMException | undefined
  let encoder: VideoEncoder | undefined
  try {
    encoder=new VideoEncoder({
      output(packet,meta) {
        const info=meta?.decoderConfig?.description
        if (info) avcc=copyBuffer(info)
        const bytes=new Uint8Array(packet.byteLength)
        packet.copyTo(bytes)
        frames.push({time:packet.timestamp,key:packet.type==='key',bytes})
      },
      error(error) {fault=error},
    })
    encoder.configure(config)
    const stamp=(i: number)=>Math.round(i*1000000/fps)
    for (let i=0;i<count;i++) {
      signal?.throwIfAborted()
      if (fault) throw fault
      if (i) fx.advance(1/fps)
      if (update) { update(fx,i/fps,i); fx.render() }
      const frame=new VideoFrame(canvas,{timestamp:stamp(i),duration:stamp(i+1)-stamp(i),alpha:'discard'})
      try {encoder.encode(frame,{keyFrame:i%(fps*2)===0})}
      finally {frame.close()}
      // Backpressure bounds queued GPU frames, and gives the UI time to repaint.
      if (encoder.encodeQueueSize>=6) await encoder.flush()
      if (i%8===7) {
        onProgress?.((i+1)/(count+1))
        await new Promise(resolve=>setTimeout(resolve,0))
      }
    }
    await encoder.flush()
    signal?.throwIfAborted()
    if (fault) throw fault
    if (frames.length!==count || !avcc) throw new Error('Incomplete H.264 stream')
    const result=movie(width,height,fps,avcc,frames)
    onProgress?.(1)
    return result
  } finally {
    if (encoder && encoder.state!=='closed') encoder.close()
    fx.destroy()
    if (fx.renderer==='webgl2') canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.width=canvas.height=1
  }
}
