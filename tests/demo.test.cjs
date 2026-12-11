const test = require('node:test');
const assert = require('node:assert/strict');
const { DEMO_DATA, api, calculateTotals } = require('../data.js');

test('boot menyajikan data katalog demo tanpa produk tersembunyi pada payload katalog', async () => {
  const boot = await api('boot');
  assert.equal(boot.s.name, 'Namarental');
  assert.equal(boot.s.wa, '');
  assert.equal(boot.products, undefined);
  assert.ok(boot.categories.length >= 3);
});

test('filter produk rental berdasarkan kategori dan cabang', () => {
  const result = require('../data.js').demoProductList(new URLSearchParams({ type: 'rental', cat: 'audio', branch: 'utama', limit: '100' }));
  assert.ok(result.items.length > 0);
  assert.ok(result.items.every(item => item.type === 'rental' && item.category_id === 'audio' && item.branch_ids.includes('utama')));
});

test('pencarian dan pengurutan harga menghasilkan hasil yang stabil', () => {
  const matches = require('../data.js').demoProductList(new URLSearchParams({ type: 'rental', q: 'wireless', sort: 'low', limit: '100' }));
  assert.ok(matches.items.length > 0);
  assert.ok(matches.items.every(item => `${item.name} ${item.model}`.toLowerCase().includes('wireless')));
  for (let i = 1; i < matches.items.length; i += 1) assert.ok(matches.items[i - 1].price <= matches.items[i].price);
});

test('detail produk menyertakan rekomendasi kategori dan menolak ID yang tidak dikenal', async () => {
  const detail = await api('products/fx6-body-sale');
  assert.equal(detail.item.id, 'fx6-body-sale');
  assert.ok(detail.related.every(item => item.category_id === detail.item.category_id));
  await assert.rejects(() => api('products/unknown'), error => error.status === 404);
});

test('estimasi mengalikan sewa per hari, menerapkan diskon minimum, dan menambah pembelian', () => {
  const rental = DEMO_DATA.products.find(product => product.id === 'mic-uhf');
  const sale = DEMO_DATA.products.find(product => product.id === 'fx6-body-sale');
  const summary = calculateTotals([{ id: rental.id, qty: 2 }, { id: sale.id, qty: 1 }], [rental, sale], 3, DEMO_DATA.s);
  assert.equal(summary.rent, rental.price * 2 * 3);
  assert.equal(summary.discount, Math.round(summary.rent * 0.1));
  assert.equal(summary.buy, sale.price);
  assert.equal(summary.total, summary.rent - summary.discount + summary.buy);
});

test('diskon tidak diterapkan jika lama rental di bawah ambang', () => {
  const rental = DEMO_DATA.products.find(product => product.id === 'mic-uhf');
  const summary = calculateTotals([{ id: rental.id, qty: 1 }], [rental], 2, DEMO_DATA.s);
  assert.equal(summary.discount, 0);
  assert.equal(summary.total, summary.rent);
});
