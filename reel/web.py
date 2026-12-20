"""Build the four-film static player. All inputs are original Fibril renders."""
import io
from pathlib import Path
import shutil
import subprocess
import tempfile

import imageio_ffmpeg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RELEASE = ROOT/'release'
OUT = RELEASE/'watch'
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
# Aim below 24 MiB per file with frequent seek points for the chapter buttons.
MOVIES = [
    ('Showreel', '1280:720', 3190, True, 1.25),
    ('Portrait', '900:1600', 5810, True, .61),
    ('Spring', '1920:1080', 21100, False, .79),
    ('Undertow', '1920:1080', 14650, False, 7.58),
]

def poster(source, time, destination, width):
    data = subprocess.check_output([FFMPEG, '-nostdin', '-loglevel','error','-ss',str(time),
        '-i',str(source),'-frames:v','1','-vf',f'scale={width}:-2:flags=lanczos',
        '-pix_fmt','rgb24','-c:v','png','-f','image2pipe','-'])
    Image.open(io.BytesIO(data)).save(destination,quality=92,method=5)

def player():
    OUT.mkdir(exist_ok=True,parents=True)
    for asset in (ROOT/'reel'/'player').iterdir():
        if asset.is_file() and not asset.name.startswith('.'):
            shutil.copyfile(asset,OUT/asset.name)
    for title, dimensions, rate, sound, stamp in MOVIES:
        source = RELEASE/f'Fibril-{title}.mp4'
        target = OUT/(title.lower()+'.mp4')
        print(title,flush=True)
        if not target.exists() or target.stat().st_mtime<source.stat().st_mtime:
            with tempfile.TemporaryDirectory() as temp:
                common=[FFMPEG,'-hide_banner','-loglevel','error','-nostdin','-y','-i',str(source),
                    '-vf',f'scale={dimensions}:flags=lanczos+accurate_rnd,format=yuv420p,setsar=1',
                    '-c:v','libx264','-preset','medium','-threads','10','-b:v',str(rate)+'k',
                    '-g','120','-passlogfile',str(Path(temp)/'film')]
                audio=['-c:a','aac','-b:a','184k','-ar','48000'] if sound else ['-an']
                subprocess.run(common+['-pass','1','-an','-f','null','-'],check=True)
                working=target.with_suffix('.partial.mp4')
                subprocess.run(common+['-pass','2',*audio,'-movflags','+faststart',str(working)],check=True)
                if working.stat().st_size>=24*1024**2:
                    raise RuntimeError('Lower the bitrate for '+title)
                working.replace(target)
        poster(source,stamp,OUT/(title.lower()+'.webp'),810 if title=='Portrait' else 1536)
        print(target.name,target.stat().st_size,'bytes',flush=True)
    for i,t in enumerate([.48,11.42,19.34,29.08,32.91,40.64,48.32]):
        poster(RELEASE/'Fibril-Showreel.mp4',t,OUT/f'chapter-{i}.webp',448)

if __name__=='__main__':
    player()
