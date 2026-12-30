#!/usr/bin/env bash
# Antrean full render: bash tools/antre.sh <log suara> <nama...>. Menunggu suara tiap video selesai, lalu durasi, audio, final, dan lembar periksa.
log=$1; shift; py=~/.short-tinta/Scripts/python.exe; vs=../tools/venv-suara/Scripts/python.exe; export PYTHONUTF8=1
for v in "$@"; do
  until awk -v v="$v" '$0=="== " v{a=1;next} /^== /{a=0} a&&/^durasi/{f=1} END{exit !f}' "$log"; do sleep 5; done
  # durasi minimal 60 dtk: jeda antarkalimat dilonggarkan sedikit, kalimat diambil dari simpanan
  if $py - "$v" <<'P'
import json, sys
p = f'videos/{sys.argv[1]}/'; d = json.load(open(p+'timing.json', encoding='utf8'))['durasi']; N = json.load(open(p+'naskah.json', encoding='utf8'))
if d >= 60: sys.exit(1)
j = min(.38, .12+(60.4-d)/(len(N['baris'])-1))
for b in N['baris'][:-1]: b['jeda'] = round(j, 3)
json.dump(N, open(p+'naskah.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
P
  then $vs tools/suara.py videos/$v 2>&1 | grep durasi; fi
  $py tools/audio.py videos/$v | tail -1 && bash tools/final.sh $v && cp videos/$v/final-ringan.mp4 videos/$v/cek/final-$v.mp4
  rm -rf videos/$v/cek/akhir; mkdir -p videos/$v/cek/akhir
  $py - "$v" <<'P'
import json, sys, subprocess
from PIL import Image
v = sys.argv[1]; S = json.load(open(f'videos/{v}/timing.json', encoding='utf8'))['shot']; I = []
for s in S:
    f = f"videos/{v}/cek/akhir/{s['id']}.png"; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(round(s['a']+(s['b']-s['a'])*.75, 3)), '-i', f'videos/{v}/final.mp4', '-frames:v', '1', '-vf', 'scale=285:-1', f]); I.append(Image.open(f))
w, h = I[0].size; c = Image.new('RGB', (w*9, h*((len(I)+8)//9)))
for k, i in enumerate(I): c.paste(i, (k % 9*w, k//9*h))
c.save(f'videos/{v}/cek/akhir.jpg', quality=88)
P
  echo "SELESAI $v"
done
