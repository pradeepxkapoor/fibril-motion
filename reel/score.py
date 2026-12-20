"""Original 28-bar electronic score and synchronized sound design.

All sources are oscillators, impulses or filtered seeded noise. No samples.
Produces the stereo master and a level curve for the player shot.
"""
from pathlib import Path
import json
import math

import numpy as np
from scipy import signal
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / '.lab' / 'film'
SR, FPS, BPM = 48000, 60, 120
B = 60 / BPM
LENGTH = 28 * 4 * B
N = int(SR * LENGTH)
PI = np.pi
TAU = 2 * PI
rng = np.random.default_rng(260220)
music, air, drums, fx, room, repeat = [np.zeros((N, 2), dtype=np.float32) for _ in range(6)]
duck = np.ones(N)
hits = []


def clock(seconds):
    return np.arange(round(seconds*SR), dtype=np.float64) / SR


def hz(midi):
    return 440.0 * 2**((midi - 69) / 12)


def osc(freq, t, phase=0):
    return np.sin(TAU*freq*t + phase)


def edge(t, a=.004, release=.025):
    return np.clip(t/a, 0, 1) ** 1.32 * np.clip((t[-1]-t)/release, 0, 1)**1.32


def filt(x, mode, cutoff, order=2):
    return signal.sosfilt(signal.butter(order, cutoff, btype=mode, output='sos', fs=SR), x, axis=0)


def texture(t, low, high):
    x = filt(rng.normal(size=len(t)), 'bandpass', [low, high])
    return x / max(.001, np.std(x))


def place(bus, at, y, gain, pan=0, send=0, echo=0):
    start = int(round(at*SR))
    loc = max(start,0)
    last = min(start+len(y),N)
    if last <= loc:
        return
    part = y[loc-start:last-start]
    if part.ndim == 1:
        part = part[:,None] * np.array([math.sqrt(1-pan), math.sqrt(1+pan)])
    part = part * gain
    bus[loc:last] += part
    if send:
        room[loc:last] += part*send
    if echo:
        repeat[loc:last] += part*echo


def kick(at, gain=1):
    t = clock(.69)
    pitch = TAU*(46.25*t + 4.3*(1-np.exp(-t*22)) + .58*(1-np.exp(-t*293)))
    body = np.sin(pitch+.14)*np.exp(-t*8.6) + .12*np.sin(2*pitch)*np.exp(-t*16)
    snap = texture(t, 880, 7300)*np.exp(-t*379)
    sound = np.tanh(1.56*body + .37*snap)
    place(drums,at,sound*edge(t,.0007,.07),.6*gain)
    q = int(round(at*SR))
    u = clock(.44)
    shape = 1 - .67 * np.exp(-np.maximum(0,u-.027)*12) * np.minimum(1,u/.005)
    duck[q:q+len(u)] = np.minimum(duck[q:q+len(u)],shape)


def snap(at,gain=1):
    t=clock(.42)
    skin = osc(177+24*math.sin(at*7.3),t,2.5 * (1-np.exp(-t*135))) * np.exp(-t*29)
    hits = sum(np.exp(-np.maximum(t-s,0)*111)*(t>s) for s in [0,.009,.018,.027])
    grit = texture(t,1010,9460) * (hits*.25 + np.exp(-t*23)*.17)
    brush = texture(t,510,1610)*np.exp(-t*26)*.47
    y = np.tanh(1.26*(skin*.47+grit+brush))*edge(t,.0009,.05)
    place(drums,at,y,.253*gain,.015,.22)
    place(drums,at+.0061,np.roll(y,327),.067*gain,-.61,.45)


def tick(at,gain=1,pan=0,open_hat=False):
    t=clock(.21 if open_hat else .085)
    z=texture(t,7200,15600)
    z+=.28*osc(5821,t,2.3*osc(1890,t))+.12*osc(7050,t)
    v=24 if open_hat else rng.uniform(63,118)
    place(drums,at,z*edge(t,.0015,.025)*np.exp(-t*v),.058*gain,pan,.22)


def pluck(at,note,gain=1,pan=0,duration=1.15,sharp=1):
    t=clock(duration)
    f=hz(note)
    # A short FM attack gives the note a glassy edge, then the fundamentals ring.
    y=osc(f,t,.77*sharp*osc(f*2.006,t)*np.exp(-t*33))
    y+=.45*osc(f*2.002,t,.08)*np.exp(-t*8.4)
    y+=.21*osc(f*3.014,t,.3)*np.exp(-t*15.3)*sharp
    y+=.12*osc(f*4.69,t,.2)*np.exp(-t*17.4)
    y+=.20*texture(t,1700,7200)*np.exp(-t*245)
    y*=np.exp(-6.7*t/duration)*edge(t,.003,.055)
    place(music,at,y,.147*gain,pan,.53,.40)


def pad(at, notes, seconds, gain, edge_time=.79):
    t=clock(seconds)
    x=np.zeros((len(t),2))
    for j,note in enumerate(notes):
        for side in (0,1):
            f=hz(note)
            drift = (.035+.033*j)*osc(.31+j*.07,t,.42*j)+.21*osc(.17,t,j)
            for detune in [-.0037,.0009,.0041]:
                phase=rng.uniform(0,TAU)
                w=TAU*(f*(1+detune+(side-.5)*.0026)*t+drift)+phase
                y=np.sin(w) + .34*np.sin(2*w+.25) + .17*np.sin(3*w+.56)+.081*np.sin(5*w)
                x[:,side]+=y * (.88**j)
    swell=edge(t,edge_time,seconds*.33)*(.88+.12*osc(.9,t))
    x *= swell[:,None]
    place(air,at,x,gain*.022,send=.46)


def bass(at,note,length,gain=.9,cutoff=770):
    t=clock(length)
    f=hz(note)
    angle=TAU*f*t + .048*osc(3.1,t)
    # Fundamental in the center. Motion in the upper partials, ducked by the kick.
    tone=np.sin(angle+.25*np.exp(-t*26))
    buzz=np.zeros_like(t)
    for n in range(2,17):
        buzz+=np.sin(angle*n+.2*n)/(n**.86)
    y = tone + .46*filt(buzz,'lowpass',cutoff) * (.34+.7*np.exp(-t*10))
    y+=.096*osc(f*4.016,t)*np.exp(-t*6)
    env=edge(t,.009,min(.14,length*.45))*(.79+.28*np.exp(-6*t))
    place(music,at,np.tanh(1.26*y)*env,.28*gain,send=.034)


def wash(at,length,gain,up=False,high=6900):
    t=clock(length)
    p = t/t[-1]
    texture_pair=[]
    for i in range(2):
        body=texture(t,160,1160)
        glass=texture(t,2500,high)
        m = (1-p)**2.8
        x=(body*.71+glass*(.24+.62*m))*m*(.87+.13*osc(5,t,i))
        texture_pair.append((x*edge(t,.017,.06))[::-1 if up else 1])
    place(fx, at-length if up else at, np.stack(texture_pair,axis=1),gain*.06,send=.42)


def sweep(at,length,gain,pan=.6):
    t=clock(length)
    p=t/t[-1]
    a = 1 - abs(2*p-1)
    y=(texture(t,140+70*math.cos(at),1360)+texture(t,2120,9100)*a*.31)*a**2.6
    y+=osc(174+48*math.cos(at*3),t,24*(p**1.5))*a**2*.30
    y=y[:,None]*np.stack([1+pan*(1-2*p),1-pan*(1-2*p)],axis=1)
    place(fx,at-length*.5,y,gain*.093,send=.29)


def thump(at,note=30,gain=1):
    t=clock(2.24)
    f=hz(note)
    w = TAU*f*t + 34 * (1-np.exp(-t*11))
    x = np.sin(w) + .33*np.sin(w*1.998)+.18*np.sin(w*3.017)
    h = texture(t,65,565)
    y = np.tanh((x+.51*h*np.exp(-t*5))*1.34) * edge(t,.004,.32) * np.exp(-t*3.2)
    place(fx,at,y,.329*gain,send=.14)
    wash(at,.82,.71*gain)
    hits.append((at,'impact'))


def click(at, bright=1, gain=1, pan=0):
    t=clock(.092)
    x = (osc(bright*1046,t,.41)+.32*osc(bright*1718,t))*np.exp(-t*96)
    x += texture(t,1200,8200) * np.exp(-t*181)*1.9
    body=osc(282*bright,t,1.96*(1-np.exp(-t*77)))*np.exp(-t*81)
    place(fx,at,(x+body)*edge(t,.00065,.02),gain*.139,pan,.17)
    hits.append((at,'click'))


def chime(at, root, gain=1):
    for j,note in enumerate([root,root+7,root+14]):
        t=clock(2.61)
        f=hz(note)
        y=(osc(f,t)+.42*osc(f*1.003,t)+.21*osc(f*3.004,t)*np.exp(-8*t))*np.exp(-t*3.8)
        place(fx,at+j*.051,y*edge(t,.004,.2),.11*gain*(.82**j),(j-1)*.28,.63,.26)
    hits.append((at,'chime'))


def grit(at,end,count,amount):
    for j in range(count):
        u=j/count
        t=clock(.048)
        f=hz(int(rng.choice([78,81,85,88,90,93,97,100]))-12)
        grain=(osc(f,t)+texture(t,2400,8100)*.69)*np.exp(-t*rng.uniform(100,220))
        place(fx,at+(end-at)*u**.74,grain*edge(t,.0017,.008),
              amount*rng.uniform(.012,.047),rng.uniform(-.8,.8),.54,.12)


def voice(at,note,duration,amount,slide=0,pan=0):
    """A soft, bent lead with a breathy attack and a widening high octave."""
    t=clock(duration)
    f=hz(note)
    angle=TAU*f*(t+slide*.073*(1-np.exp(-t/.073)))+.21*osc(4.3,t)*np.minimum(1,t*3)
    envelope=np.exp(-t/(.68*duration))
    mask=edge(t,min(.075,duration*.3),duration*.38)*envelope
    bend=angle+.345*np.sin(angle*1.004)*np.exp(-t*4)
    l=np.sin(bend+.37)+.36*np.sin(1.997*angle)+.26*np.sin(angle*3.002)*np.exp(-2*t)
    h=np.sin(bend*1.005)+.47*np.sin(angle*2.004+.5)+.13*np.sin(angle*3.994)
    tone=(l*.65+h*.5)*mask
    stereo=np.stack((tone*(1-pan),tone*(1+pan)),axis=1)
    stereo[:,0]+=mask*.34*np.sin(angle*.993)
    stereo[:,1]+=mask*.34*np.sin(angle*1.009)
    place(music,at,stereo,.105*amount,send=.52,echo=.32)


def shimmer(at,note,amount):
    f=hz(note)
    t=clock(.87)
    x=osc(f,t,.7)+osc(2.015*f,t)*.33+osc(1.5*f,t)*.42
    env=edge(t,.012,.48)*np.exp(-5.4*t)
    place(fx,at-.87,(x*env)[::-1],.113*amount,.18,.4)
    place(fx,at,x*env,.073*amount,-.18,.58)


def hook(at,amount):
    # A falling fifth answered higher. Both climaxes use the same phrase.
    for i,(dt,n,d,a,slide) in enumerate([
        (0,73,.69,.91,-.059),(.74,69,.26,.83,0),(1,66,.71,1.06,.021),
        (1.75,68,.37,.73,-.018),(2.125,69,.685,1,.013),(2.87,76,.27,.95,0),
        (3.14,73,.59,1.1,.029),(3.75,69,.28,.89,0),(4,68,.56,1.27,-.081),
        (4.625,71,.32,.7,0),(5,76,.49,.82,-.025),(5.48,73,.3,.61,0),
    ]):
        voice(at+dt,n,d,a*amount,slide,.13*math.sin(i*1.49))


def score():
    # Each bar is 2 seconds. Each pair is the sub and its upper chord.
    changes = [
        (30,[49,56,57,64,73]), (30,[49,56,57,64,73]),
        (38,[50,57,61,64,69]), (38,[50,57,61,64,69]),
        (35,[47,54,57,62,69]), (37,[49,56,59,64,68]),
        (30,[49,56,57,64,73]), (30,[49,56,57,64,73]),
        (38,[50,57,61,64,69]), (38,[50,57,61,64,69]),
        (35,[47,54,57,62,69]), (35,[47,54,57,62,69]),
        (37,[49,56,59,64,68]), (30,[49,56,57,64,73]),
        (30,[49,56,57,64,73]), (38,[50,57,61,64,69]),
        (38,[50,57,61,64,69]), (33,[52,57,59,61,68]),
        (40,[47,52,56,61,66]), (35,[47,54,57,62,69]),
        (35,[47,54,57,62,69]), (38,[50,57,61,64,69]),
        (37,[49,56,59,64,68]), (30,[49,56,57,64,73]),
        (38,[50,57,61,64,69]), (40,[47,52,56,61,66]),
        (30,[49,56,57,64,73]), (30,[49,56,57,64,73])]
    for bar,(root,notes) in enumerate(changes):
        at=bar*2
        full = 13<=bar<19 or 23<=bar<=25
        beat = 3<=bar<7 or 8<=bar<13 or full or 20<=bar<23
        if bar==0 or notes!=changes[bar-1][1]:
            n=1
            while bar+n<len(changes) and notes==changes[bar+n][1]: n+=1
            pad(at-.33,notes,2*n+1.45,.86 if full else .98,.75)
        if beat:
            # Offset sixteenths and syncopated bass leave room for the UI Foley.
            if full:
                ks=[0,3,6,10,14] if bar%2 else [0,4,6,11,14]
                if bar==25: ks=[0,3,6,8,10,11]
                pattern=[(0,2.6,0,1),(3,2.5,0,.91),(6,3,12,.62),(10,3,0,1),(14,1.85,7,.64)]
            else:
                ks=([0,6,11] if bar%2 else [0,7,12])
                pattern=[(0,5,0,.88),(6,2,7,.54),(10,5,0,.84)]
            if bar in [6,12,22]: ks=[0,6,8]
            if bar in [8,20]: ks=[0,10]
            if bar==17: ks=[0,7,10]
            for k in ks:
                kick(at+k*.125,1 if not k else .75 if k%4==0 else .62)
            for pos,d,octave,level in pattern:
                if bar in [6,12,22,25] and pos>=10: continue
                bass(at+pos*.125,root+octave,.125*d,level*(1.12 if full else 1),1160 if full else 410)
            snap(at+1, .95 if full else (.42 if bar in [8,9,10,12,22] else .71))
            if full:
                snap(at+.5,.55)
                if bar not in [13,17,25]: snap(at+1.5,.66)
            for i in range(16):
                if (i%2 and not full) or (bar in [6,12,22,25] and i>=12):continue
                if i in [0,8]:continue
                off=.008 if i%2 else 0
                tick(at+i*.125+off, (.74 if i%4==2 else .29)*rng.uniform(.65,1.1),
                     rng.uniform(-.46,.46),i%8==6)
        elif bar in [0,1,2,7,19,26]:
            bass(at,root,1.5,.63,290)
        if bar in [0,2,7,19]:
            pluck(at+.028,notes[-1],.71,.18,2.11,.5)
            pluck(at+.75,notes[-2],.47,-.46,1.31,.74)
        elif 2 < bar < 26:
            motif=([4,2,3,1,3,2] if bar%2==0 else [2,3,4,0,2,1])
            for j,k in enumerate([0,3,6,9,11,14]):
                if not full and j%2:continue
                if bar in [6,12,22,25] and k>=10:continue
                note=notes[motif[j]]
                if note<56: note+=12
                if full and j in [2,4]: note+=12
                pluck(at+.125*k,note,[.97,.53,.82,.7,.44,.76][j],.43*sin_wave(j,bar),
                      .93 if full else 1.42,.7 if full else .42)
    for at,note,gain in [(0,30,1.03),(2,30,.82),(4,38,.85),(6,38,.59),(10,37,.62),
                         (12,30,.71),(16,38,.64),(18,38,.48),(22,35,.69),(26,30,.86),
                         (30,38,.79),(34,33,.66),(38,35,.68),(42,38,.52),(46,30,.88),(52,30,1.07)]:
        thump(at,note,gain)
    for at,length,gain in [(1.92,.87,.77),(3.99,1.06,.81),(5.95,.58,.77),(11.96,1.13,1),
                           (15.97,.68,.62),(17.92,.48,.47),(21.96,.76,.8),(25.96,1.84,1.17),
                           (29.92,.55,.82),(33.95,1.24,.97),(37.97,.65,.67),(41.96,.64,.54),
                           (45.96,1.42,1.11),(49.97,.68,.82),(51.99,1.5,1.19)]:
        wash(at,length,gain,True)
    for i,at in enumerate([.91,2.96,4.01,6,7.96,9.97,11.65,14,16,16.97,17.93,20,21.95,
                           23.95,26,27.97,30,31,32,33.5,34,36,37.97,40,42,44,46,47,48,49,50,50.5,51,51.5,52]):
        size=[.43,.37,.52,.28,.7][i%5]
        intensity=.36 if at<46 else (.31 if at in [47,49,51.5] else .11)
        if at in [9.97,11.65,16.97,21.95,27.97,33.5,37.97,42,44]: intensity=.14
        sweep(at,size,intensity,.61 if i%2 else -.61)
    for at,tone in [(6.49,1.13),(8.01,.73),(10.5,1.17),(11.5,.79),(14.48,1),(18.98,.92),
                    (19.11,1.21),(20.98,.82),(21.09,1.37),(24.96,1.12),(28.49,.8),
                    (38.97,.76),(39.96,1.04),(40.95,1.25),(42.18,1),(44.5,1.3)]:
        click(at,tone,.97)
    for i in range(17):
        click(22.13+2.48*(1-((17-i)/17)**1.4),.61*2**(i/16),.15+i*.01,math.sin(i*.41)*.43)
    for i in range(16):
        click(42.18+i*.067+rng.uniform(-.012,.012),rng.uniform(.65,1.21),rng.uniform(.21,.48),.38*sin_wave(i,1))
    for at,end,count,level in [(0,1.7,62,.71),(3.4,4,28,.81),(6.63,7.94,33,.84),
                               (10.53,11.56,45,.9),(14.56,15.98,122,1.17),(22,25,83,.67),
                               (30,31.74,47,.84),(39.98,40.93,47,.83),(48,51.78,141,1.08)]:
        grit(at,end,count,level)
    for at,note,gain in [(4,62,.79),(16,69,.8),(19.12,69,.69),(21.1,71,.58),(24.99,73,.97),
                         (44.58,68,.73),(52.02,66,1.13)]:
        chime(at,note,gain)

    for at,note in [(3.965,69),(15.965,69),(25.93,73),(33.95,76),(45.95,73),(51.97,78)]:
        shimmer(at,note,.74)
    voice(6,73,1.46,.54,-.043)
    voice(8,69,1.1,.53,.019)
    voice(8.93,66,.87,.64,.03,.23)
    voice(19.2,69,.77,.29,0,-.21)
    voice(21.12,71,.64,.34,-.029)
    hook(26,1.03)
    voice(32,69,1.19,.79,.02)
    voice(33.25,73,.58,.82,-.02)
    voice(34,76,1.73,.85,-.086)
    voice(36,71,1.22,.75,.02)
    hook(46,1.27)
    voice(52.02,66,2.6,.89,.035)
    # Leave a split-second of air ahead of the two drops and the final chord.
    for stamp in [26,46,52]:
        pos=int(SR*stamp)
        shape=(1-np.linspace(0,1,int(.181*SR))**2*.92)[:,None]
        for bus in [music,air,drums,fx]:
            bus[pos-len(shape):pos]*=shape


def sin_wave(j,bar):
    return math.sin(j*1.82+bar)


def finish():
    out=music*duck[:,None]+air*(.53+.47*duck[:,None])+drums+fx
    for i in range(1,6):
        n=int(SR*.375*i)
        y=filt(repeat[:-n], 'lowpass', 5800/i)
        out[n:]+=y[:,::-1 if i%2 else 1] * (.61**(i-1))
    # Separate diffuse stereo rooms with decorrelated early reflections.
    t=clock(3.51)
    for ch in range(2):
        imp=texture(t,210,6600)*np.exp(-2.49*t)*edge(t,.032,.11)
        imp*=.64/np.linalg.norm(imp)
        for delay,g in [(19,.15),(34,-.19),(47,.14),(85,.12)]:
            imp[round(SR*.001*(delay+ch*3))]+=g
        y=filt(room[:,ch]+.18*room[:,1-ch],'highpass',155)
        out[:,ch]+=signal.fftconvolve(y,imp,mode='full')[:N]
    out=filt(out,'highpass',27)
    out*=edge(clock(LENGTH),.007,1.21)[:,None]
    out=np.tanh(out*1.29)*.88
    print('Peak %.2f dBFS, RMS %.2f dBFS' %
          (20*np.log10(abs(out).max()),10*np.log10((out**2).mean())))
    OUT.mkdir(parents=True,exist_ok=True)
    sf.write(OUT/'score.wav',out,SR,subtype='PCM_24')
    # The waveform in the reel is driven by this exact mix.
    levels=[]
    for band in (out, filt(out,'lowpass',110),filt(out,'bandpass',[290,2700]),filt(out,'highpass',4700)):
        scale=band.reshape(-1,SR//FPS,2)
        rms=np.sqrt(np.mean(scale**2,axis=(1,2)))
        levels.append(np.clip(rms/np.percentile(rms,99.6),0,1.1))
    (OUT/'levels.json').write_text(json.dumps(np.round(np.array(levels).T,4).tolist()))
    (OUT/'grid.json').write_text(json.dumps(dict(bpm=BPM,fps=FPS,samples=N,rate=SR,
        beats=list(range(0,int(LENGTH*FPS),int(B*FPS))),accents=sorted(hits)),indent=2))


if __name__=='__main__':
    score()
    finish()
