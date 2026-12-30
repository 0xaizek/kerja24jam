# kerja24jam

Pembuat Short animasi dunia kerja. Aturan kerja ada di `CLAUDE.md`.

Alat: Canvas 2D di Edge/Chrome tanpa jendela (gambar), Libra-TTS (suara), numpy (musik dan efek), ffmpeg.

1. `npm install`
2. Python untuk suara: `libra_tts`, `faster-whisper`, `numpy`, `soundfile`. Python untuk pemeriksaan dan audio: `numpy`, `pillow`, `soundfile`, `faster-whisper`. Jalankan dengan `PYTHONUTF8=1`.
3. Ikuti urutan kerja di `CLAUDE.md`. Contoh lengkap: `videos/gaji-20-juta-lukis/`.

Video dan suara hasil render tidak disimpan di repo.

## Mesin gambar
| `mesin` di naskah.json | Folder | Contoh |
|---|---|---|
| `3d` (cadangan, gayanya ditolak) | `engine3d/`: `panggung.js` renderer dan cahaya, `stickman.js` tokoh bersendi | `videos/gaji-20-juta` |
| kosong (aktif) | `engine/`: kartun lukisan 2D | `videos/gaji-20-juta-lukis` |
