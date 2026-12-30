"""Gabungkan foto cek menjadi lembar periksa. Pakai: python tools/lembar.py videos/<nama> keluar.jpg [kolom] [s01,s02] [lebar]"""
import sys, pathlib, math
from PIL import Image, ImageDraw
d = pathlib.Path(sys.argv[1])/'cek'; col = int(sys.argv[3]) if len(sys.argv) > 3 else 6; ids = sys.argv[4].split(',') if len(sys.argv) > 4 and sys.argv[4] != 'semua' else None; w = int(sys.argv[5]) if len(sys.argv) > 5 else 300
fs = [f for f in sorted(d.glob('s*.jpg')) if not ids or f.stem.split('_')[0] in ids]; h = w*16//9; S = Image.new('RGB', (col*w, math.ceil(len(fs)/col)*h))
for i, f in enumerate(fs):
    im = Image.open(f).resize((w, h), Image.LANCZOS); ImageDraw.Draw(im).text((8, 6), f.stem, fill='white', stroke_width=2, stroke_fill='black'); S.paste(im, (i % col*w, i//col*h))
S.save(sys.argv[2], quality=88)
