# Lunar V11, pasang model dari Forge3D

## Untuk pemakaian sendiri

1. Klik **Ekspor → GLB WebAR** di hasil kacamata Forge3D.
2. Di Lunar pada `localhost`, pilih **Frame Premium 2026 → Impor GLB**.
3. Pilih file yang diunduh. Model langsung dicoba dan disimpan pada browser itu.
4. Muat ulang halaman untuk memakainya lagi. Ikon tong sampah menghapus salinan IndexedDB. Pilih **Reset ukuran dan posisi** untuk kembali ke setelan awal.

Berkas tetap di komputer. Lunar memeriksa metadata WebAR, dimensi, bagian bernama, versi glTF dan Meshopt sebelum menyimpan. Impor dibatasi 1 MB dan geometri hasil decode maksimal 24 MiB.

## Katalog bersama

Salin GLB WebAR yang boleh dipakai publik ke `platform/public/glasses/webar/collection/`. Nama berkas menjadi nama kartu. Thumbnail PNG, JPG, atau WebP boleh disimpan dengan nama depan yang sama. Build ulang platform agar kartu muncul pada katalog.

## Kalibrasi lokal

Tambahkan `&fitDebug=1` ke URL lokal. Baris **Uji AR V11** menunjukkan yaw, jumlah sampel dan galat perpindahan saat frame mengikuti landmark hidung. Sesuaikan ukuran dan tinggi melalui kontrol try-on. Telinga yang tertutup rambut tak bisa diukur oleh kamera satu arah. V11 memperkirakan kedua titik di gagang dari pelipis kiri dan kanan.
