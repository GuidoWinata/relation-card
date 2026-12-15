# Relation Card

Relation Card mengambil kanvas hangat, hierarki editorial, dan garis pemisah tipis dari [referensi Oura](design-references/oura.md). [PRD](relation-card-prd.json) mendasari pengalaman bermain.

## Warna dan tipografi

| Warna | Penggunaan |
| --- | --- |
| Warm Ivory `#F5EEE4` | Kanvas dan teks pada tombol primer |
| Soft Mocha `#C9AD9A` | Lapisan kartu dan garis punggung kartu |
| Dusty Rose `#9C6468` | Lapisan kartu dan aksen dekoratif |
| Dark Burgundy `#3D2C2E` | Teks utama dan tombol primer |

Cormorant Garamond dipakai untuk judul, wordmark, dan pertanyaan. Inter dipakai untuk kontrol dan teks penjelas. Teks aksen memakai rona mawar yang lebih gelap agar terbaca jelas di atas ivory.

## Halaman awal

Pada layar lebar, judul dan ilustrasi dek punya dua kolom yang mengisi ruang di antara header dan panduan. Pada layar sempit, ilustrasi menyusul tombol Mulai Percakapan. Tiga kartu ilustrasi berada langsung di atas kanvas. Garis tipis menandai panduan, dengan kalimat pembuka dalam serif dan teks pendukung dalam sans-serif.

## Halaman kartu

Kartu aktif mengikuti proporsi 5:7 dengan sudut 14 px. Lebarnya sekitar 82% dari viewport pada ponsel, dengan batas 348 px. Pada desktop, lebar 320–380 px mengikuti ruang vertikal yang tersedia. Halaman dapat digulir ketika layar pendek. Sampai tiga kartu di belakang kartu aktif memakai rotasi dan offset tetap. Tekstur kertas dan bayangan kontak memberi kedalaman pada permukaan.

Pertanyaan rata kiri dan diposisikan di tengah ruang antara label merek dan garis bawah. Ukuran huruf mengikuti lebar kartu, sekitar 26–36 px. Pertanyaan panjang memakai ukuran yang lebih kecil. Posisi dalam dek memakai angka tabular dan garis progres 2 px. Selanjutnya menjadi tindakan utama. Panduan gestur mengikuti kemampuan pointer utama perangkat.

Lapisan tumpukan, gerak kartu aktif, dan rotasi muka kartu memakai elemen terpisah. Animasi mengikuti preferensi pengurangan gerak sistem.
