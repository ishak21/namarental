const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp = n => 'Rp ' + Number(n||0).toLocaleString('id-ID');
const safeUrl = u => /^(https?:\/\/|\/uploads\/|data:image\/)/i.test(u||'') ? u : '';
const thumb = u => (u||'').replace(/^\/uploads\/(?=[^/]+\.webp$)/, '/uploads/t_');
const ph = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#eef0f3"/><text x="200" y="208" font-family="sans-serif" font-size="26" fill="#8a8f98" text-anchor="middle">${esc(t)}</text></svg>`);
async function api(path, body, method) {
  const opt = { method: method || (body ? 'POST' : 'GET'), headers: {'X-Requested-With':'fetch'} };
  if (body instanceof FormData) opt.body = body;
  else if (body) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  const r = await fetch('/api/' + path, opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || (r.status === 413 ? 'File terlalu besar (maks. 12 MB)' : r.status === 429 ? 'Terlalu banyak percobaan, tunggu sebentar' : 'Server bermasalah (' + r.status + ')')); e.status = r.status; throw e; }
  return j;
}
function applyTheme(s){ document.documentElement.style.setProperty('--accent',s.color||'#e8890c'); try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch(e){} }
