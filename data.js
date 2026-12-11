/*
 * Katalog contoh Namarental untuk demo GitHub Pages.
 * Ganti harga, stok, nomor WhatsApp, cabang, produk, dan foto sebelum dipakai bisnis.
 * API di bawah sepenuhnya lokal; tidak ada permintaan ke backend atau penyimpanan server.
 */
const DEMO_DATA = {
  s: {
    name: 'Namarental', color: '#df6246', wa: '', address: 'Contoh alamat operasional — silakan ubah',
    hours: 'Senin–Sabtu, 09.00–18.00', logo: '', instagram: '', disc_pct: 10, disc_days: 3
  },
  branches: [
    { id: 'utama', name: 'Cabang Utama · Contoh', wa: '' },
    { id: 'kota', name: 'Cabang Kota · Contoh', wa: '' }
  ],
  categories: [
    { id: 'kamera', name: 'Kamera' }, { id: 'audio', name: 'Audio' },
    { id: 'lighting', name: 'Lighting' }, { id: 'paket', name: 'Paket' },
    { id: 'aksesori', name: 'Aksesori' }
  ],
  brands: [
    { id: 'sony', name: 'Sony' }, { id: 'movo', name: 'Movo' },
    { id: 'vevor', name: 'VEVOR' }, { id: 'chauvet', name: 'Chauvet' },
    { id: 'nanlite', name: 'Nanlite' }
  ],
  banners: [],
  articles: [
    { id: 'jurnal-01', title: 'Checklist sederhana sebelum produksi dimulai', category: 'Panduan', date: '2026-05-22', summary: 'Pastikan kebutuhan kamera, audio, daya, dan waktu pengambilan sebelum hari acara.', content: 'Mulai dari daftar shot atau rundown. Cocokkan jumlah kamera dan sudut pengambilan, hitung kebutuhan mikrofon, lalu pastikan lokasi punya akses daya yang cukup. Jika produksi berlangsung di luar ruangan, siapkan rencana cadangan untuk cuaca dan perlindungan gear.\n\nDaftar ini hanya contoh editorial demo. Konsultasikan kebutuhan produksi aktual dengan penyedia.', author: 'Tim Namarental · Demo', views: 38, image: 'assets/hero-studio.jpg', active: true },
    { id: 'jurnal-02', title: 'Pilih audio sesuai ukuran ruang', category: 'Audio', date: '2026-04-10', summary: 'Ukuran venue dan jumlah audiens membantu menentukan konfigurasi suara.', content: 'Untuk menyiapkan sistem audio, catat ukuran ruangan, perkiraan jumlah audiens, kebutuhan mikrofon, dan sumber pemutar. Pastikan spesifikasi serta ketersediaan perangkat dikonfirmasi langsung kepada pemilik rental sebelum pemesanan.', author: 'Tim Namarental · Demo', views: 24, image: 'assets/pa-system.jpg', active: true }
  ],
  products: [
    { id: 'fx6-kit', name: 'Paket Kamera Cinema FX6', type: 'rental', kind: 'paket', price: 1250000, available: true, is_new: true, category_id: 'kamera', brand_id: 'sony', photos: ['assets/hero-studio.jpg'], model: 'Sony FX6', branch_ids: ['utama', 'kota'], date: '2026-11-28', description: 'Paket demo kamera cinema untuk produksi, wawancara, dan dokumentasi acara.', specs: 'Sensor full-frame · 4K · Include lensa standar (contoh paket)', contents: '1 body kamera · 1 lensa · baterai dan charger · tas perlindungan', views: 42 },
    { id: 'pa-portable', name: 'Set Audio Portable 2 Speaker', type: 'rental', kind: 'paket', price: 680000, available: true, is_new: true, category_id: 'audio', brand_id: 'vevor', photos: ['assets/pa-system.jpg'], model: 'PA Portable', branch_ids: ['utama'], date: '2026-11-22', description: 'Sistem PA portable untuk presentasi, gathering, dan acara skala kecil-menengah.', specs: 'Set speaker aktif dengan mixer ringkas (contoh spesifikasi)', contents: '2 speaker · mixer · kabel daya · 1 mikrofon kabel (contoh)', views: 31 },
    { id: 'mic-uhf', name: 'Mikrofon Wireless UHF', type: 'rental', kind: 'satuan', price: 175000, available: true, is_new: false, category_id: 'audio', brand_id: 'movo', photos: ['assets/wireless-mics.jpg'], model: 'Wireless UHF', branch_ids: ['utama', 'kota'], date: '2026-10-14', description: 'Mikrofon wireless untuk host, pembicara, dan sesi tanya jawab.', specs: 'Koneksi UHF · receiver multi-kanal (contoh spesifikasi)', contents: '2 unit mikrofon · receiver · kabel audio (contoh)', views: 27 },
    { id: 'stage-light-kit', name: 'Paket Lighting Panggung', type: 'rental', kind: 'paket', price: 520000, available: true, is_new: false, category_id: 'lighting', brand_id: 'chauvet', photos: ['assets/stage-lights.jpg'], model: 'Stage Light Kit', branch_ids: ['kota'], date: '2026-09-02', description: 'Pilihan demo lampu panggung untuk memberi warna pada acara dan pertunjukan.', specs: 'Set tata cahaya dan kontrol (contoh spesifikasi)', contents: 'Lampu · stand · kabel · controller dasar (contoh)', views: 19 },
    { id: 'fx6-body-sale', name: 'Sony FX6 Cinema Camera Body', type: 'jual', kind: 'satuan', price: 132000000, available: true, is_new: true, category_id: 'kamera', brand_id: 'sony', photos: ['assets/sony-fx6.jpg'], model: 'Sony FX6', branch_ids: ['utama'], date: '2026-11-30', description: 'Listing jual demo. Kondisi, garansi, dan isi paket perlu dikonfirmasi kepada pemilik.', specs: 'Spesifikasi dan kondisi aktual belum diverifikasi.', contents: 'Body kamera saja pada foto contoh.', views: 12 },
    { id: 'movo-kit-sale', name: 'Movo Wireless Mic Kit', type: 'jual', kind: 'satuan', price: 2450000, available: false, is_new: false, category_id: 'audio', brand_id: 'movo', photos: ['assets/movo-wireless.jpg'], model: 'WMX wireless kit', branch_ids: ['kota'], date: '2026-08-18', description: 'Contoh listing produk audio. Informasi harga dan stok bukan data penjual.', specs: 'Informasi teknis perlu dikonfirmasi sebelum membeli.', contents: 'Perangkat pada foto contoh.', views: 8 }
  ]
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const safeUrl = u => /^(https?:\/\/|\/uploads\/|assets\/|\.\/assets\/|data:image\/)/i.test(u || '') ? u : '';
const thumb = u => (u || '').replace(/^\/uploads\/(?=[^/]+\.webp$)/, '/uploads/t_');
const ph = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#eef0f3"/><text x="200" y="208" font-family="sans-serif" font-size="26" fill="#8a8f98" text-anchor="middle">${esc(t)}</text></svg>`);
const applyTheme = s => {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty('--accent', s.color || '#df6246');
  try { document.documentElement.dataset.theme = localStorage.getItem('namarental_theme') || 'light'; } catch (e) {}
};

function demoProductList(params) {
  let list = DEMO_DATA.products.slice();
  const query = (params.get('q') || '').trim().toLowerCase();
  const type = params.get('type');
  const kind = params.get('kind');
  const category = params.get('cat');
  const branch = params.get('branch');
  const ids = params.get('ids');
  if (type && type !== 'semua') list = list.filter(p => p.type === type);
  if (kind) list = list.filter(p => p.kind === kind);
  if (category) list = list.filter(p => p.category_id === category);
  if (branch) list = list.filter(p => (p.branch_ids || []).includes(branch));
  if (ids) { const wanted = new Set(ids.split(',').map(decodeURIComponent)); list = list.filter(p => wanted.has(p.id)); }
  if (query) list = list.filter(p => {
    const brand = DEMO_DATA.brands.find(b => b.id === p.brand_id)?.name || '';
    const cat = DEMO_DATA.categories.find(c => c.id === p.category_id)?.name || '';
    return [p.name, p.model, brand, cat, p.description].join(' ').toLowerCase().includes(query);
  });
  const sort = params.get('sort') || 'az';
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (sort === 'new') list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  else list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const total = list.length;
  const offset = Math.max(0, Number(params.get('offset')) || 0);
  const limit = Math.max(0, Math.min(100, Number(params.get('limit')) || 8));
  return { items: list.slice(offset, offset + limit), total };
}

async function api(path) {
  const url = new URL(String(path || ''), 'https://demo.invalid/api/');
  const endpoint = url.pathname.replace(/^\/api\//, '').replace(/^\/+/, '');
  if (endpoint === 'boot') return { ...DEMO_DATA, products: undefined };
  if (endpoint === 'track') return { ok: true };
  if (endpoint === 'products') return demoProductList(url.searchParams);
  if (endpoint.startsWith('products/')) {
    const id = decodeURIComponent(endpoint.slice('products/'.length));
    const item = DEMO_DATA.products.find(p => p.id === id);
    if (!item) { const error = new Error('Produk tidak ditemukan.'); error.status = 404; throw error; }
    const related = DEMO_DATA.products.filter(p => p.id !== item.id && p.category_id === item.category_id && p.available).slice(0, 4);
    return { item, related };
  }
  const error = new Error('Fitur ini tersedia pada versi backend VPS, tidak pada demo Pages.'); error.status = 501; throw error;
}

function calculateTotals(cart, products, duration, settings) {
  const byId = new Map(products.map(p => [p.id, p]));
  let rent = 0, buy = 0;
  (cart || []).forEach(c => {
    const p = byId.get(c.id);
    if (!p) return;
    if (p.type === 'rental') rent += p.price * c.qty * duration;
    else buy += p.price * c.qty;
  });
  const pct = Number(settings?.disc_pct) || 0;
  const minDays = Math.max(1, Number(settings?.disc_days) || 1);
  const discount = pct > 0 && duration >= minDays && rent > 0 ? Math.round(rent * pct / 100) : 0;
  return { duration, rent, buy, discount, total: rent - discount + buy };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { DEMO_DATA, demoProductList, api, calculateTotals, safeUrl };
