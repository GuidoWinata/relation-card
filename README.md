# Relation Card

Dek percakapan statis berisi 60 pertanyaan untuk pasangan. Satu layar digunakan bersama, dan percakapan berlangsung secara lisan.

## Jalankan lokal

Dari direktori proyek, jalankan:

```sh
python3 -m http.server 8000
```

Buka [localhost:8000](http://localhost:8000). Gunakan HTTP agar browser dapat memuat modul JavaScript dan bank pertanyaan.

## Cara bermain

Pilih **Mulai Percakapan**, lalu ketuk kartu atau tekan Enter atau Spasi saat kartu tertutup mendapat fokus. Setelah kartu dibuka, pilih **Selanjutnya** atau geser ke kiri. Pilih **Sebelumnya** atau geser ke kanan untuk kembali. Panah kiri dan kanan juga berfungsi saat fokus berada pada kartu. **Lewati pertanyaan** dapat digunakan kapan saja dalam dek. Memuat ulang halaman mengakhiri sesi.

## Struktur

- `index.html` memuat layar, kontrol, dan dialog.
- `assets/css/` memuat tata letak, gaya visual, flip 3D, dan pengaturan pengurangan gerak.
- `assets/js/deck.js` memvalidasi data dan mengelola urutan serta status kartu. `app.js` menangani layar dan fokus. `motion.js` mengoordinasi animasi. `gestures.js` menangani drag dan swipe.
- `data/questions.json` memuat pertanyaan dari [PRD](relation-card-prd.json).

Untuk menyunting pertanyaan, ubah `text` di `data/questions.json`. Pertahankan 60 entri dengan ID stabil, kategori internal yang dikenal, dan teks yang unik setelah normalisasi. Aplikasi menampilkan layar **Coba lagi** jika bank pertanyaan tidak dapat dimuat atau gagal validasi.

## Hosting statis

Publikasikan `index.html`, `favicon.svg`, `assets/`, dan `data/` dengan struktur direktori yang sama. Gunakan HTTPS untuk hosting publik. GitHub Pages dapat memakai folder root, dan Cloudflare Pages dapat memakai direktori proyek sebagai direktori output tanpa perintah build. Path relatif mendukung hosting di subpath repositori. Sesi berada di memori dan tidak membutuhkan server aplikasi atau penyimpanan browser.
