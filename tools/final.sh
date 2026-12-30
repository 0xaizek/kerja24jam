#!/usr/bin/env bash
# Render final yang sudah disetujui: bash tools/final.sh <nama>. Menimpa file final lama hanya bila render baru berhasil.
set -e; n=$1; d=videos/$n; py=~/.short-tinta/Scripts/python.exe
node tools/render.mjs $n video $d/final-baru.mp4 1 | tail -1
ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of compact $d/final-baru.mp4
ffmpeg -hide_banner -i $d/final-baru.mp4 -vf blackdetect=d=0.05,freezedetect=n=-60dB:d=0.5 -af ebur128 -f null - 2>&1 | grep -E "black_start|freeze_|Error|^ +I:" | tail -4 || true
$py tools/cek_ulang.py $d $d/final-baru.mp4 | tail -1
mv -f $d/final-baru.mp4 $d/final.mp4
# salinan ringan di bawah 20 MB untuk dikirim lewat chat
for p in 1 2; do ffmpeg -y -loglevel error -i $d/final.mp4 -vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -preset medium -b:v 2050k -pass $p -passlogfile "$d/cek/pl" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart $([ $p = 1 ] && echo "-an -f null -" || echo $d/final-ringan.mp4); done
rm -f $d/cek/pl*; ls -la $d/*.mp4
