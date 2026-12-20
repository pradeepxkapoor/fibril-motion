"""Re-edit Overtone on bar lines for the portrait reel, preserving click times."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT=Path(__file__).resolve().parent.parent
CACHE=ROOT/'.lab'/'film'


def edit():
    shots=json.loads((ROOT/'reel'/'vertical.json').read_text())
    grid=json.loads((CACHE/'grid.json').read_text())
    master,sr=sf.read(CACHE/'score.wav')
    fps=grid['fps']
    samples=sr//fps
    result=np.zeros((shots[-1][1]*samples,2))
    hits=[]
    for a,b,_,_,offset in shots:
        first=round(offset*sr)
        count=(b-a)*samples
        start=a*samples
        if start:
            # Crossfade the lead-in before the beat. Preserve the attack.
            n=int(.052*sr)
            u=np.linspace(0,1,n)[:,None]
            result[start-n:start]=result[start-n:start]*(1-u)+u*master[first-n:first]
        result[start:start+count]=master[first:first+count]
        hits.extend([round(t-offset+a/fps,5),name] for t,name in grid['accents'] if offset<=t<offset+(b-a)/fps)
    n=int(.952*sr)
    result[-n:]*=np.linspace(1,0,n)[:,None]**1.41
    sf.write(CACHE/'portrait.wav',result,sr,subtype='PCM_24')
    grid.update(samples=len(result),accents=hits,beats=[b for b in grid['beats'] if b<shots[-1][1]])
    (CACHE/'portrait-grid.json').write_text(json.dumps(grid,indent=2))


if __name__=='__main__':
    edit()
