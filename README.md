# Namarental — katalog rental demo

Situs statis berbahasa Indonesia untuk demo katalog rental, jual-beli, dan artikel. Dibuat dari berkas yang Anda berikan, dengan adapter fixture agar alur katalog bisa berjalan di GitHub Pages. Tidak ada build step untuk halaman utama.

## Isi

- `index.html`, `style.css`, `data.js`, `app.js`: katalog responsif, pencarian, filter, detail produk, keranjang lokal, estimasi sewa, dan formulir untuk menyiapkan pesan WhatsApp.
- `assets/`: ikon dan foto contoh yang disimpan bersama situs.
- `admin.html`: penjelasan bahwa admin tidak berfungsi pada Pages; tidak ada login atau penyimpanan palsu.
- `vps/`: aplikasi Flask dan petunjuk instalasi VPS dari arsip sumber.
- `.github/workflows/pages.yml`: workflow publikasi berkas statis ke GitHub Pages.

## Batasan mode demo

GitHub Pages hanya menyajikan file statis. Produk, harga, ketersediaan, cabang, artikel, dan diskon di `data.js` adalah contoh; perubahan data di file tersebut memerlukan commit dan deployment baru. Keranjang hanya tersimpan di browser yang digunakan. Halaman tidak menyimpan pesanan, mengunggah foto, menghitung statistik, atau menyediakan login admin. Nomor WhatsApp pada fixture sengaja kosong agar tombol tidak mengarah ke nomor yang tidak diketahui.

Sebelum demo sebagai bisnis nyata, perbarui produk, harga, stok, diskon, identitas/cabang di `data.js`; atur `s.wa` memakai format internasional digit saja (misalnya 62…); serta ganti foto dengan aset yang memang Anda miliki hak untuk gunakan. Foto di `assets/` adalah materi contoh yang ditemukan lewat pencarian web; status lisensinya belum diverifikasi dan tidak boleh dianggap sebagai lisensi komersial. Sumber yang terlihat pada pencarian: Sienna Sinclaire Studios (foto setup studio), PROCAM (Sony FX6), The Home Depot (set PA VEVOR), Guitar Center (lighting), dan materi produk Movo. Ganti dengan foto milik klien sebelum pemakaian publik/komersial.

## GitHub Pages

Workflow `Deploy Namarental to GitHub Pages` berjalan saat ada push ke `main`. Aktifkan GitHub Pages dengan sumber **GitHub Actions** bila repo belum dikonfigurasi demikian. Setelah workflow berstatus sukses, alamat project site umumnya `https://<username>.github.io/namarental/`.

Repositori dengan file situs ini harus dapat diakses oleh mekanisme publikasi Pages yang diizinkan oleh jenis akun GitHub. Jika repo bersifat privat pada paket yang tidak mengizinkan Pages publik, ubah visibilitas repo menjadi publik (repo berisi kode dan fixture demo) atau gunakan paket GitHub yang mendukung Pages untuk repo privat.

## Menjalankan secara lokal

Jalankan `python3 -m http.server 3000` dari folder repo dan buka `http://localhost:3000/`. API Pages diemulasikan lokal di `data.js`; tidak diperlukan Flask untuk demo ini.

## Versi lengkap dengan backend

Versi Flask asli dan file web aslinya berada di `vps/`. Ikuti `vps/BACA-DULU.md` untuk pemasangan di VPS Ubuntu. Backend itu terpisah dari workflow Pages dan menjadi jalur yang tepat jika perlu admin, data persisten, upload produk, dan pesanan yang dikelola server.

## Tes lokal

Jalankan `node --test tests/demo.test.cjs` untuk memeriksa fixture, pencarian/filter, detail, dan perhitungan estimasi.
