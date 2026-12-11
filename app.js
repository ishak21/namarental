const $ = selector => document.querySelector(selector);
let D, tab = 'rental', kind = 'semua', cat = '', sort = 'az', limit = 8, cart = [], known = {}, total = 0, seq = 0, toastTimer;
const remember = list => { list.forEach(p => { known[p.id] = p; }); return list; };
const track = () => api('track');
try { cart = JSON.parse(localStorage.getItem('namarental_cart')) || []; } catch (e) { cart = []; }
const saveCart = () => {
  try { localStorage.setItem('namarental_cart', JSON.stringify(cart)); } catch (e) {}
  const count = $('#count');
  if (count) count.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
};
const ymd = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const days = () => Math.max(1, Math.round((new Date($('#end').value) - new Date($('#start').value)) / 864e5) + 1) || 1;
const nameOf = (table, id) => D[table].find(item => item.id === id)?.name || '';
const photo = product => thumb(safeUrl(product.photos?.[0])) || ph(product.name);
const waNum = () => {
  const branch = D.branches.find(item => item.id === $('#branch').value);
  return String(branch?.wa || D.s.wa || '').replace(/\D/g, '').replace(/^0/, '62');
};
const waLink = text => waNum() ? `https://wa.me/${waNum()}?text=${encodeURIComponent(text)}` : '#';
const showToast = message => {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
};
const formatPrice = (product) => `${rp(product.price)} <span class="unit">${product.type === 'rental' ? '/ hari' : '/ unit'}</span>`;

function card(product) {
  const brand = nameOf('brands', product.brand_id);
  const category = nameOf('categories', product.category_id);
  return `<article class="product-card">
    <div class="product-photo" data-detail="${esc(product.id)}">
      <img loading="lazy" src="${esc(photo(product))}" alt="${esc(product.name)}">
      ${product.is_new ? '<span class="badge">BARU</span>' : ''}
      <span class="stock-pill ${product.available ? '' : 'unavailable'}">${product.available ? 'Tersedia' : 'Habis'}</span>
    </div>
    <div class="product-info">
      <div class="product-kicker">${esc([brand, category].filter(Boolean).join(' · '))}</div>
      <h3 data-detail="${esc(product.id)}">${esc(product.name)}</h3>
      <div class="price-line"><span class="price">${rp(product.price)}</span><span class="unit">${product.type === 'rental' ? '/ hari' : '/ unit'}</span></div>
      <button class="primary" data-add="${esc(product.id)}" ${product.available ? '' : 'disabled'}>${product.available ? (product.type === 'rental' ? 'Tambah ke keranjang' : 'Pilih produk') : 'Stok habis'}<span>+</span></button>
    </div>
  </article>`;
}

async function loadList() {
  const listElement = $('#list');
  if (!listElement) return;
  const requestId = ++seq;
  const params = new URLSearchParams({
    type: tab, q: $('#q').value.trim(), kind: kind === 'semua' ? '' : kind,
    cat, branch: $('#branch').value, sort, limit: String(Math.min(limit, 100)),
    offset: String(Math.max(0, limit - 100))
  });
  try {
    const result = await api(`products?${params}`);
    if (requestId !== seq) return;
    remember(result.items);
    total = result.total;
    const more = total > limit ? '<div class="more-wrap"><button class="more-button" id="more">Tampilkan lebih banyak ↓</button></div>' : '';
    const meta = `<div class="result-meta">${total} pilihan · data demo</div>`;
    if (limit > 100 && listElement.querySelector('.grid')) {
      listElement.querySelector('.grid').insertAdjacentHTML('beforeend', result.items.slice(-8).map(card).join(''));
      listElement.querySelector('#more')?.parentElement.remove();
      listElement.insertAdjacentHTML('beforeend', more);
    } else {
      listElement.innerHTML = result.items.length ? `${meta}<div class="grid">${result.items.map(card).join('')}</div>${more}` : '<div class="empty">Belum ada produk yang cocok dengan pilihan ini.</div>';
    }
  } catch (error) {
    if (requestId === seq) listElement.innerHTML = `<div class="empty">${esc(error.message)}</div>`;
  }
}

function banners() {
  const items = D.banners.filter(item => item.active).sort((a, b) => a.sort - b.sort);
  if (!items.length) return '';
  return `<div class="banner" id="banner">${items.map(item => {
    const media = safeUrl(item.media);
    const inner = media ? (item.kind === 'video' ? `<video src="${esc(media)}" autoplay muted loop playsinline controls></video>` : `<img src="${esc(media)}" alt="${esc(item.title)}">`) : esc(item.title);
    return safeUrl(item.link) ? `<a class="slide" href="${esc(item.link)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="slide">${inner}</div>`;
  }).join('')}</div>`;
}

function renderArticles() {
  const query = $('#q').value.toLowerCase();
  const articles = D.articles.filter(item => item.active && `${item.title} ${item.category} ${item.summary}`.toLowerCase().includes(query)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  $('#main').innerHTML = `<div class="article-heading"><div class="eyebrow"><span>JURNAL</span> CATATAN PRODUKSI</div><h2>Ide dan panduan<span>.</span></h2><p>Artikel contoh untuk melengkapi demo katalog.</p></div>` + (articles.length ? `<div class="grid article-grid">${articles.map(article => `<article class="product-card article-card"><div class="product-photo" data-article="${esc(article.id)}"><img loading="lazy" src="${esc(safeUrl(article.image) || ph('Artikel'))}" alt="${esc(article.title)}"></div><div class="product-info"><div class="product-kicker">${esc(article.category)} · ${esc(article.date)}</div><h3 data-article="${esc(article.id)}">${esc(article.title)}</h3><p class="article-summary">${esc(article.summary)}</p><button class="article-open" data-article="${esc(article.id)}">Baca artikel <span>↗</span></button></div></article>`).join('')}</div>` : '<div class="empty">Belum ada artikel yang cocok.</div>');
}

function render() {
  document.querySelectorAll('[data-tab]').forEach(button => button.classList.toggle('on', button.dataset.tab === tab));
  $('#filters').style.display = tab === 'artikel' ? 'none' : '';
  ['#start', '#end', '#days'].forEach(selector => { $(selector).style.display = tab === 'rental' ? '' : 'none'; });
  $('#days').textContent = `${days()} hari`;
  if (tab === 'artikel') { renderArticles(); return; }
  const chipButtons = (items, current, attr) => items.map(([value, label]) => `<button class="${value === current ? 'on' : ''}" data-${attr}="${esc(value)}">${esc(label)}</button>`).join('');
  $('#main').innerHTML = `${banners()}<div class="catalog-toolbar"><div class="chips">${chipButtons([['semua', 'Semua'], ['satuan', 'Satuan'], ['paket', 'Paket']], kind, 'kind')}</div>
    <select id="sort" class="sort-select" aria-label="Urutkan produk">${[['az', 'Nama A–Z'], ['low', 'Harga terendah'], ['high', 'Harga tertinggi'], ['new', 'Terbaru']].map(([value, label]) => `<option value="${value}" ${value === sort ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
    <div class="chips category-chips">${chipButtons([['', 'Semua kategori'], ...D.categories.map(item => [item.id, item.name])], cat, 'cat')}</div>
    <div id="list"><p class="empty">Memuat produk…</p></div>${D.brands.length ? `<div class="marquee"><div>${D.brands.map(item => `<span>${esc(item.name)}</span>`).join('')}${D.brands.map(item => `<span>${esc(item.name)}</span>`).join('')}</div></div>` : ''}`;
  loadList();
}

function openDlg(html) {
  const dialog = $('#dlg');
  dialog.innerHTML = `<div class="dialog-top"><span class="detail-meta">NAMARENTAL · DEMO</span><button data-close aria-label="Tutup">×</button></div>${html}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

async function detail(id) {
  try {
    const result = await api(`products/${encodeURIComponent(id)}`);
    const product = result.item;
    remember(result.related);
    remember([product]);
    track();
    openDlg(`<div class="gallery">${(product.photos.length ? product.photos : [ph(product.name)]).map(url => `<img src="${esc(safeUrl(url))}" alt="${esc(product.name)}">`).join('')}</div>
      <div class="stack"><div class="product-kicker">${esc([nameOf('brands', product.brand_id), nameOf('categories', product.category_id)].filter(Boolean).join(' · '))}</div><h2>${esc(product.name)}</h2><div class="price">${rp(product.price)} <span class="unit">${product.type === 'rental' ? '/ hari' : '/ unit'}</span></div><div class="detail-meta">${product.available ? 'Tersedia pada data contoh' : 'Stok contoh sedang habis'} · ${product.type === 'rental' ? 'Rental' : 'Jual beli'}</div>
      <p class="pre">${esc(product.description)}</p>${product.specs ? `<b>Spesifikasi</b><p class="pre">${esc(product.specs)}</p>` : ''}${product.contents ? `<b>Isi paket</b><p class="pre">${esc(product.contents)}</p>` : ''}
      <button class="primary" data-add="${esc(product.id)}" ${product.available ? '' : 'disabled'}>${product.available ? 'Tambah ke keranjang' : 'Stok habis'}<span>+</span></button></div>${result.related.length ? `<b>Produk terkait</b><div class="grid related-grid">${result.related.map(card).join('')}</div>` : ''}`);
  } catch (error) { showToast(error.message); }
}

async function validCart() {
  if (cart.length) {
    const result = await api(`products?limit=100&ids=${cart.map(item => encodeURIComponent(item.id)).join(',')}`);
    remember(result.items);
    cart = cart.filter(item => result.items.some(product => product.id === item.id && product.available));
  }
  saveCart();
}
async function showCart() {
  try { await validCart(); } catch (error) { showToast(error.message); return; }
  drawCart();
}
function calc() { return calculateTotals(cart, Object.values(known), days(), D.s); }
function drawCart() {
  if (!cart.length) return openDlg('<div class="empty">Keranjang masih kosong.<br>Tambahkan perlengkapan yang ingin dipesan.</div>');
  const totals = calc();
  const group = (type, title) => {
    const items = cart.map(item => ({ ...item, product: known[item.id] })).filter(item => item.product && item.product.type === type);
    if (!items.length) return '';
    return `<b>${title}</b>${items.map(({ id, qty, product }) => {
      const subtotal = product.price * qty * (type === 'rental' ? totals.duration : 1);
      return `<div class="item"><img src="${esc(photo(product))}" alt=""><div class="grow"><b>${esc(product.name)}</b><div class="mute">${rp(subtotal)}</div></div><button data-qty="${esc(id)}" data-d="-1" aria-label="Kurangi jumlah">−</button><span>${qty}</span><button data-qty="${esc(id)}" data-d="1" aria-label="Tambah jumlah">+</button><button class="danger" data-rm="${esc(id)}" aria-label="Hapus dari keranjang">×</button></div>`;
    }).join('')}`;
  };
  const discountHint = D.s.disc_pct > 0 && !totals.discount && totals.rent ? `<div class="mute">Contoh diskon ${D.s.disc_pct}% untuk rental minimal ${Math.max(1, D.s.disc_days || 1)} hari.</div>` : '';
  const row = (label, value) => `<div class="between"><span>${label}</span><span>${value}</span></div>`;
  openDlg(`<div class="stack">${group('rental', `Rental · ${totals.duration} hari`)}${group('jual', 'Jual beli')}
    <div class="cart-summary stack">${totals.rent ? row('Subtotal rental', rp(totals.rent)) : ''}${totals.discount ? row(`Contoh diskon ${D.s.disc_pct}%`, `− ${rp(totals.discount)}`) : ''}${totals.buy ? row('Subtotal jual beli', rp(totals.buy)) : ''}<div class="between"><b>Estimasi total</b><b class="price">${rp(totals.total)}</b></div><div class="mute">Estimasi demo; konfirmasi harga dan ketersediaan kepada penyedia.</div>${discountHint}</div>
    <form id="order" class="dialog-form"><input name="nama" placeholder="Nama" required maxlength="60"><input name="hp" type="tel" placeholder="Nomor HP / WhatsApp" required minlength="8" maxlength="18"><input name="program" placeholder="Nama program / acara (opsional)" maxlength="80"><select name="ambil"><option value="Ambil & kembalikan sendiri">Ambil & kembalikan sendiri</option><option value="Diantar">Diantar</option></select><textarea name="alamat" placeholder="Alamat (wajib jika diantar)" maxlength="300"></textarea><textarea name="note" placeholder="Catatan (opsional)" maxlength="300"></textarea><button class="primary wa-submit">Siapkan pesan WhatsApp <span>↗</span></button></form></div>`);
}
function order(form) {
  const fields = form.elements;
  const totals = calc();
  const delivery = fields.ambil.value === 'Diantar';
  if (delivery && !fields.alamat.value.trim()) { showToast('Isi alamat pengantaran terlebih dahulu.'); return; }
  if (!waNum()) { showToast('Nomor WhatsApp belum diatur. Isi `wa` di data.js untuk mengaktifkan pemesanan.'); return; }
  const lines = cart.map(item => {
    const product = known[item.id];
    const isRental = product.type === 'rental';
    return `- [${isRental ? 'Rental' : 'Beli'}] ${product.name} x${item.qty} = ${rp(product.price * item.qty * (isRental ? totals.duration : 1))}`;
  });
  const hasRental = cart.some(item => known[item.id]?.type === 'rental');
  const message = `Halo ${D.s.name}, saya ingin menanyakan pesanan demo:\n${lines.join('\n')}\n${hasRental ? `Tanggal rental: ${$('#start').value} s/d ${$('#end').value} (${totals.duration} hari)\n` : ''}${totals.discount ? `Diskon contoh ${D.s.disc_pct}%: -${rp(totals.discount)}\n` : ''}Estimasi total: ${rp(totals.total)}\n\nNama: ${fields.nama.value}\nNo. HP: ${fields.hp.value}\nProgram/acara: ${fields.program.value || '-'}\nPengambilan: ${fields.ambil.value}\nAlamat: ${fields.alamat.value || '-'}\nCabang: ${nameOf('branches', $('#branch').value) || '-'}\nCatatan: ${fields.note.value || '-'}`;
  window.open(waLink(message), '_blank', 'noopener');
}
function updateWhatsAppLinks() {
  const message = `Halo ${D.s.name}, saya ingin bertanya tentang katalog demo.`;
  ['#waTop', '#waFab'].forEach(selector => {
    const anchor = $(selector);
    anchor.href = waNum() ? waLink(message) : '#';
    anchor.setAttribute('aria-disabled', waNum() ? 'false' : 'true');
  });
}

// Delegated events keep dynamically-rendered product and article cards interactive.
document.addEventListener('click', event => {
  const target = event.target.closest('[data-tab],[data-add],[data-detail],[data-article],[data-kind],[data-cat],[data-qty],[data-rm],[data-close],[data-open],#more,#cartBtn,#theme,#waTop,#waFab');
  if (!target || !D) return;
  const data = target.dataset;
  if (data.tab) { tab = data.tab; limit = 8; cat = ''; $('#q').value = ''; render(); scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (data.add) {
    const item = cart.find(entry => entry.id === data.add);
    if (!item && cart.length >= 100) { showToast('Keranjang maksimal 100 jenis produk.'); return; }
    if (item) item.qty += 1; else cart.push({ id: data.add, qty: 1 });
    saveCart(); showToast('Ditambahkan ke keranjang.');
  }
  else if (data.detail) detail(data.detail);
  else if (data.article) {
    const article = D.articles.find(item => item.id === data.article);
    if (!article) return;
    openDlg(`<div class="stack"><div class="product-kicker">${esc(article.category)} · ${esc(article.date)}</div><h2>${esc(article.title)}</h2><div class="detail-meta">${esc(article.author)} · artikel contoh</div>${safeUrl(article.image) ? `<img class="article-detail-image" src="${esc(article.image)}" alt="">` : ''}<p class="pre">${esc(article.content)}</p><div class="note">Konten ini disediakan sebagai contoh untuk demo, bukan panduan teknis terverifikasi.</div></div>`);
  }
  else if ('kind' in data) { kind = data.kind; limit = 8; render(); }
  else if ('cat' in data) { cat = data.cat; limit = 8; render(); }
  else if (data.rm) { cart = cart.filter(item => item.id !== data.rm); saveCart(); cart.length ? drawCart() : showCart(); }
  else if (data.qty) {
    const item = cart.find(entry => entry.id === data.qty);
    if (item) item.qty += Number(data.d);
    cart = cart.filter(entry => entry.qty > 0);
    saveCart();
    cart.length ? drawCart() : showCart();
  }
  else if ('close' in data) $('#dlg').close();
  else if (data.open || target.id === 'cartBtn') showCart();
  else if (target.id === 'more') { limit += 8; loadList(); }
  else if (target.id === 'theme') {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('namarental_theme', theme); } catch (error) {}
  }
  else if (target.id === 'waTop' || target.id === 'waFab') {
    if (!waNum()) { event.preventDefault(); showToast('Nomor WhatsApp penyedia belum diatur untuk demo ini.'); }
  }
});

document.addEventListener('submit', event => {
  if (event.target.id === 'order') { event.preventDefault(); order(event.target); }
});
document.addEventListener('change', event => {
  const id = event.target.id;
  if (id === 'sort') { sort = event.target.value; render(); }
  if (['branch', 'start', 'end'].includes(id)) {
    if (!$('#start').value || $('#start').value < $('#start').min) $('#start').value = $('#start').min;
    if (!$('#end').value || $('#end').value < $('#start').value) $('#end').value = $('#start').value;
    $('#end').min = $('#start').value;
    updateWhatsAppLinks();
    render();
  }
});
let searchTimer;
$('#q').addEventListener('input', () => {
  if (!D) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { limit = 8; tab === 'artikel' ? renderArticles() : loadList(); }, 250);
});

(async () => {
  try {
    D = await api('boot');
    applyTheme(D.s);
    document.title = `${D.s.name} — Katalog demo`;
    $('#logo').innerHTML = `<span class="logo-mark">N</span><span class="logo-word">${esc(D.s.name)}<small>GEAR & RENTAL</small></span>`;
    $('#branch').innerHTML = '<option value="">Semua cabang contoh</option>' + D.branches.map(branch => `<option value="${esc(branch.id)}">${esc(branch.name)}</option>`).join('');
    const today = ymd(new Date());
    $('#start').min = $('#end').min = $('#start').value = $('#end').value = today;
    $('#foot').querySelector('p').innerHTML = `<b>${esc(D.s.name)} · DEMO</b><br>${esc(D.s.address)} · ${esc(D.s.hours)} ${safeUrl(D.s.instagram) ? `· <a href="${esc(D.s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}`;
    updateWhatsAppLinks();
    saveCart();
    render();
    track();
    validCart().catch(() => {});
    setInterval(() => {
      const banner = $('#banner');
      if (banner && banner.children.length > 1) banner.scrollTo({ left: banner.scrollLeft + banner.clientWidth >= banner.scrollWidth - 5 ? 0 : banner.scrollLeft + banner.clientWidth, behavior: 'smooth' });
    }, 5000);
  } catch (error) { $('#main').innerHTML = `<p class="empty">Gagal memuat demo: ${esc(error.message)}</p>`; }
})();
