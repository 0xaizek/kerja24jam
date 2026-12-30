"""Dengar ulang narasi.wav: <python venv-suara> tools/dengar.py videos/<nama> [detik awal] [detik akhir]"""
import sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
x, sr = sf.read(sys.argv[1]+'/narasi.wav'); a, b = float((sys.argv+['0'])[2]) if len(sys.argv) > 2 else 0, float(sys.argv[3]) if len(sys.argv) > 3 else len(x)/sr
x = x[int(a*sr):int(b*sr)]; z = np.interp(np.arange(0, len(x), sr/16000), np.arange(len(x)), x).astype(np.float32)
print(' '.join(s.text.strip() for s in WhisperModel('small', device='cpu', compute_type='int8').transcribe(z, language='id')[0]))
