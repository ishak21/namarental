# Website Katalog (versi VPS, tanpa Supabase)

## Pasang di VPS Ubuntu
Arahkan dulu A record domain ke IP VPS.

    scp website-katalog-vps.zip user@IP_VPS:~/
    ssh user@IP_VPS
    sudo apt update && sudo apt install -y unzip
    unzip website-katalog-vps.zip -d katalog && cd katalog
    sudo bash install.sh domainklien.com emailadmin@contoh.com

Admin: https://domainklien.com/admin.html

## Update versi baru
Ekstrak zip baru, jalankan lagi `install.sh`. Data dan foto tidak tertimpa, dan database lama otomatis disesuaikan.

## Reset password admin
    sudo -u katalog DATA_DIR=/var/lib/katalog python3 /opt/katalog/app.py admin emailadmin@contoh.com

## Cek kalau error
    systemctl status katalog
    journalctl -u katalog -n 50

## Data dan backup
- Data: /var/lib/katalog (database dan foto)
- Backup harian: /var/backups/katalog. Ini masih di VPS yang sama, jadi salin juga berkala ke komputer lain.

## Catatan
- Format CSV impor: nama;jenis;harga;kategori;merek;satuan_paket;deskripsi
- Menghapus produk tidak menghapus file fotonya dari disk.
