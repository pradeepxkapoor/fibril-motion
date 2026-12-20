"""Deterministic 60 fps renderer. Encode directly or stream raw frames to local FFmpeg."""
import argparse
import base64
import json
import os
import secrets
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import imageio_ffmpeg
from workbench import capture
from short_score import edit as edit_score
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
CACHE = ROOT / '.lab' / 'film'
CACHE.mkdir(exist_ok=True, parents=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 60
DURATION = 56


def build():
    subprocess.run(['node', '-e',
        "require('esbuild').buildSync({entryPoints:['reel/film.js'],bundle:true,format:'iife',outfile:'.lab/film/render.js'})"],
        check=True)
    css = ''
    for name, path, weight in [
        ('Geist', '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', '100 900'),
        ('Plex', '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2', '500'),
    ]:
        data = base64.b64encode((ROOT/'node_modules'/path).read_bytes()).decode('ascii')
        css += f'@font-face{{font-family:{name};font-weight:{weight};src:url(data:font/woff2;base64,{data})}}'
    html = '<!doctype html><html lang="en"><meta charset="utf-8"><style>'+css+'</style><body><canvas id="film"></canvas></body></html>'
    return html.encode('utf-8')


class Sink(ThreadingHTTPServer):
    daemon_threads = True


class Frames(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass

    def respond(self, payload=b'', status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        if payload:
            self.wfile.write(payload)

    def do_GET(self):
        if self.path == '/':
            self.respond(self.server.html)
        else:
            self.respond(status=204)

    def do_POST(self):
        s = self.server
        if (self.path != f'/{s.key}/{s.index}' or self.headers.get('Origin') != s.origin
                or int(self.headers.get('Content-Length', -1)) != s.size or not s.writer):
            self.respond(status=403)
            return
        left = s.size
        while left:
            buf = self.rfile.read(min(1024*256, left))
            if not buf:
                raise IOError('Incomplete video frame')
            s.writer.write(buf)
            left -= len(buf)
        s.index += 1
        self.respond(status=204)


def start_server():
    server = Sink(('127.0.0.1', 0), Frames)
    server.origin = f'http://127.0.0.1:{server.server_port}'
    server.html = build()
    server.key = secrets.token_hex(20)
    server.writer = None
    server.index = 0
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def open_page(browser, server, w, h, detail, portrait, studio):
    page = browser.new_page(viewport={'width':1280,'height':720})
    page.on('console',lambda m:print(m.type, m.text[:250],flush=True))
    page.on('pageerror',lambda e:print('ERROR',e,flush=True))
    page.goto(server.origin,timeout=13000)
    page.add_script_tag(path=str(CACHE/'render.js'))
    envelope = CACHE/'levels.json'
    page.evaluate('''async opts=>{
        await Promise.all([document.fonts.load("550 100px Geist"),document.fonts.load("500 40px Plex")])
        await document.fonts.ready
        window.movie=await window.setupFilm(opts)
    }''',dict(width=w,height=h,quality=detail,portrait=portrait,studio=studio,
              levels=json.loads(envelope.read_text()) if envelope.exists() else []))
    return page


def render(page,server,args,output,w,h):
    start = int(round(args.start * FPS))
    end = int(round(args.end * FPS))
    server.size = w * h * 4
    server.index = start
    audio = CACHE/('portrait.wav' if args.portrait else 'score.wav')
    options = [FFMPEG,'-nostdin','-hide_banner','-loglevel','error','-y',
       '-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{h}','-framerate',str(FPS),'-i','pipe:0']
    if not args.silent:
        if not audio.exists():
            raise FileNotFoundError('Run python reel/score.py first')
        options += ['-ss',str(start/FPS),'-t',str((end-start)/FPS),'-i',str(audio),'-c:a','aac','-b:a','320k','-ar','48000']
    options += ['-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
      '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
      '-c:v','libx264','-threads','10','-preset',args.preset,'-crf',str(args.crf),
      '-g','120','-movflags','+faststart','-metadata','title=Fibril | Motion material',str(output)]
    proc = subprocess.Popen(options,stdin=subprocess.PIPE)
    server.writer=proc.stdin
    try:
        clock=time.monotonic()
        for first in range(start,end,60):
            last=min(first+60,end)
            page.evaluate('''async ({first,last,key,fps})=>{
                const canvas=document.getElementById('film')
                const context=canvas.getContext('2d')
                let bytes
                let prev
                const send=async i=>{
                    const response=await fetch('/'+key+'/'+i,{
                      method:'POST', body:bytes, signal:AbortSignal.timeout(30000)
                    })
                    if(!response.ok)throw new Error('Could not submit frame '+i)
                }
                for(let i=first;i<last;i++){
                    movie.draw(i/fps)
                    bytes=context.getImageData(0,0,canvas.width,canvas.height).data
                    if(prev)await prev
                    prev=send(i)
                }
                if(prev)await prev
            }''',dict(first=first,last=last,fps=FPS,key=server.key))
            if server.index!=last:
                raise RuntimeError('Lost a frame')
            dt=time.monotonic()-clock
            print(f'{last}/{end} frames  {dt:.1f}s elapsed  {(last-start)/dt:.2f} fps',flush=True)
        proc.stdin.close()
        if proc.wait(timeout=180):
            raise RuntimeError('Encoding failed')
    finally:
        server.writer=None
        if proc.poll() is None:
            proc.kill()
            proc.wait()


def webcodecs(page, args, output, w, h):
    """Capture on a synthetic clock. Require one Annex B packet for every frame."""
    start = int(round(args.start*FPS))
    end = int(round(args.end*FPS))
    path = output.with_suffix('.working.h264')
    target = args.bitrate or (112 if w*h > 3000000 else 34 if w*h > 1000000 else 14)
    stamps = []
    with path.open('wb') as stream:
        def packet(stamp,b64):
            stamps.append(stamp)
            stream.write(base64.b64decode(b64))
        page.expose_function('packet', packet)
        mark=time.monotonic()
        page.evaluate('''async ({w,h,fps,bitrate})=>{
          const canvas=document.getElementById('film')
          let sending=[], fault
          const encoder=new VideoEncoder({
            output(packet) {
              const bytes=new Uint8Array(packet.byteLength)
              packet.copyTo(bytes)
              const pieces=[]
              for(let i=0;i<bytes.length;i+=24576)
                pieces.push(String.fromCharCode(...bytes.subarray(i,i+24576)))
              sending.push(window.packet(packet.timestamp,btoa(pieces.join(''))))
            },
            error(err) {fault=err}
          })
          const config={codec:w*h>3000000?'avc1.640034':'avc1.64002A',width:w,height:h,bitrate,
            framerate:fps,hardwareAcceleration:'prefer-software',latencyMode:'quality',avc:{format:'annexb'}}
          if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('Use --raw on this platform')
          encoder.configure(config)
          window.record=async ({first,last,end,start})=>{
            for(let i=first;i<last;i++) {
              if (fault) throw fault
              movie.draw(i/fps)
              const time=Math.round(i*1e6/fps)
              const f=new VideoFrame(canvas,{timestamp:time,duration:Math.round((i+1)*1e6/fps)-time})
              encoder.encode(f,{keyFrame:i===start || i%120===0})
              f.close()
              if(encoder.encodeQueueSize>4) {
                await new Promise((yes,no)=>{
                  const timer=setTimeout(()=>no(new Error('Encoder stalled')),12000)
                  encoder.addEventListener('dequeue',()=>{clearTimeout(timer);yes()},{once:true})
                })
              }
              if(sending.length>7) await Promise.all(sending.splice(0))
            }
            if(last===end) {
              await Promise.race([encoder.flush(),new Promise((_,no)=>setTimeout(()=>no(new Error('Flush timed out')),15000))])
              encoder.close()
            }
            await Promise.all(sending.splice(0))
          }
        }''',dict(w=w,h=h,fps=FPS,bitrate=target*1000000))
        for first in range(start,end,120):
            last=min(first+120,end)
            page.evaluate('options=>record(options)',dict(first=first,last=last,end=end,start=start))
            elapsed=time.monotonic()-mark
            print(f'{last}/{end} frames  {elapsed:.1f}s elapsed  {(last-start)/elapsed:.2f} fps',flush=True)
    if stamps != [round(i*1000000/FPS) for i in range(start,end)]:
        raise RuntimeError(f'Encoded {len(stamps)} packets for {end-start} frames, check output order or use --raw')
    cmd = [FFMPEG,'-nostdin','-hide_banner','-loglevel','error','-y','-r',str(FPS),'-i',str(path)]
    if not args.silent:
        cmd += ['-ss',str(start/FPS),'-t',str((end-start)/FPS),'-i',str(CACHE/('portrait.wav' if args.portrait else 'score.wav')),'-c:a','aac','-b:a','320k','-ar','48000']
    cmd += ['-c:v','copy','-movflags','+faststart','-metadata','title=Fibril | Motion material',str(output)]
    subprocess.run(cmd,check=True)
    path.unlink()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--width',type=int,default=1920)
    parser.add_argument('--quality',choices=['draft','balanced','high','ultra'],default='high')
    parser.add_argument('--preset',default='veryfast')
    parser.add_argument('--bitrate',type=int,help='Video bitrate in Mb/s')
    parser.add_argument('--raw',action='store_true',help='Stream full RGBA frames to libx264')
    parser.add_argument('--crf',type=int,default=16)
    parser.add_argument('--start',type=float,default=0)
    parser.add_argument('--end',type=float)
    parser.add_argument('--silent',action='store_true')
    parser.add_argument('--portrait',action='store_true')
    parser.add_argument('--stills',type=float,nargs='+')
    parser.add_argument('--out',default='.lab/film/preview.mp4')
    args=parser.parse_args()
    duration=30 if args.portrait else DURATION
    if args.end is None: args.end=duration
    if args.portrait and not args.silent and not args.stills: edit_score()
    if args.start<0 or args.end>duration: parser.error('Time range outside the edit')
    if args.end<=args.start or args.width%32: parser.error('Use a width divisible by 32 and an increasing time range')
    w,h=args.width,9*args.width//16
    if args.portrait: w,h=h,w
    server=start_server()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True,args=['--disable-lcd-text'])
            include=any(38<=t<42 for t in args.stills) if args.stills else args.start<42 and args.end>38
            studio=capture(browser,w) if include and not args.portrait else None
            page=open_page(browser,server,w,h,args.quality,args.portrait,studio)
            if args.stills:
                for t in args.stills:
                    img=page.evaluate('''t=>{movie.draw(t);return document.getElementById('film').toDataURL().split(',')[1]}''',t)
                    (CACHE / f'frame-{t:g}.png').write_bytes(base64.b64decode(img))
            else:
                dest=Path(args.out)
                dest.parent.mkdir(exist_ok=True,parents=True)
                if args.raw:
                    render(page,server,args,dest,w,h)
                else:
                    webcodecs(page,args,dest,w,h)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=='__main__':
    main()
