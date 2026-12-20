// A single silent, constant-rate AVC track. WebCodecs supplies length-prefixed
// NAL units plus an AVCDecoderConfigurationRecord. One contiguous chunk keeps
// the sample table small and puts the movie index in front for playback.
const byte = (...values: number[]) => Uint8Array.from(values)
const word = (n: number) => byte(n >> 8, n)
const uint = (...values: number[]) => byte(...values.flatMap(n => [n >>> 24, n >>> 16, n >>> 8, n]))
const fourcc = (s: string) => byte(...Array.from(s, c=>c.charCodeAt(0)))

function join(...parts: Uint8Array[]) {
  const result = new Uint8Array(parts.reduce((n,p)=>n+p.length,0))
  let cursor=0
  for (const part of parts) {
    result.set(part,cursor)
    cursor += part.length
  }
  return result
}
function box(name: string, ...data: Uint8Array[]) {
  return join(uint(8+data.reduce((n,p)=>n+p.length,0)),fourcc(name),...data)
}
const atom = (name: string, ...data: Uint8Array[]) => box(name,uint(0),...data)

export interface Packet {
  bytes: Uint8Array<ArrayBuffer>
  key: boolean
  time: number
}

export function movie(width: number, height: number, fps: number, avcc: Uint8Array, frames: Packet[]) {
  const count=frames.length
  const scale=fps*1000
  const duration=count*1000
  const ftyp=box('ftyp',fourcc('isom'),uint(512),fourcc('isomiso2avc1mp41'))
  const identity=uint(65536,0,0, 0,65536,0, 0,0,0x40000000)
  const mvhd=atom('mvhd',uint(0,0,scale,duration,65536),word(256),new Uint8Array(10),
    identity,new Uint8Array(24),uint(2))
  const tkhd=box('tkhd',uint(7,0,0,1,0,duration),new Uint8Array(16),identity,uint(width*65536,height*65536))
  const mdhd=atom('mdhd',uint(0,0,scale,duration),word(0x55c4),word(0))
  const hdlr=atom('hdlr',uint(0),fourcc('vide'),new Uint8Array(12),fourcc('Fibril'),byte(0))
  const vmhd=box('vmhd',uint(1,0,0))
  const dinf=box('dinf',atom('dref',uint(1),box('url ',uint(1))))
  const avc1=box('avc1',new Uint8Array(6),word(1),new Uint8Array(16),word(width),word(height),
    uint(72*65536,72*65536,0),word(1),byte(6),fourcc('Fibril'),new Uint8Array(25),word(24),word(65535),
    box('avcC',avcc))
  const stsd=atom('stsd',uint(1),avc1)
  const stts=atom('stts',uint(1,count,1000))
  const stsc=atom('stsc',uint(1,1,count,1))
  const sizes=new Uint8Array(count*4)
  const table=new DataView(sizes.buffer)
  const keys: number[]=[]
  let size=0
  frames.forEach((f,i)=>{
    if (Math.abs(f.time-Math.round(i*1e6/fps))>1) throw new Error('This encoder does not return frames in presentation order')
    if (f.key) keys.push(i+1)
    table.setUint32(i*4,f.bytes.length)
    size+=f.bytes.length
  })
  if (!size || keys[0]!==1 || size>0xffffffff-8) throw new Error('Invalid or oversized video track')
  const stsz=atom('stsz',uint(0,count),sizes)
  const stss=atom('stss',uint(keys.length,...keys))
  function index(offset: number) {
    const stco=atom('stco',uint(1,offset))
    const stbl=box('stbl',stsd,stts,stss,stsc,stsz,stco)
    const minf=box('minf',vmhd,dinf,stbl)
    const mdia=box('mdia',mdhd,hdlr,minf)
    return box('moov',mvhd,box('trak',tkhd,mdia))
  }
  const moov=index(ftyp.length+index(0).length+8)
  return new Blob([ftyp,moov,uint(8+size),fourcc('mdat'),...frames.map(f=>f.bytes)],{type:'video/mp4'})
}
