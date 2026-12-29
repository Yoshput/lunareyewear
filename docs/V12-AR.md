# Virtual Try-On V12

V12 mengubah tampilan real-time pada koleksi premium di /try-on. GLB WebAR Forge3D V10 tetap kompatibel dengan Lunar. V12 adalah versi mesin AR. Label pada kartu GLB menyatakan versi berkas.

## Kalibrasi dan batas penggunaan

Tatap kamera selama kurang lebih satu detik. Ukuran awal berasal dari jarak sudut mata dan pipi dalam koordinat 3D. Saat wajah dekat posisi depan, mesin belajar perbandingan tiga rentang wajah. Median ketiganya menjaga lebar tetap konsisten saat salah satu sisi tidak terukur dengan baik. Profil hanya hidup dalam memori selama wajah terdeteksi. Profil diulang setelah kehilangan wajah, lompatan besar, jeda panjang, atau pergantian model.

Tumpuan tengah mengikuti landmark 168. Koreksi kecil hanya menyentuh arah melintang menggunakan dua titik lain pada pangkal hidung. Pengaturan manual bergerak bersama kepala. Hanya bagian gagang, selubung, dan inti logam yang menerima perubahan arah dan batas visibilitas. Kedalaman dan tinggi telinga adalah estimasi dari pelipis, sehingga tampilan ini tidak bisa dipakai sebagai pengukuran fisik untuk pemesanan.

Untuk sepuluh produk premium, kedua web memakai lebar katalog relatif terhadap acuan 140 mm. Lensa cembung, rim melengkung, engsel, dan pin dibuat di browser. Tekstur dan kontur referensi produk 1511 dan 1535 menggunakan revisi 4. GLB yang memiliki metadata menggunakan kalibrasi masing-masing.

1050 EBC FLEXI (Valutton 1517) tetap ada di katalog dengan foto asli. Model dan teksturnya dikeluarkan dari AR dan Model 3D karena mutu gambar. Tautan Try-On lama menampilkan pemberitahuan tanpa menyalakan kamera. Sebelum mengaktifkan kembali suatu model, periksa potongan foto, kontur, dan sambungan kedua gagang di lima sudut.

Pencahayaan memakai sampel sementara 16 × 12 piksel di area wajah setiap sekitar 160 ms. Refleksi berubah sesuai arah kepala dan cahaya. Bayangan ditambahkan di area hidung dan ujung gagang yang terlihat. Pengukuran cahaya dan kalibrasi tidak menyimpan atau mengirim gambar. Fungsi Simpan foto terpisah dari proses fitting.

## Pemeriksaan di browser

Buka /try-on?fitDebug=1 di localhost atau 127.0.0.1. Pilih frame, tatap kamera, kemudian putar kepala perlahan ke dua sisi. Indikator mencatat depan dalam toleransi 6° dan setiap sisi dalam toleransi 3° dari target 35°. Tahan tiap sudut sekurangnya 320 ms dan lima sampel, dengan kemiringan vertikal maksimum 15°. Pemeriksaan dimulai ulang bila wajah hilang. Selisih filter menunjukkan jarak layar antara pusat hasil filter dan target tracking. Angka ini tidak mengukur jarak gagang terhadap telinga asli.

## Pengujian lokal

Dari root Lunar dengan Chrome dan dependensi proyek yang sudah tersedia, jalankan perintah berikut.

```powershell
node tests/try-on-render.mjs
node tests/try-on-replay.mjs 'D:\fixtures\portrait.png'
node tests/try-on-camera.mjs 'D:\fixtures\portrait.png'
node tests/local-webar.mjs
```

Uji render mencakup semua model bawaan pada 0°, ±20°, ±35°, gerakan kontinu dan kehilangan tracking. Hasil tanpa foto wajah ada di test-results/try-on. Untuk menjalankan uji yang sama terhadap koleksi I See You, isi ISY_ROOT dengan direktori proyek itu. Untuk uji video simulasi, isi AR_TEST_BASE dengan alamat server lokal yang diinginkan. Gunakan gambar lokal yang menampilkan satu wajah. Uji replay menghitung landmark dari gambar dan memutar titik dalam ruang 3D. Uji kamera memasukkan gambar sebagai aliran video sintetis melalui halaman aplikasi, memblokir akses jaringan luar dan tidak memberikan izin webcam.

Uji langsung manusia tetap diperlukan untuk menilai kontak telinga, pengaruh rambut, perspektif kamera, dan kestabilan saat kepala bergerak cepat.
