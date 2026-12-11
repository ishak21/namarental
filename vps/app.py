"""Backend katalog: Flask + SQLite. Data dan foto tersimpan di VPS."""
import csv, io, json, os, re, secrets, sqlite3, sys, time, uuid, getpass, datetime
from functools import wraps
from flask import Flask, request, session, jsonify, g, send_from_directory, abort
from werkzeug.security import generate_password_hash, check_password_hash
from PIL import Image, ImageOps

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('DATA_DIR', os.path.join(BASE, 'data'))
UP = os.path.join(DATA, 'uploads')
os.makedirs(UP, exist_ok=True)
DBFILE = os.path.join(DATA, 'katalog.db')

# kolom yang boleh diisi admin, per tabel
COLS = {
 'products': 'name type kind price category_id brand_id branch_ids photos description specs contents available is_new active',
 'categories': 'name', 'brands': 'name logo', 'branches': 'name wa',
 'banners': 'title kind media link sort active',
 'articles': 'title category date author summary content image active',
 'settings': 'name logo color wa address hours instagram disc_pct disc_days'}
COLS = {k: v.split() for k, v in COLS.items()}
INTS = {'disc_pct', 'disc_days', 'price', 'sort', 'available', 'is_new', 'active', 'views'}
BOOLS = {'available', 'is_new', 'active'}
LISTS = {'branch_ids', 'photos'}
REQUIRED = {'products': 'name', 'categories': 'name', 'brands': 'name', 'branches': 'name',
            'banners': 'title', 'articles': 'title', 'settings': 'name'}

def connect():
    c = sqlite3.connect(DBFILE, timeout=15)
    c.row_factory = sqlite3.Row
    return c

def init():
    c = connect()
    os.chmod(DBFILE, 0o600)  # berisi hash password
    c.execute('PRAGMA journal_mode=WAL')
    for t, cols in COLS.items():
        d = ','.join(f'"{k}" {"INTEGER DEFAULT 0" if k in INTS else "TEXT"}' for k in cols)
        extra = ',created_at INTEGER' if t == 'products' else ',views INTEGER DEFAULT 0' if t == 'articles' else ''
        c.execute(f'CREATE TABLE IF NOT EXISTS {t}(id TEXT PRIMARY KEY,{d}{extra})')
    for t, cols in COLS.items():  # database versi lama: tambahkan kolom baru
        have = {r[1] for r in c.execute(f'PRAGMA table_info({t})')}
        for k in cols:
            if k not in have: c.execute(f'ALTER TABLE {t} ADD COLUMN "{k}" {"INTEGER DEFAULT 0" if k in INTS else "TEXT"}')
    c.executescript('''
      CREATE TABLE IF NOT EXISTS admins(email TEXT PRIMARY KEY, hash TEXT);
      CREATE TABLE IF NOT EXISTS events(type TEXT, ref TEXT, at INTEGER);
      CREATE INDEX IF NOT EXISTS ev_at ON events(at);
      CREATE INDEX IF NOT EXISTS pr_list ON products(type, active, name);''')
    c.execute("INSERT OR IGNORE INTO settings(id,name,logo,color,wa,address,hours,instagram) VALUES('main','NamaRental','','#e8890c','6281234567890','Alamat toko','09.00 - 21.00','')")
    c.commit(); c.close()
init()

def secret():
    f = os.path.join(DATA, 'secret')
    try:
        fd = os.open(f, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        os.write(fd, secrets.token_hex(32).encode()); os.close(fd)
    except FileExistsError:
        pass
    return open(f).read()

app = Flask(__name__, static_folder=None)
app.config.update(SECRET_KEY=secret(), MAX_CONTENT_LENGTH=12 * 1024 * 1024,
    SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Strict',
    SESSION_COOKIE_SECURE=os.environ.get('INSECURE') != '1',
    PERMANENT_SESSION_LIFETIME=datetime.timedelta(hours=12))

def db():
    if 'db' not in g: g.db = connect()
    return g.db

@app.teardown_appcontext
def close(_):
    if 'db' in g: g.db.close()

def out(r):
    d = dict(r)
    for k in d:
        if k in LISTS: d[k] = json.loads(d[k] or '[]')
        elif k in BOOLS: d[k] = bool(d[k])
    return d

def rows(sql, args=()):
    return [out(r) for r in db().execute(sql, args)]

def fail(msg, code=400):
    return jsonify(error=msg), code

def num(v, default=0):
    try: return int(v)
    except (TypeError, ValueError): return default

# ---------- publik ----------
@app.get('/api/boot')
def boot():
    return jsonify(s=rows('SELECT * FROM settings')[0],
        categories=rows('SELECT * FROM categories ORDER BY name'), brands=rows('SELECT * FROM brands ORDER BY name'),
        branches=rows('SELECT * FROM branches ORDER BY name'),
        banners=rows('SELECT * FROM banners WHERE active=1 ORDER BY sort'),
        articles=rows('SELECT * FROM articles WHERE active=1 ORDER BY date DESC LIMIT 50'))

def search(public):
    a = request.args
    where, args = ['1=1'], []
    if public: where.append('active=1')
    if a.get('ids'):
        ids = a['ids'].split(',')[:100]
        where.append(f'id IN ({",".join("?" * len(ids))})'); args += ids
    for key, col in (('type', 'type'), ('kind', 'kind'), ('cat', 'category_id')):
        if a.get(key): where.append(f'{col}=?'); args.append(a[key])
    if a.get('branch'):
        where.append("(branch_ids='[]' OR instr(branch_ids,?)>0)"); args.append(json.dumps(a['branch']))
    if a.get('q'):
        like = '%' + a['q'][:60] + '%'
        where.append('(name LIKE ? OR description LIKE ? OR brand_id IN (SELECT id FROM brands WHERE name LIKE ?))'); args += [like] * 3
    order = {'az': 'name COLLATE NOCASE', 'low': 'price', 'high': 'price DESC', 'new': 'created_at DESC'}.get(a.get('sort'), 'name COLLATE NOCASE')
    w = ' AND '.join(where)
    limit = min(max(num(a.get('limit'), 8), 1), 100)
    total = db().execute(f'SELECT COUNT(*) FROM products WHERE {w}', args).fetchone()[0]
    items = rows(f'SELECT * FROM products WHERE {w} ORDER BY {order}, id LIMIT ? OFFSET ?', args + [limit, max(num(a.get('offset')), 0)])
    return jsonify(items=items, total=total)

@app.get('/api/products')
def products():
    return search(True)

@app.get('/api/products/<pid>')
def product(pid):
    r = rows('SELECT * FROM products WHERE id=? AND active=1', (pid,))
    if not r: return fail('Produk tidak ditemukan', 404)
    rel = rows('SELECT * FROM products WHERE active=1 AND id<>? AND type=? AND category_id IS ? LIMIT 2', (pid, r[0]['type'], r[0]['category_id']))
    return jsonify(item=r[0], related=rel)

@app.post('/api/track')
def track():
    d = request.get_json(silent=True) or {}
    t, ref = d.get('type'), str(d.get('ref') or '')[:40]
    if t in ('visit', 'view_product', 'view_article', 'wa_click'):
        db().execute('INSERT INTO events VALUES(?,?,?)', (t, ref, int(time.time())))
        if t == 'view_article': db().execute('UPDATE articles SET views=views+1 WHERE id=?', (ref,))
        db().commit()
    return jsonify(ok=True)

# ---------- admin ----------
def admin(f):
    @wraps(f)
    def wrapper(*a, **k):
        r = db().execute('SELECT hash FROM admins WHERE email=?', (session.get('email'),)).fetchone()
        if not r or r['hash'][-16:] != session.get('v'): return fail('Silakan login lagi', 401)
        # header khusus mencegah form dari situs lain (CSRF)
        if request.method != 'GET' and request.headers.get('X-Requested-With') != 'fetch': return fail('Permintaan ditolak', 403)
        return f(*a, **k)
    return wrapper

@app.post('/api/admin/login')
def login():
    d = request.get_json(silent=True) or {}
    email = str(d.get('email', '')).strip().lower()
    r = db().execute('SELECT hash FROM admins WHERE email=?', (email,)).fetchone()
    if not r or not check_password_hash(r['hash'], str(d.get('password', ''))):
        time.sleep(1); return fail('Email atau password salah', 401)
    session.clear(); session.permanent = True
    session.update(email=email, v=r['hash'][-16:])
    return jsonify(ok=True)

@app.post('/api/admin/logout')
def logout():
    session.clear(); return jsonify(ok=True)

@app.get('/api/admin/me')
@admin
def me():
    return jsonify(email=session['email'])

@app.post('/api/admin/password')
@admin
def password():
    d = request.get_json(silent=True) or {}
    r = db().execute('SELECT hash FROM admins WHERE email=?', (session['email'],)).fetchone()
    if not check_password_hash(r['hash'], str(d.get('old', ''))): return fail('Password lama salah')
    if len(str(d.get('new', ''))) < 8: return fail('Password baru minimal 8 karakter')
    h = generate_password_hash(d['new'])
    db().execute('UPDATE admins SET hash=? WHERE email=?', (h, session['email'])); db().commit()
    session['v'] = h[-16:]
    return jsonify(ok=True)

@app.get('/api/admin/<t>')
@admin
def admin_list(t):
    if t not in COLS: abort(404)
    if t == 'products': return search(False)
    return jsonify(items=rows(f'SELECT * FROM {t}'))

def upsert(c, t, row):
    keys = list(row)
    up = ','.join(f'"{k}"=excluded."{k}"' for k in keys if k not in ('id', 'created_at'))
    c.execute(f'INSERT INTO {t}({",".join(chr(34) + k + chr(34) for k in keys)}) VALUES({",".join("?" * len(keys))}) ON CONFLICT(id) DO UPDATE SET {up}', [row[k] for k in keys])

@app.post('/api/admin/<t>')
@admin
def admin_save(t):
    if t not in COLS: abort(404)
    d = request.get_json(silent=True) or {}
    rid = str(d.get('id') or '')
    if t == 'settings': rid = 'main'
    if not re.fullmatch(r'[\w-]{0,40}', rid): return fail('ID tidak valid')
    row = {'id': rid or uuid.uuid4().hex}
    for k in COLS[t]:
        v = d.get(k)
        if k in LISTS: v = json.dumps([str(x) for x in v] if isinstance(v, list) else [])
        elif k in BOOLS: v = int(bool(v))
        elif k in INTS: v = min(max(num(v), 0), 10**12)
        else: v = str(v or '')[:20000]
        if k == 'disc_pct': v = min(v, 90)
        row[k] = v
    if not row[REQUIRED[t]].strip(): return fail('Nama/judul wajib diisi')
    if t == 'products':
        if row['type'] not in ('rental', 'jual'): return fail('Jenis tidak valid')
        row['created_at'] = int(time.time())
    upsert(db(), t, row); db().commit()
    return jsonify(ok=True)

@app.delete('/api/admin/<t>/<rid>')
@admin
def admin_delete(t, rid):
    if t not in COLS or t == 'settings': abort(404)
    c = db()
    col = {'categories': 'category_id', 'brands': 'brand_id'}.get(t)
    if col: c.execute(f"UPDATE products SET {col}='' WHERE {col}=?", (rid,))
    if t == 'branches':
        for p in rows('SELECT id,branch_ids FROM products WHERE instr(branch_ids,?)>0', (json.dumps(rid),)):
            rest = [x for x in p['branch_ids'] if x != rid]
            # produk yang hanya ada di cabang ini disembunyikan
            c.execute('UPDATE products SET branch_ids=?, active=CASE WHEN ? THEN active ELSE 0 END WHERE id=?', (json.dumps(rest), len(rest), p['id']))
    c.execute(f'DELETE FROM {t} WHERE id=?', (rid,)); c.commit()
    return jsonify(ok=True)

@app.post('/api/admin/upload')
@admin
def upload():
    f = request.files.get('file')
    if not f: return fail('Tidak ada file')
    head = f.stream.read(12); f.stream.seek(0)
    name = uuid.uuid4().hex
    if head[4:8] == b'ftyp' or head[:4] == b'\x1a\x45\xdf\xa3':
        name += '.mp4' if head[4:8] == b'ftyp' else '.webm'
        f.save(os.path.join(UP, name))
    else:
        try:
            im = ImageOps.exif_transpose(Image.open(f.stream)).convert('RGBA')
        except Exception:
            return fail('File bukan gambar atau video yang didukung (JPG, PNG, WEBP, MP4, WEBM)')
        name += '.webp'
        for prefix, size in (('', 1400), ('t_', 400)):
            x = im.copy(); x.thumbnail((size, size)); x.save(os.path.join(UP, prefix + name), 'WEBP', quality=80)
    return jsonify(url='/uploads/' + name)

@app.post('/api/admin/import')
@admin
def import_csv():
    f = request.files.get('file')
    if not f: return fail('Tidak ada file')
    try: text = f.read().decode('utf-8-sig')
    except UnicodeDecodeError: return fail('Simpan file sebagai "CSV UTF-8"')
    first = text.split('\n', 1)[0]
    reader = csv.DictReader(io.StringIO(text), delimiter=';' if first.count(';') > first.count(',') else ',')
    reader.fieldnames = [h.strip().lower() for h in (reader.fieldnames or [])]
    if not {'nama', 'jenis', 'harga'} <= set(reader.fieldnames): return fail('Kolom wajib: nama, jenis, harga')
    c = db()
    c.execute('BEGIN IMMEDIATE')
    maps = {t: {r['name'].lower(): r['id'] for r in c.execute(f'SELECT id,name FROM {t}')} for t in ('categories', 'brands')}
    def ref(t, name):
        name = (name or '').strip()
        if not name: return ''
        if name.lower() not in maps[t]:
            i = uuid.uuid4().hex
            c.execute(f'INSERT INTO {t}(id,name) VALUES(?,?)', (i, name)); maps[t][name.lower()] = i
        return maps[t][name.lower()]
    n = 0
    for line, r in enumerate(reader, 2):
        nama, jenis = (r.get('nama') or '').strip(), (r.get('jenis') or '').strip().lower()
        harga = re.sub(r'(,\d{1,2}|\D)', '', (r.get('harga') or '').strip())
        if not nama or jenis not in ('rental', 'jual') or not harga:
            c.rollback(); return fail(f'Baris {line}: cek nama, jenis (rental/jual), dan harga. Tidak ada yang diimpor.')
        upsert(c, 'products', dict(id=uuid.uuid4().hex, name=nama, type=jenis, price=int(harga),
            kind='paket' if (r.get('satuan_paket') or '').strip().lower() == 'paket' else 'satuan',
            category_id=ref('categories', r.get('kategori')), brand_id=ref('brands', r.get('merek')),
            description=r.get('deskripsi') or '', specs='', contents='', branch_ids='[]', photos='[]',
            available=1, is_new=0, active=1, created_at=int(time.time())))
        n += 1
    c.commit()
    return jsonify(count=n)

@app.get('/api/admin/stats')
@admin
def stats():
    days = 30 if request.args.get('range') == '30' else 7
    off = max(min(num(request.args.get('tz')), 14 * 60), -12 * 60) * 60  # selisih dari UTC (detik)
    today = (int(time.time()) + off) // 86400
    since = (today - days + 1) * 86400 - off
    c = db()
    c.execute('DELETE FROM events WHERE at<?', (int(time.time()) - 90 * 86400,)); c.commit()
    count = dict(c.execute('SELECT type,COUNT(*) FROM events WHERE at>=? GROUP BY type', (since,)).fetchall())
    daily = dict(c.execute("SELECT (at+?)/86400, COUNT(*) FROM events WHERE type='visit' AND at>=? GROUP BY 1", (off, since)).fetchall())
    top = c.execute("SELECT p.name, COUNT(*) n FROM events e JOIN products p ON p.id=e.ref WHERE e.type='view_product' AND e.at>=? GROUP BY p.id ORDER BY n DESC LIMIT 5", (since,)).fetchall()
    return jsonify(total=c.execute('SELECT COUNT(*) FROM products').fetchone()[0], count=count,
        daily=[daily.get(d, 0) for d in range(today - days + 1, today + 1)], top=[[r[0], r[1]] for r in top])

# hanya untuk uji lokal; di VPS file statis dilayani Nginx
@app.get('/uploads/<path:p>')
def uploads(p): return send_from_directory(UP, p)
@app.get('/')
@app.get('/<path:p>')
def static_files(p='index.html'): return send_from_directory(os.path.join(BASE, 'public'), p)

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'admin':
        pw = os.environ.get('ADMIN_PASSWORD') or getpass.getpass('Password admin (min. 8): ')
        if len(pw) < 8: sys.exit('Password terlalu pendek')
        c = connect()
        c.execute('INSERT INTO admins VALUES(?,?) ON CONFLICT(email) DO UPDATE SET hash=excluded.hash', (sys.argv[2].lower(), generate_password_hash(pw)))
        c.commit(); print('Admin tersimpan:', sys.argv[2])
    else:
        print('Pakai: python3 app.py admin email@contoh.com')
