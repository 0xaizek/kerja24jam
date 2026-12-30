"""Uji sambungan ulang: gabung akhir + awal, dengarkan ulang, dan bandingkan frame terakhir dengan frame pertama.
Pakai: python tools/cek_ulang.py videos/<nama> <video.mp4>"""
import sys, subprocess, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from PIL import Image, ImageChops, ImageStat
d, v = sys.argv[1:3]; a, sr = sf.read(d+'/audio.wav'); a = a.mean(1); x = np.concatenate([a[-int(5.5*sr):], a[:int(5.2*sr)]]); x = np.interp(np.arange(0, len(x), sr/16000), np.arange(len(x)), x).astype('float32')
seg, _ = WhisperModel('small', compute_type='int8').transcribe(x, language='id'); print('terdengar saat berulang:', ' '.join(s.text.strip() for s in seg))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', v, '-vf', 'select=eq(n\\,0)', '-frames:v', '1', d+'/cek/_awal.png']); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-sseof', '-1', '-i', v, '-update', '1', d+'/cek/_akhir.png'])
A, B = (Image.open(f'{d}/cek/{n}.png').convert('RGB') for n in ('_awal', '_akhir')); print('beda frame akhir vs awal: %.1f dari 255' % np.mean(ImageStat.Stat(ImageChops.difference(A, B)).mean))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-sseof', '-2.6', '-i', v, '-vf', 'fps=5,scale=260:-1,tile=7x2', '-frames:v', '1', d+'/lembar-ending.jpg'])
