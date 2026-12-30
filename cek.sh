# bash cek.sh <video> <s01,s02|semua> [u] [lebar] [kolom] -> lembar.jpg
rm -f videos/$1/cek/s*.jpg; node tools/render.mjs $1 foto $2 ${3:-.15,.55,.95} && ~/.short-tinta/Scripts/python.exe tools/lembar.py videos/$1 lembar.jpg ${5:-6} semua ${4:-330}
