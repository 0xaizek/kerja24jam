# Short dunia kerja: aturan kerja

Repo ini membuat Short vertikal 1080x1920 (60-70 dtk) berbahasa Indonesia tentang Employee & Corporate Life: bertahan, berkembang, dan untung di dunia kerja tanpa mengorbankan diri. Penonton: fresh graduate, pencari kerja, karyawan 20-35 tahun.

## Urutan kerja (dua titik berhenti)
1. **Ide**: 3 ide mengejutkan + judul + sumber yang benar-benar dibuka + 1 rekomendasi. TUNGGU pilihan.
2. **Naskah** `videos/<nama>/naskah.json` (tanda `|` memecah kalimat menjadi shot) dan `SUMBER.md` (tabel "Di video" / "Di sumber", lalu bagian rekaan).
3. **Suara**: `<python venv-suara> tools/suara.py videos/<nama>`. Setiap kata harus terdengar benar.
4. **Gambar**: `latar.js` (lokasi dan benda) dan `shots.js` (satu fungsi per shot).
5. **Periksa**: `bash cek.sh <nama> semua .05,.5,.95` lalu LIHAT `lembar.jpg`. Perbaiki dan ulangi sampai bersih.
6. **Audio**: `suara_efek.json` + `tools/audio.py` (otomatis -14 LUFS).
7. **Preview**: `node tools/render.mjs <nama> video videos/<nama>/preview.mp4 .5`, lalu `~/.short-tinta/Scripts/python.exe tools/cek_ulang.py`. Kirim naskah + preview. TUNGGU persetujuan.
8. **Final**: `bash tools/final.sh <nama>` (render, periksa, ganti final lama, buat salinan ringan di bawah 20 MB). LIHAT gambarnya.
9. **Caption**: SETIAP final selesai, tulis `CAPTION.md` dan kirim draft-nya bersama video. SATU baris singkat (maks 100 karakter termasuk 3 tagar) yang bisa dipakai sekaligus sebagai judul Shorts dan caption TikTok/Reels. Tanpa penjelasan, daftar, atau sumber.

## Branding: maskot biru (WAJIB, permintaan Aizek 30 Des 2026)
- Maskot muncul di SETIAP video: `maskot()` dari `engine3d/tokoh.js`. Ciri: kaus biru muda berkerah tinggi, lambang "i" biru tua di dada, kacamata bulat tebal, alis tebal, rambut hitam disisir ke samping. Jangan ubah cirinya dan jangan beri ciri ini ke tokoh lain.
- Perannya selalu sudut pandang penonton yang MASIH KELIRU: dia melakukan kesalahan yang dibahas. Tokoh yang benar memakai warna lain (oranye).
- Dia keliru karena belum tahu, bukan bodoh atau jahat, supaya penonton mau merasa diwakili.
- Warna data mengikuti tokoh: grafik pihak yang keliru berwarna biru.
- Periksa di tahap naskah: siapa yang keliru? Kalau bukan maskot, tukar perannya.

## Pola (Ricks Clips, dipelajari dari gambar dan teks videonya)
- Detik 0: kejadian paling aneh sudah berlangsung. Tanpa salam, logo, atau judul.
- Taruhan jelas sebelum detik ke-8. Jawabannya ditahan sampai akhir.
- Shot 2-4 dtk, tiap shot membawa informasi baru. Label di layar cukup untuk memahami cerita tanpa suara.
- Kalimat terakhir sengaja belum selesai dan disambung kalimat pertama (`sambung` di naskah.json). Shot terakhir memakai fungsi yang sama dengan shot pertama dengan waktu negatif, sehingga gambarnya menyatu.
- Ambil polanya saja. Jangan menyalin karakter atau naskah.

## Gaya gambar
**Gaya aktif: stickman 3D "kantor kaca"** (30 Des 2026, dari video contoh kiriman Aizek): `"mesin": "3d"`, mesin `engine3d/` (three.js, satuan METER, y ke atas). Contoh: `videos/gaji-20-juta-kantor`. Ciri: kulit krem, mata hitam besar, tangan bulat, baju lengan panjang berwarna polos; HRD perempuan berbaju merah dengan cepol; kantor berdinding kaca dengan ruang tunggu hijau pucat dan kursi oranye, jendela kota, meja kuning; penjelasan di panggung biru nila. Lampu: `kaca`, `biru`, `laut`.
Cadangan: kartun lukisan 2D (`engine/`, satuan cm, tanpa kunci `mesin`), contoh `videos/gaji-20-juta-lukis`. Stickman 3D versi lama di `videos/gaji-20-juta` ditolak.
- Istilah teori dijelaskan dengan perumpamaan benda nyata, satu benda untuk satu arti, dan artinya ditulis di layar (jangkar = angka pertama, kapal = tawaran gaji). Tunjukkan dua keadaan yang berlawanan.
- Nominal harus masuk akal untuk karyawan Indonesia (mis. budget Rp5 juta, minta Rp20 juta), bukan angka fantastis.
- Bila topiknya pilihan sikap, bandingkan dua tokoh dengan warna tetap (biru = maskot yang keliru, oranye = yang benar), kondisi awal sama, dan hasil yang berbeda.

## Kit adegan (mulai dari sini untuk video baru)
- `engine3d/kit.js` berisi tokoh, lokasi, gerak tangan, raut wajah, dan pembuat adegan: `solo`, `duo`, `trio`, `pegang` (kartu atau `hp`), `wawancara`, `kerja`, `besar`, `batang`, `ramai`. Benda perumpamaan: `motor`, `kucing`, `bolaKaki`, `gawang`, lokasi `LOK.lapangan`.
- `engine3d/benda.js` berisi benda tambahan: `mejaKecil`, `tangga`, `lampuGantung`, `mik`, `topiPilot`, `headset`, `tanaman`, `telepon` + `TELEPON` (HP di telinga), dan gambar `hati`, `nada`, `cahaya`.
- `engine3d/benda2.js` berisi benda gelombang ketiga: `aliran`, `nodaBaju`, `piring`, `map`, `sofa`, `pagar`, `lilitan`, `treadmill`, `botol`, `buku`, `kado`, `bunga`, `ranjang`, `loker`, `ransel`, `koin`, `lampuLalin`, `kodok`, `fotokopi`, `hpKecil`, `pensil`.
- Angka di narasi wajib dicek di log suara: "enam puluh enam persen" pernah terdengar 96 persen. Beri kata pengantar ("naik jadi ...") lalu rekam ulang.
- Motor yang dikendarai: sembunyikan standarnya (`mtr.children.at(-1).visible = false`).
- Yang wajib dibuat khusus tiap video: `pembuka(tau)` (shot pertama dan terakhir memakai fungsi yang sama) dan adegan perumpamaannya. Contoh ringkas: `videos/kelemahan-perfeksionis/shots.js`.
- Tiap video memuat satu kalimat "Ibarat ..." dengan benda sehari-hari, tepat setelah alasan utamanya.
- Beberapa video sekaligus: jalankan suara di latar belakang, lalu `bash tools/antre.sh <log suara> <nama...>`. LIHAT `cek/akhir.jpg` sebelum mengirim. Tahap preview hanya boleh dilewati kalau Aizek memintanya.
- Beberapa video sekaligus dikirim dalam SATU daftar lengkap (video, lokasi file, caption) setelah semuanya selesai, bukan satu per satu.
- Naskah sekitar 150-165 kata menghasilkan 60 detik. Periksa kata yang salah terdengar di log suara ("lowongan" dan "keras-keras" pernah tidak jelas) dan ganti kalimatnya. `tools/dengar.py` mendengar ulang narasi.
- Nilai grafik memakai ukuran sumber; jangan memberi nama batang yang mengubah arti penelitian (mis. "sebelum/sesudah" untuk perbandingan dua kelompok).

## Masuk akal
- Satuan cm, lantai y=0, y ke atas negatif. Orang 170-175 cm, meja 74, dudukan 46.
- Kaki di lantai; tangan memakai IK ke posisi benda. Benda jatuh memakai g = 981 cm/s^2.
- Pakaian, arah cahaya, dan kondisi benda sama di semua shot satu lokasi.
- Grafik dimulai dari nol dan tingginya sebanding dengan angka sumber.
- Angka rekaan diberi keterangan "contoh" di layar.

## Jebakan yang pernah terjadi
- Siku atau lutut menekuk ke dalam: arah IK. Siku dipilih otomatis; kunci dengan `paksa` kalau tangan bergerak melewati dua arah.
- Lengan menutupi tulisan kartu: gambar kartu di `antar`, pegang di tepi bawah, `bag: true`, dan kecilkan `isi`.
- Teks narasi di y=1400; kalau menutupi label benda, pakai `capY` (biasanya 1500, sampai 1640 kalau label atau benda utama ada di bawah).
- Tetes cairan dengan kilau di tengah terlihat seperti biji kopi: pakai bentuk tetes tanpa kilau.
- Benda terangkat dengan pegas bisa lepas dari tangan: pakai `easeOut` untuk benda yang dipegang.
- Setelah animasi selesai kamera harus tetap bergerak, kalau tidak shot terbaca macet.

- Benda bertulisan yang dipegang dari depan: pakai `bawa()` di shots.js (badan, lalu benda, lalu jari `bag: true`), jari di tepi luar kartu.
- Layar belah: pakai `belah()` + `garisBelah()`, dan gambar meja di tiap belahan supaya badan tidak terlihat terpotong.

## Jebakan 3D
- Tangan baru lebih besar (.07 m): pegang kartu di tepi (x sekitar .25), kalau tidak angkanya tertutup.
- Label jangan ditaruh di atas papan nama ruangan atau layar kapal; sembunyikan `tunggu.tanda` bila bertabrakan.
- Dua tokoh berhadapan di layar 9:16: jarak kepala maks 1,4 m, `dua()` di shots.js sudah pas. Kepala menoleh ke kamera sekitar .7 rad.
- Kartu besar diangkat dengan tangan yang jauh dari kamera, supaya lengan tidak menutupi wajah. Jangkauan lengan hanya .62 m.
- Kamera di dalam benda (sekat, tangga) membuat layar hitam karena garis tepi digambar dari sisi dalam.
- Wajah gelap kalau cahaya datang dari belakang kepala: beri `dari` khusus pada shot close-up.
