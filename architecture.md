# Arsitektur & arah desain — Namarental

## Arsitektur
Situs GitHub Pages statis tanpa build step: HTML, CSS, JavaScript vanilla, fixture data lokal di `data.js`, dan aset foto lokal di `assets/`. Tidak ada panggilan jaringan ke API katalog. Keranjang disimpan lokal pada peramban; checkout menyusun ringkasan untuk WhatsApp setelah nomor kontak pemilik diisi. Sumber Flask asli tetap disimpan utuh di `vps/` sebagai opsi deployment VPS, tetapi tidak dijalankan oleh Pages.

## Arah desain

**Arah terpilih — katalog editorial perlengkapan acara.** Arah ini sesuai dengan situs penyewaan kamera, audio, dan tata cahaya serta brief Pages statis. Karakter visualnya terinspirasi etalase katalog studio yang modern: bersih, hangat, berani, dengan penekanan kuat pada perangkat dan harga.

- **Prinsip inti:** produk menjadi fokus; status rental mudah dipahami; alur cari hingga pesan singkat; sample/demo diberi label transparan.
- **Warna:** latar tulang muda dan grafit memberi rasa studio profesional; koral sebagai aksen brand; hijau hanya untuk ketersediaan/pemesanan.
- **Tata letak:** hero dua kolom di desktop, panel visual produk dan kontrol katalog yang ringkas; kartu katalog adaptif 2 kolom seluler dan 4 kolom desktop.
- **Elemen khas:** monogram N dalam lencana koral, label nomor item editorial, dan panel hero gelap dengan garis grid halus.
- **Interaksi:** pencarian dan filter langsung, detail produk dalam dialog, tanggal sewa dengan perhitungan durasi, keranjang persisten di browser, dan pesan siap kirim melalui WhatsApp.
- **Gerak:** transisi kecil pada kartu/tombol dan perpindahan banner; hormati preferensi reduced-motion.
- **Tipografi:** sistem sans-serif bawaan perangkat; hirarki jelas antara headline, nama produk, dan harga.
- **Esensi brand:** katalog perlengkapan rental yang ringkas untuk membantu tim acara menemukan peralatan yang pas. Kepribadian: praktis, rapi, sigap.
- **Suara brand:** bahasa Indonesia langsung dan informatif. Contoh: “Siapkan gear. Fokus ke acaranya.” dan “Pilih perangkat, tentukan tanggal, lalu kirim detailnya.”
- **Logo:** kotak koral dengan monogram N geometris di samping wordmark Namarental.
- **Warna brand:** koral hangat.

## Batasan demo
Data, diskon, cabang, dan foto produk adalah contoh, bukan data pemilik. Tanpa backend, halaman admin hanya memberi informasi, data keranjang tersimpan pada perangkat pengunjung, dan tidak ada autentikasi atau penyimpanan pesanan. Nomor WhatsApp sengaja kosong sampai pemilik mengatur `wa` di `data.js`.
