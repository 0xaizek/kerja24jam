"""Transkrip balik narasi untuk memastikan setiap kata terdengar benar. Pakai: python tools/cek_suara.py videos/<nama>"""
import sys, json, re, difflib, pathlib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
d = pathlib.Path(sys.argv[1]); m = WhisperModel('small', compute_type='int8')
a, sr = sf.read(d/(sys.argv[2] if len(sys.argv) > 2 else 'narasi.wav'), always_2d=True); a = a.mean(1); a = np.interp(np.arange(0, len(a), sr/16000), np.arange(len(a)), a).astype('float32')
seg, _ = m.transcribe(a, language='id', word_timestamps=True)
hear = [(re.sub(r'\W', '', w.word.lower()), w.start) for s in seg for w in s.words]
tim = json.loads((d/'timing.json').read_text('utf8'))['kata']; ref = [re.sub(r'\W', '', w['w'].lower()) for w in tim]
sm = difflib.SequenceMatcher(None, ref, [h[0] for h in hear], autojunk=False)
print('kecocokan %.3f' % sm.ratio())
for op, a, b, c, e in sm.get_opcodes():
    if op != 'equal': print('  naskah:', ' '.join(ref[a:b]), '| terdengar:', ' '.join(h[0] for h in hear[c:e]))
off = [hear[x.b+k][1]-tim[x.a+k]['a'] for x in sm.get_matching_blocks() for k in range(x.size)]
print('selisih waktu teks: rata %.2f, maks %.2f dtk' % (sum(off)/len(off), max(map(abs, off))))
