"""Musik + efek suara sintetis (bebas hak cipta) + narasi -> audio.wav. Kejadian dibaca dari videos/<nama>/suara_efek.json
Pakai: python tools/audio.py videos/<nama>"""
import sys, json, pathlib, numpy as np, soundfile as sf
d = pathlib.Path(sys.argv[1]); tim = json.loads((d/'timing.json').read_text('utf8')); ev = json.loads((d/'suara_efek.json').read_text('utf8'))
sr = 48000; N = int(round(tim['durasi']*30)/30*sr); R = np.random.default_rng(7); S = {s['id']: (s['a'], s['b']) for s in tim['shot']}
nz = lambda n: R.standard_normal(n)
def lp(x, f):  # filter FFT halus
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/sr); return np.fft.irfft(X/(1+(q/f)**4), len(x))
def bp(x, a, b): return lp(x, b)-lp(x, a)
T = lambda s: np.arange(int(s*sr))/sr
nrm = lambda x: x/(np.abs(x).max()+1e-9)
def whoosh(s=.35): t = T(s); return nrm(bp(nz(len(t)), 300, 2600))*np.sin(np.pi*t/s)**2
def boom(s=1.3): t = T(s); return np.sin(2*np.pi*(38*t+18*(1-np.exp(-t*9))/3))*np.exp(-t*3.2)+.35*nrm(lp(nz(len(t)), 220))*np.exp(-t*6)
def splash(s=.9): t = T(s); return nrm(bp(nz(len(t)), 350, 5200))*np.minimum(t/.02, 1)*np.exp(-t*4.5)+.4*np.sin(2*np.pi*(90*t-20*t*t))*np.exp(-t*8)
def pop(s=.6): t = T(s); return .8*np.sin(2*np.pi*(130*t+260*t*t))*np.exp(-t*13)+.8*splash(s)
def clank(s=.7): t = T(s); return sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*k)*a for f, k, a in [(310, 7, .8), (527, 9, .6), (1190, 13, .5), (1873, 18, .35)])+.5*nrm(bp(nz(len(t)), 800, 6000))*np.exp(-t*40)
def creak(s=1.6): t = T(s); f = 70+35*np.sin(2*np.pi*.9*t)+25*t; return nrm(bp(np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*(.5+.5*np.sin(2*np.pi*7*t)), 180, 1500))*np.sin(np.pi*t/s)
def alarm(s=2.): t = T(s); f = np.where((t*2.4) % 1 < .5, 720, 560); return nrm(lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/sr)), 2300))*np.minimum(1, (s-t)*8)
def air(s=2., a=90, b=1400): t = T(s); return nrm(bp(nz(len(t)), a, b))*np.clip(np.minimum(t/.25, (s-t)/.25), 0, 1)*(.8+.2*np.sin(2*np.pi*1.7*t))
def gemuruh(s=2.): return air(s, 28, 170)
def motor(s=2.): t = T(s); return nrm(lp(np.sign(np.sin(2*np.pi*(62*t+4*t*t)))+.4*nz(len(t)), 620))*np.clip(np.minimum(t/.1, (s-t)/.3), 0, 1)
def bor(s=1.): t = T(s); return nrm(bp(nz(len(t)), 120, 900)*(.6+.4*np.sin(2*np.pi*19*t)))*np.clip((s-t)/.06, 0, 1)
def pintu(s=.8): t = T(s); return .5*nrm(bp(nz(len(t)), 150, 1600))*np.sin(np.pi*t/s)+np.pad(clank(.3), (0, len(t)))[:len(t)]*.2
def gelembung(s=2.): 
    x = np.zeros(int(s*sr)); 
    for i in range(int(s*26)): p = R.random()**.6*(s-.12); t = T(.1); f = 260+R.random()*620; y = np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*38); j = int(p*sr); x[j:j+len(y)] += y*(.3+p/s)
    return nrm(x)
def bel(s=1.8, f=880): t = T(s); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.2+k))*a for k, a in [(1, 1), (2.01, .4), (3.02, .2)])
def tik(s=.06): t = T(s); return np.sin(2*np.pi*1500*t)*np.exp(-t*90)
def naik(s=1.5): t = T(s); return nrm(bp(nz(len(t)), 200, 2400))*(t/s)**3
def angin(s=2.): t = T(s); return nrm(bp(nz(len(t)), 220, 900)*(.55+.45*np.sin(2*np.pi*.45*t+1))+.4*bp(nz(len(t)), 900, 1900)*(.5+.5*np.sin(2*np.pi*.8*t)))*np.clip(np.minimum(t/.2, (s-t)/.2), 0, 1)
def letus(s=.35): t = T(s); return nrm(bp(nz(len(t)), 300, 7000))*np.exp(-t*34)+.8*np.sin(2*np.pi*(190*t-160*t*t))*np.exp(-t*20)
def tembak(s=.2): t = T(s); return nrm(bp(nz(len(t)), 1200, 9000))*np.exp(-t*60)+.4*np.sin(2*np.pi*420*t)*np.exp(-t*45)
def desis(s=2.): t = T(s); return nrm(bp(nz(len(t)), 3000, 9000))*np.clip(np.minimum(t/.08, (s-t)/.25), 0, 1)*(.8+.2*np.sin(2*np.pi*9*t))
def setrum(s=.6): t = T(s); return nrm(bp(np.sign(np.sin(2*np.pi*100*t))*(.4+.6*(R.random(len(t)//960+1).repeat(960)[:len(t)] > .45)), 300, 5000))*np.exp(-t*4.5)
def robek(s=.5): t = T(s); return nrm(bp(nz(len(t)), 500, 6000)*(R.random(len(t)//480+1).repeat(480)[:len(t)] > .5))*np.minimum(1, .25+t/s)*np.clip((s-t)/.03, 0, 1)
def turun(s=1.): t = T(s); return np.sin(2*np.pi*(1500*t-520*t*t/s))*np.clip(np.minimum(t/.03, (s-t)/.3), 0, 1)
BANK = {k: v for k, v in globals().items() if callable(v)}
fxb = np.zeros(N); mus = np.zeros(N)
def put(buf, x, at, g):
    i = max(0, int(at*sr)); n = min(N-i, len(x))
    if n > 0: buf[i:i+n] += x[:n]*g
for e in ev['efek']:
    a, b = S[e['shot']]; s = b-a if e.get('s') == 'shot' else e.get('s'); f = BANK[e['bunyi']]; put(fxb, f(s) if s else f(), a+e.get('t', 0), e['g'])
for s in tim['shot'][1:]: put(fxb, whoosh(.3), s['a']-.16, .1)
# musik: bagian [dari shot, akor MIDI bass, tenaga 0..1, mode]
hz = lambda m: 440*2**((m-69)/12); bpm = 104; beat = 60/bpm
for k, m in enumerate(ev['musik']):
    a = S[m['dari']][0]; b = S[ev['musik'][k+1]['dari']][0] if k+1 < len(ev['musik']) else tim['durasi']; e = m['tenaga']; t = T(b-a); fade = np.clip(np.minimum(t/.08, (b-a-t)/.12), 0, 1); pad = np.zeros(len(t)); bars = max(1, int(np.ceil((b-a)/(beat*4))))
    for q in range(bars):
        ch = m['akor'][q % len(m['akor'])]; i0 = int(q*beat*4*sr); tt = t[i0:int((q+1)*beat*4*sr)]-q*beat*4
        if len(tt): pad[i0:i0+len(tt)] += sum(np.sin(2*np.pi*hz(n)*tt+n)+.5*np.sin(2*np.pi*hz(n)*1.004*tt)+.25*np.sin(4*np.pi*hz(n)*tt) for n in ch)/len(ch)*np.clip(np.minimum(tt/.15, (beat*4-tt)/.1), 0, 1)
    put(mus, pad*fade, a, .1+.05*e)
    if m['mode'] == 'tegang':
        n = int((b-a)/(beat/2))
        for i in range(n):
            ch = m['akor'][int(i//8) % len(m['akor'])]; tt = T(beat/2*.95); y = (np.sin(2*np.pi*hz(ch[0]-12)*tt)+.45*np.sign(np.sin(2*np.pi*hz(ch[0])*tt))*np.exp(-tt*16))*np.exp(-tt*7); put(mus, y, a+i*beat/2, .1+.12*e)
            if e > .5 and i % 2 == 0: k_ = T(.22); put(mus, np.sin(2*np.pi*(48*k_+3.2*(1-np.exp(-k_*32))))*np.exp(-k_*15), a+i*beat/2, .3*e)
            if i % 2: put(mus, nrm(nz(int(.04*sr)))*np.exp(-T(.04)*110), a+i*beat/2, .025+.03*e)
vo, r0 = sf.read(d/'narasi.wav'); vo = np.interp(np.arange(0, len(vo)/r0, 1/sr), np.arange(len(vo))/r0, vo); v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
env = lp(np.abs(v), 6); duck = 1-.5*np.clip(env/.09, 0, 1); mix = v*1.0+mus*.42*duck+fxb*.34*(1-.45*np.clip(env/.09, 0, 1))
mix = np.tanh(mix*1.15)/np.tanh(1.15); mix *= .93/np.abs(mix).max(); mix[-int(.006*sr):] *= np.linspace(1, 0, int(.006*sr))
st = np.stack([mix, mix], 1); w = int(.011*sr); side = (fxb*.12+mus*.1)*duck; st[w:, 1] += side[:-w]; st[:, 0] += side*.0; st = np.clip(st, -.97, .97); sf.write(d/'audio.wav', st, sr); print('audio', round(N/sr, 2), 'dtk, puncak %.2f' % np.abs(st).max(), '| rasio suara/latar %.1f dB' % (20*np.log10(v[env > .05].std()/(mus*.42*duck+fxb*.34*.55)[env > .05].std())))

import subprocess, re, shutil
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', str(p), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
for _ in range(2):
    g = -14-lufs(d/'audio.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(d/'audio.wav'), '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false:attack=2:release=60', '-ar', '48000', str(d/'_a.wav')], check=True); shutil.move(d/'_a.wav', d/'audio.wav')
print('kenyaringan %.1f LUFS' % lufs(d/'audio.wav'))
