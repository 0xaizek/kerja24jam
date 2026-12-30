"""Narasi Libra-TTS: naskah.json -> narasi.wav + timing.json (batas shot dan waktu tiap kata dari pendengaran ulang Whisper).
Pakai: <venv-suara>/python tools/suara.py videos/<nama>
'sambung' = kalimat pembuka yang ikut diucapkan lalu dipotong, supaya intonasi akhir mengalir ke detik 0."""
import sys, json, re, hashlib, pathlib, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from libra_tts import LibraTTS
d = pathlib.Path(sys.argv[1]); D = json.loads((d/'naskah.json').read_text('utf8')); V = D['suara']
L = LibraTTS(); sr = L.sample_rate; W = WhisperModel('small', device='cpu', compute_type='int8')
bersih = lambda s: re.sub(r'\W', '', s.lower())
def dengar(x):
    z = np.interp(np.arange(0, len(x), sr/16000), np.arange(len(x)), x).astype(np.float32)
    return [w for s in W.transcribe(z, language='id', word_timestamps=True)[0] for w in s.words]
def rapat(x, maks=.2):
    n = int(.01*sr); m = len(x)//n; b = np.sqrt((x[:m*n].reshape(m, n)**2).mean(1)) > .012; i0, i1 = np.where(b)[0][[0, -1]]; keep = []; q = 0
    for i in range(max(0, i0-2), min(m, i1+6)):
        q = 0 if b[i] else q+1
        if q*.01 <= maks: keep.append(i)
    y = np.concatenate([x[i*n:(i+1)*n] for i in keep]); q = int(.004*sr); y[:q] *= np.linspace(0, 1, q); y[-q:] *= np.linspace(1, 0, q); return y
def cocok(ref, hw, dur):  # waktu awal tiap kata naskah; kata yang tak terdengar persis diinterpolasi
    a = [None]*len(ref); sm = difflib.SequenceMatcher(None, [bersih(r) for r in ref], [bersih(h.word) for h in hw], autojunk=False)
    for m in sm.get_matching_blocks():
        for k in range(m.size): a[m.a+k] = float(hw[m.b+k].start)
    a[0] = 0.; a.append(dur); i = 0
    while i < len(a)-1:
        j = i+1
        while a[j] is None: j += 1
        w = np.cumsum([0]+[len(bersih(r))+1.5 for r in ref[i:j]]); s, e = a[i], a[j]
        for k in range(i+1, j): a[k] = s+(e-s)*w[k-i]/w[-1]
        i = j
    return a, sm.ratio()
t = 0.; out = []; shots = []; kata = []
for no, b in enumerate(D['baris'], 1):
    parts = [p.strip() for p in b['teks'].split('|')]; assert len(parts) == len(b['shot']), b
    ref = [w for p in parts for w in p.split()]; sam = b.get('sambung', ''); ucap = ' '.join(parts+([sam] if sam else [])); best = None
    for x, y in D.get('lafal', {}).items(): ucap = ucap.replace(x, y)
    # kalimat yang tidak berubah diambil dari simpanan, jadi revisi naskah hanya merekam ulang kalimat yang diganti
    sp = d/'cek'/'suara'/(hashlib.md5(json.dumps([ucap, V], sort_keys=True).encode()).hexdigest()+'.npz'); sp.parent.mkdir(parents=True, exist_ok=True); ada = sp.exists()
    for sd in range(0 if ada else V['ambil']):
        x = rapat(np.asarray(L.synthesize(ucap, voice=V['nama'], lang='id', style=V['gaya'], pace=V['pace'], seed=sd), np.float32)); hw = dengar(x)
        a, r = cocok(ref+sam.split(), hw, len(x)/sr)
        if best is None or r > best[0]+.004: best = (r, sd, x, a, ' '.join(h.word.strip() for h in hw))
        if r > .995: break
    if ada: z = np.load(sp); x = z['x']; a = [float(q) for q in z['a']]; print(f'{no:2d} dari simpanan', flush=True)
    else: r, sd, x, a, h = best; print(f'{no:2d} cocok {r:.3f} take {sd} | {h}', flush=True)
    if sam and not ada:
        c = int(a[len(ref)]*sr); rg = range(max(300, c-int(.1*sr)), min(len(x)-300, c+int(.06*sr)), 48); c = min(rg, key=lambda i: np.abs(x[i-150:i+150]).mean()); x = x[:c].copy(); q = int(.008*sr); x[-q:] *= np.linspace(1, 0, q)
    a = a[:len(ref)]+[len(x)/sr]; x = x/np.sqrt((x[np.abs(x) > .01]**2).mean())*.12
    if not ada: np.savez(sp, x=x, a=np.array(a))
    k = 0
    for p, s in zip(parts, b['shot']): shots.append({'id': s, 'a': round(t+a[k], 3)}); k += len(p.split())
    for i, w in enumerate(ref): kata.append({'w': w, 'a': round(t+a[i], 3), 'b': round(t+a[i+1], 3)})
    j = np.zeros(int(b.get('jeda', D['jeda'])*sr), np.float32); out += [x, j]; t += (len(x)+len(j))/sr
for i, s in enumerate(shots): s['b'] = shots[i+1]['a'] if i+1 < len(shots) else round(t, 3)
y = np.concatenate(out); y = np.tanh(y/np.abs(y).max()*1.3)*.9; sf.write(d/'narasi.wav', y, sr)
(d/'timing.json').write_text(json.dumps({'durasi': round(t, 3), 'shot': shots, 'kata': kata}, ensure_ascii=False, indent=1), 'utf8')
print('durasi', round(t, 2)); print(' '.join(f"{s['id']}:{s['b']-s['a']:.1f}" for s in shots))
