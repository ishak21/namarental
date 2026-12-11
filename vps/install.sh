#!/usr/bin/env bash
# Pasang / update di Ubuntu:  sudo bash install.sh domainklien.com emailadmin@contoh.com
set -euo pipefail
DOMAIN="${1:?Pakai: sudo bash install.sh domain.com email@admin.com}"
EMAIL="${2:?Email admin belum diisi}"
SRC="$(cd "$(dirname "$0")" && pwd)"
[ "$(id -u)" = 0 ] || { echo "Jalankan dengan sudo"; exit 1; }

apt-get update
apt-get install -y nginx python3 python3-flask python3-pil gunicorn certbot python3-certbot-nginx sqlite3
id katalog >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin katalog
install -d /opt/katalog /opt/katalog/public
install -m 644 "$SRC/app.py" /opt/katalog/app.py
install -m 644 "$SRC"/public/* /opt/katalog/public/
install -d -o katalog -g katalog -m 755 /var/lib/katalog /var/lib/katalog/uploads

cat > /etc/systemd/system/katalog.service <<UNIT
[Unit]
Description=Website katalog
After=network.target
[Service]
User=katalog
WorkingDirectory=/opt/katalog
Environment=DATA_DIR=/var/lib/katalog
ExecStart=/usr/bin/gunicorn --workers 3 --threads 4 --bind 127.0.0.1:8000 app:app
Restart=always
UMask=0022
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/katalog
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT

# konfigurasi Nginx tidak ditimpa saat update (certbot sudah mengubahnya)
if ! grep -qs proxy_pass /etc/nginx/sites-available/katalog; then
cat > /etc/nginx/sites-available/katalog <<NGINX
limit_req_zone \$binary_remote_addr zone=katalog_login:10m rate=10r/m;
limit_req_zone \$binary_remote_addr zone=katalog_track:10m rate=5r/s;
server {
    listen 80;
    server_name $DOMAIN;
    root /opt/katalog/public;
    index index.html;
    client_max_body_size 12m;
    gzip on;
    gzip_types text/css application/javascript application/json;
    limit_req_status 429;
    location / { try_files \$uri \$uri/ =404; }
    location /uploads/ { alias /var/lib/katalog/uploads/; expires 30d; add_header X-Content-Type-Options nosniff; }
    location /api/ { proxy_pass http://127.0.0.1:8000; proxy_set_header Host \$host; }
    location = /api/admin/login { limit_req zone=katalog_login burst=5 nodelay; proxy_pass http://127.0.0.1:8000; proxy_set_header Host \$host; }
    location = /api/track { limit_req zone=katalog_track burst=20 nodelay; proxy_pass http://127.0.0.1:8000; proxy_set_header Host \$host; }
}
NGINX
fi
ln -sf /etc/nginx/sites-available/katalog /etc/nginx/sites-enabled/katalog

# backup harian: 7 salinan database + salinan foto
cat > /etc/cron.daily/katalog-backup <<'CRON'
#!/bin/sh
D=/var/backups/katalog
mkdir -p $D/uploads && chmod 700 $D
sqlite3 /var/lib/katalog/katalog.db ".backup $D/db-$(date +%u).db"
cp -au /var/lib/katalog/uploads/. $D/uploads/
CRON
chmod 755 /etc/cron.daily/katalog-backup

systemctl daemon-reload
systemctl enable katalog
systemctl restart katalog
nginx -t
systemctl reload nginx || systemctl restart nginx
command -v ufw >/dev/null && ufw allow 'Nginx Full' || true

if [ "$(sudo -u katalog sqlite3 /var/lib/katalog/katalog.db "select count(*) from admins" 2>/dev/null || echo 0)" = 0 ]; then
  sleep 2
  echo "== Buat password admin untuk $EMAIL"
  sudo -u katalog DATA_DIR=/var/lib/katalog python3 /opt/katalog/app.py admin "$EMAIL"
fi

certbot --nginx -d "$DOMAIN" -m "$EMAIL" --agree-tos --no-eff-email --redirect --keep-until-expiring \
  || echo "!! HTTPS gagal. Pastikan A record domain mengarah ke VPS ini, lalu jalankan ulang."
echo "Selesai. Web: https://$DOMAIN  Admin: https://$DOMAIN/admin.html"
