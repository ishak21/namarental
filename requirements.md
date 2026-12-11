# Kebutuhan produk — Namarental

## Sasaran
Menyediakan situs demo katalog perlengkapan rental dan jual beli yang dapat dibuka publik melalui GitHub Pages dan nyaman didemokan kepada calon klien.

## Fitur yang harus ada
- Tab katalog rental, jual beli, dan artikel.
- Kartu listing dengan foto, harga, ketersediaan, merek, dan kategori.
- Pencarian dan filter jenis, kategori, cabang, serta urutan harga/nama.
- Dialog detail dengan deskripsi, spesifikasi, isi paket, dan rekomendasi.
- Pemilihan tanggal sewa dan hitung durasi.
- Keranjang dengan jumlah per item dan estimasi subtotal, diskon sewa, total.
- Form pemesanan yang menyusun barang/tanggal/kontak pelanggan untuk WhatsApp.
- Layout responsif, pilihan tema terang/gelap.

## Batasan yang diketahui
- Pages hanya menyajikan berkas statis. Untuk demo, katalog dan artikel menggunakan fixture di `data.js`; Pages tidak menjalankan Flask API, database, file upload, statistik, ataupun autentikasi admin.
- Keranjang hanya lokal di browser pengunjung; pesanan dikirim manual melalui WhatsApp dan tidak disimpan oleh situs.
- WhatsApp pemilik belum disediakan, sehingga konfigurasi `wa` tetap kosong pada versi awal agar demo tidak mengarah ke nomor rekaan.
- Harga, diskon, cabang, deskripsi dan foto yang tampak adalah data/visual contoh dan harus diganti untuk penggunaan aktual.
- Versi Flask asli dan panduan VPS disimpan di `vps/` sebagai alternatif penuh-backend, terpisah dari deployment Pages.
