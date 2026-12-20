"""Decode every frame and the mixed soundtrack. A diagnostic, not a substitute for watching."""
import argparse
from pathlib import Path
import subprocess
import re
import json
from collections import defaultdict

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw
from scipy import signal

ROOT=Path(__file__).resolve().parent.parent
CACHE=ROOT/'.lab'/'film'
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
FPS=60
RATE=48000


def run(path,*params,verbose=False):
    res=subprocess.run([FFMPEG,'-hide_banner','-nostdin','-nostats','-loglevel',
                        'info' if verbose else 'error','-xerror','-i',str(path),*params],
                       capture_output=True)
    if res.returncode: raise RuntimeError(res.stderr.decode(errors='replace')[-800:])
    return res.stdout,res.stderr.decode(errors='replace')


def windows(indices):
    out=[]
    for n in indices:
        if out and n==out[-1][1]+1: out[-1][1]=int(n)
        else: out.append([int(n),int(n)])
    return out


def check(path,portrait=False):
    events=json.loads((CACHE/('portrait-grid.json' if portrait else 'grid.json')).read_text())
    shots=json.loads((ROOT/'reel'/('vertical.json' if portrait else 'shots.json')).read_text())
    expected=shots[-1][1]
    w,h=(108,192) if portrait else (192,108)
    pixels,info=run(path,'-an','-vf',f'scale={w}:{h}:flags=area,format=gray,showinfo',
                    '-fps_mode','passthrough','-f','rawvideo','-',verbose=True)
    y=np.frombuffer(pixels,dtype=np.uint8).reshape(-1,h,w)
    pts=np.array([float(t) for t in re.findall(r'\bpts_time:\s*([\d.]+)',info)])
    if len(y)!=expected or len(pts)!=expected: raise ValueError(f'{len(y)} frames, {len(pts)} timestamps, {expected} expected')
    if np.max(np.abs(pts-np.arange(expected)/FPS))>.0002: raise ValueError('Nonuniform video timing')

    bounds=set(a for a,*_ in shots)
    if not portrait: bounds.update([31*FPS,47*FPS,48*FPS,49*FPS,50*FPS,3030,3060,3090])
    light=y.mean(axis=(1,2))
    delta=np.zeros(len(y))
    flashes=[]
    for start in range(1,len(y),100):
        stop=min(len(y),start+100)
        dy=y[start:stop].astype('int16')-y[start-1:stop-1]
        delta[start:stop]=np.abs(dy).mean(axis=(1,2))
        for i,f in enumerate((np.abs(dy)>52).mean(axis=(1,2))):
            if f>.28:flashes.append(start+i)
    peaks=sorted((int(i) for i in np.argsort(-delta)[:80] if i not in bounds),
                 key=lambda i:-delta[i])
    # Brief one-frame reversals are worth watching for missed renders or flashes.
    anomalies=[]
    for n in range(1,len(y)-1):
        if min(delta[n:n+2])<2: continue
        gap=np.mean(abs(y[n+1].astype('int16')-y[n-1]))
        if gap<.65*min(delta[n:n+2]): anomalies.append(n)
    raw,_=run(path,'-vn','-ar',str(RATE),'-ac','2','-f','f32le','-')
    stereo=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    duration=expected/FPS
    if abs(len(stereo)/RATE-duration)>.025: raise ValueError('Audio/video duration mismatch')
    music=signal.sosfilt(signal.butter(3,[150,8000],fs=RATE,btype='bandpass',output='sos'),stereo,axis=0)
    db=lambda samples:round(10*float(np.log10(.0000000001+np.mean(samples*samples))),2)
    def rms(sec,seconds=.3):
        return db(music[int(sec*RATE):int((sec+seconds)*RATE)])
    cues=[[at,what,rms(at),rms(max(0,at-.3))] for at,what in events['accents'] if at<duration-.01]
    _,levels=run(path,'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=10:print_format=json','-f','null','-',verbose=True)
    levels=json.loads(levels[levels.rindex('{'):levels.rindex('}')+1])
    summary={'file':path.name,'frames':len(y),'duration':duration,
             'audio_duration':round(len(stereo)/RATE,5),'loudness':levels['input_i'],
             'true_peak':levels['input_tp'],'loudness_range':levels['input_lra'],
             'black_frames':windows(np.flatnonzero(y.max(axis=(1,2))<6)),
             'duplicates':windows(np.flatnonzero(delta[1:]==0)+1),
             'reversals':anomalies,'large_changes':flashes,
             'review':[f'{i} ({i/FPS:.3f}s) {delta[i]:.1f}' for i in peaks[:12]]}
    detail={'video':summary,'shots':[dict(shot=name,first=a,last=b-1,cut=round(delta[a],2),
        min_brightness=round(min(light[a:b]),2),max_brightness=round(max(light[a:b]),2),
        mean_motion=round(np.mean(delta[a+1:b]),2),audio_db=rms(a/FPS,(b-a)/FPS))
        for a,b,name,*_ in shots],
        'audio_cues_150Hz_8kHz':['Each row is time, cue, dBFS in 300 ms after, dBFS in 300 ms before',*cues]}
    (CACHE/(path.stem+'-qa.json')).write_text(json.dumps(detail,indent=2))
    print(json.dumps(summary))
    return detail


def sheet(path,portrait):
    w,h=(144,256) if portrait else (288,162)
    cols=7 if portrait else 5
    raw,_=run(path,'-an','-vf',f"select='eq(mod(n,60),24)',scale={w}:{h}:flags=lanczos",
        '-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-')
    rgb=np.frombuffer(raw,dtype='uint8').reshape(-1,h,w,3)
    result=Image.new('RGB',(cols*w,((len(rgb)+cols-1)//cols)*(h+18)),(20,21,23))
    draw=ImageDraw.Draw(result)
    for i,a in enumerate(rgb):
        x,y=(i%cols)*w,(i//cols)*(h+18)
        result.paste(Image.fromarray(a),(x,y))
        draw.text((x+4,y+h+1),f'{i+0.4:.1f} s',fill='white')
    result.save(CACHE/(path.stem+'-sheet.jpg'),quality=93)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('path',type=Path)
    parser.add_argument('--portrait',action='store_true')
    parser.add_argument('--sheet',action='store_true')
    args=parser.parse_args()
    check(args.path,args.portrait)
    if args.sheet: sheet(args.path,args.portrait)
