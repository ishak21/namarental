const $ = s => document.querySelector(s);
let D, tab='rental', kind='semua', cat='', sort='az', limit=8, cart=[], known={}, total=0, seq=0;
const remember=l=>{l.forEach(p=>known[p.id]=p);return l};
const track=(type,ref)=>api('track',{type,ref}).catch(()=>{});
try{ cart=JSON.parse(localStorage.getItem('cart'))||[] }catch(e){}
const saveCart=()=>{ try{localStorage.setItem('cart',JSON.stringify(cart))}catch(e){} $('#count').textContent=cart.reduce((a,c)=>a+c.qty,0) };
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const days=()=>Math.max(1,Math.round((new Date($('#end').value)-new Date($('#start').value))/864e5)+1)||1;
const nameOf=(t,id)=>D[t].find(x=>x.id===id)?.name||'';
const photo=p=>thumb(safeUrl(p.photos?.[0]))||ph(p.name);
const waNum=()=>{const b=D.branches.find(x=>x.id===$('#branch').value); return String(b?.wa||D.s.wa).replace(/\D/g,'').replace(/^0/,'62')};
const waLink=t=>`https://wa.me/${waNum()}?text=${encodeURIComponent(t)}`;

function card(p){return `<article class="card">${p.is_new?'<span class="badge">NEW</span>':''}
 <img loading="lazy" src="${esc(photo(p))}" alt="${esc(p.name)}" data-detail="${esc(p.id)}">
 <div class="mute">${esc([nameOf('brands',p.brand_id),nameOf('categories',p.category_id)].filter(Boolean).join(' · '))}</div>
 <h3 data-detail="${esc(p.id)}">${esc(p.name)}</h3><div class="price">${rp(p.price)}${p.type==='rental'?' <span class="mute">/ hari</span>':''}</div>
 <button class="primary" data-add="${esc(p.id)}" ${p.available?'':'disabled'}>${p.available?'+ Keranjang':'Tidak tersedia'}</button></article>`}

async function loadList(){
  const el=$('#list'); if(!el) return; const mine=++seq;
  const qs=new URLSearchParams({type:tab,q:$('#q').value.trim(),kind:kind==='semua'?'':kind,cat,branch:$('#branch').value,sort,limit:Math.min(limit,100),offset:Math.max(0,limit-100)});
  try{
    const r=await api('products?'+qs); if(mine!==seq) return; remember(r.items); total=r.total;
    const more=total>limit?'<p style="text-align:center"><button id="more">Tampilkan lebih banyak</button></p>':'';
    // di atas 100 item, halaman berikutnya ditambahkan ke yang sudah tampil
    if(limit>100&&el.querySelector('.grid')){ el.querySelector('.grid').insertAdjacentHTML('beforeend',r.items.slice(-8).map(card).join('')); el.querySelector('#more')?.parentElement.remove(); el.insertAdjacentHTML('beforeend',more) }
    else el.innerHTML=r.items.length?`<div class="grid">${r.items.map(card).join('')}</div>${more}`:'<div class="empty">📦<br>Produk belum ada atau tidak ditemukan.</div>';
  }catch(e){ if(mine===seq) el.innerHTML=`<div class="empty">${esc(e.message)}</div>` }
}
function banners(){
  const l=D.banners.filter(b=>b.active).sort((a,b)=>a.sort-b.sort); if(!l.length) return '';
  return `<div class="banner" id="banner">${l.map(b=>{const m=safeUrl(b.media), inner=(m?(b.kind==='video'?`<video src="${esc(m)}" autoplay muted loop playsinline controls></video>`:`<img src="${esc(m)}" alt="${esc(b.title)}">`):esc(b.title));
    return safeUrl(b.link)?`<a class="slide" href="${esc(b.link)}" target="_blank" rel="noopener">${inner}</a>`:`<div class="slide">${inner}</div>`}).join('')}</div>`;
}
function render(){
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $('#filters').style.display=tab==='artikel'?'none':'';
  ['#start','#end','#days'].forEach(s=>$(s).style.display=tab==='rental'?'':'none');
  $('#days').textContent=days()+' hari';
  if(tab==='artikel'){
    const q=$('#q').value.toLowerCase();
    const l=D.articles.filter(a=>a.active&&a.title.toLowerCase().includes(q)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    $('#main').innerHTML=l.length?`<div class="grid">${l.map(a=>`<article class="card"><img loading="lazy" src="${esc(safeUrl(a.image)||ph('Artikel'))}" alt="" data-article="${esc(a.id)}"><div class="mute">${esc(a.category)} · ${esc(a.date)}</div><h3 data-article="${esc(a.id)}">${esc(a.title)}</h3><div class="mute">${esc(a.summary)}</div><div class="mute">👁 ${Number(a.views)||0} · ${esc(a.author)}</div></article>`).join('')}</div>`:'<div class="empty">Belum ada artikel.</div>';
    return;
  }
  const chips=(arr,cur,key)=>arr.map(([v,t])=>`<button class="${v===cur?'on':''}" data-${key}="${esc(v)}">${esc(t)}</button>`).join('');
  const brands=D.brands.map(b=>`<span>${safeUrl(b.logo)?`<img src="${esc(b.logo)}" alt="${esc(b.name)}">`:esc(b.name)}</span>`).join('');
  $('#main').innerHTML=banners()+`<div class="row between"><div class="chips">${chips([['semua','Semua'],['satuan','Satuan'],['paket','Paket']],kind,'kind')}</div>
   <select id="sort" style="flex:none;width:auto">${[['az','Abjad A-Z'],['low','Termurah'],['high','Termahal'],['new','Terbaru']].map(([v,t])=>`<option value="${v}" ${v===sort?'selected':''}>${t}</option>`).join('')}</select></div>
   <div class="chips">${chips([['','Semua kategori'],...D.categories.map(c=>[c.id,c.name])],cat,'cat')}</div>
   <div id="list"><p class="empty">Memuat...</p></div>${brands?`<div class="marquee"><div>${brands.repeat(2)}</div></div>`:''}`;
  loadList();
}
function openDlg(html){ const d=$('#dlg'); d.innerHTML=`<div class="row between"><span></span><button data-close>✕</button></div>${html}`; if(!d.open) d.showModal(); d.scrollTop=0 }
async function detail(id){
  let r; try{ r=await api('products/'+encodeURIComponent(id)) }catch(e){ return alert(e.message) }
  const p=r.item, rel=remember(r.related); remember([p]); track('view_product',id);
  openDlg(`<div class="gallery">${(p.photos.length?p.photos:[ph(p.name)]).map(u=>`<img src="${esc(safeUrl(u))}" alt="${esc(p.name)}">`).join('')}</div>
  <div class="stack"><h2>${esc(p.name)}</h2><div class="price">${rp(p.price)}${p.type==='rental'?' / hari':''}</div><div class="mute">${p.available?'✅ Tersedia':'❌ Tidak tersedia'}</div>
  <p class="pre">${esc(p.description)}</p>${p.specs?`<b>Spesifikasi</b><p class="pre">${esc(p.specs)}</p>`:''}${p.contents?`<b>Isi paket</b><p class="pre">${esc(p.contents)}</p>`:''}
  <button class="primary" data-add="${esc(p.id)}" ${p.available?'':'disabled'}>+ Keranjang</button></div>${rel.length?`<b>Produk terkait</b><div class="grid" style="grid-template-columns:1fr 1fr">${rel.map(card).join('')}</div>`:''}`);
}
async function validCart(){
  if(cart.length){ const r=await api('products?limit=100&ids='+cart.map(c=>encodeURIComponent(c.id)).join(',')); remember(r.items);
    cart=cart.filter(c=>r.items.some(p=>p.id===c.id&&p.available)) }
  saveCart();
}
async function showCart(){
  try{ await validCart() }catch(e){ return alert(e.message) }
  drawCart();
}
function calc(){
  const n=days(), s=D.s; let rent=0, buy=0;
  cart.forEach(c=>{const p=known[c.id]; if(!p) return; if(p.type==='rental') rent+=p.price*c.qty*n; else buy+=p.price*c.qty});
  const ok=s.disc_pct>0&&n>=Math.max(1,s.disc_days||1)&&rent>0, disc=ok?Math.round(rent*s.disc_pct/100):0;
  return {n,rent,buy,disc,total:rent-disc+buy};
}
function drawCart(){
  if(!cart.length) return openDlg('<div class="empty">🛒<br>Keranjang kosong.</div>');
  const k=calc(), s=D.s;
  const group=(type,title)=>{const l=cart.map(c=>({...c,p:known[c.id]})).filter(c=>c.p&&c.p.type===type); if(!l.length) return '';
    return `<b>${title}</b>`+l.map(c=>{const sub=c.p.price*c.qty*(type==='rental'?k.n:1);
    return `<div class="item"><img src="${esc(photo(c.p))}" alt=""><div class="grow">${esc(c.p.name)}<div class="mute">${rp(sub)}</div></div><button data-qty="${esc(c.id)}" data-d="-1">−</button>${c.qty}<button data-qty="${esc(c.id)}" data-d="1">+</button><button class="danger" data-rm="${esc(c.id)}" aria-label="Hapus">🗑</button></div>`}).join('')};
  const hint=s.disc_pct>0&&!k.disc&&k.rent?`<div class="mute">Diskon ${s.disc_pct}% untuk sewa minimal ${Math.max(1,s.disc_days||1)} hari.</div>`:'';
  const line=(a,b,cls)=>`<div class="row between ${cls||''}"><span>${a}</span><span>${b}</span></div>`;
  openDlg(`<div class="stack">${group('rental',`Sewa (${k.n} hari)`)+group('jual','Beli')}
  <div class="card">${k.rent?line('Subtotal sewa',rp(k.rent)):''}${k.disc?line(`Diskon ${s.disc_pct}%`,'− '+rp(k.disc)):''}${k.buy?line('Subtotal beli',rp(k.buy)):''}
  ${line('<b>Total</b>','<b class="price">'+rp(k.total)+'</b>')}<div class="mute">Harga sudah termasuk pajak. Total adalah estimasi.</div>${hint}</div>
  <form id="order" class="stack"><input name="nama" placeholder="Nama" required maxlength="60"><input name="hp" type="tel" placeholder="Nomor HP / WhatsApp" required minlength="8" maxlength="18">
  <input name="program" placeholder="Nama program / acara (opsional)" maxlength="80">
  <select name="ambil"><option value="Ambil &amp; kembalikan sendiri">Ambil &amp; kembalikan sendiri</option><option value="Diantar">Diantar</option></select>
  <textarea name="alamat" placeholder="Alamat (wajib jika diantar)" maxlength="300"></textarea>
  <textarea name="note" placeholder="Catatan (opsional)" maxlength="300"></textarea><button class="wa">Pesan via WhatsApp</button></form></div>`);
}
function order(f){
  const e=f.elements, k=calc(), diantar=e.ambil.value==='Diantar';
  if(diantar&&!e.alamat.value.trim()) return alert('Isi alamat pengantaran.');
  const lines=cart.map(c=>{const p=known[c.id], r=p.type==='rental'; return `- [${r?'Sewa':'Beli'}] ${p.name} x${c.qty} = ${rp(p.price*c.qty*(r?k.n:1))}`});
  const rent=cart.some(c=>known[c.id].type==='rental');
  const msg=`Halo ${D.s.name}, saya mau pesan:\n${lines.join('\n')}\n${rent?`Tanggal sewa: ${$('#start').value} s/d ${$('#end').value} (${k.n} hari)\n`:''}${k.disc?`Diskon ${D.s.disc_pct}%: -${rp(k.disc)}\n`:''}Estimasi total: ${rp(k.total)} (sudah termasuk pajak)\n\nNama: ${e.nama.value}\nNo. HP: ${e.hp.value}\nProgram/acara: ${e.program.value||'-'}\nPengambilan: ${e.ambil.value}\nAlamat: ${e.alamat.value||'-'}\nCabang: ${nameOf('branches',$('#branch').value)||'-'}\nCatatan: ${e.note.value||'-'}`;
  track('wa_click'); window.open(waLink(msg),'_blank','noopener');
}
function waButtons(){ ['#waTop','#waFab'].forEach(s=>$(s).href=waLink(`Halo ${D.s.name}, saya mau tanya.`)) }

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-tab],[data-add],[data-detail],[data-article],[data-kind],[data-cat],[data-qty],[data-rm],[data-close],[data-open],#more,#cartBtn,#theme,#waTop,#waFab'); if(!t||!D) return;
  const d=t.dataset;
  if(d.tab){tab=d.tab;limit=8;cat='';$('#q').value='';render();scrollTo(0,0)}
  else if(d.add){const c=cart.find(x=>x.id===d.add); if(!c&&cart.length>=100) return alert('Keranjang maksimal 100 jenis produk'); c?c.qty++:cart.push({id:d.add,qty:1}); saveCart(); t.textContent='✓ Ditambahkan'}
  else if(d.detail) detail(d.detail);
  else if(d.article){const a=D.articles.find(x=>x.id===d.article); track('view_article',a.id); a.views=(a.views||0)+1; openDlg(`<div class="stack"><h2>${esc(a.title)}</h2><div class="mute">${esc(a.date)} · ${esc(a.author)}</div>${safeUrl(a.image)?`<img style="width:100%" src="${esc(a.image)}" alt="">`:''}<p class="pre">${esc(a.content)}</p></div>`)}
  else if('kind' in d){kind=d.kind;limit=8;render()}
  else if('cat' in d){cat=d.cat;limit=8;render()}
  else if(d.rm){cart=cart.filter(x=>x.id!==d.rm); saveCart(); cart.length?drawCart():showCart()}
  else if(d.qty){const c=cart.find(x=>x.id===d.qty); c.qty+=+d.d; cart=cart.filter(x=>x.qty>0); saveCart(); cart.length?drawCart():showCart()}
  else if('close' in d) $('#dlg').close();
  else if(d.open||t.id==='cartBtn') showCart();
  else if(t.id==='more'){limit+=8;loadList()}
  else if(t.id==='theme'){const n=document.documentElement.dataset.theme==='dark'?'light':'dark'; document.documentElement.dataset.theme=n; try{localStorage.setItem('theme',n)}catch(e){}}
  else track('wa_click');
});
document.addEventListener('submit',e=>{ if(e.target.id==='order'){e.preventDefault();order(e.target)} });
document.addEventListener('change',e=>{
  const id=e.target.id;
  if(id==='sort'){sort=e.target.value;render()}
  if(['branch','start','end'].includes(id)){ if(!$('#start').value||$('#start').value<$('#start').min) $('#start').value=$('#start').min; if(!$('#end').value||$('#end').value<$('#start').value) $('#end').value=$('#start').value; $('#end').min=$('#start').value; waButtons(); render() }
});
let timer;
$('#q').addEventListener('input',()=>{ if(!D) return; clearTimeout(timer); timer=setTimeout(()=>{ limit=8; if(tab==='artikel') render(); else loadList() },300) });
(async()=>{ try{
  D=await api('boot'); applyTheme(D.s); document.title=D.s.name+' - Katalog';
  $('#logo').innerHTML=safeUrl(D.s.logo)?`<img src="${esc(D.s.logo)}" alt="${esc(D.s.name)}">`:esc(D.s.name);
  $('#branch').innerHTML='<option value="">Semua cabang</option>'+D.branches.map(b=>`<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('');
  $('#start').min=$('#end').min=$('#start').value=$('#end').value=ymd(new Date());
  $('#foot').innerHTML=`<p><b>${esc(D.s.name)}</b><br>${esc(D.s.address)} · ${esc(D.s.hours)} ${safeUrl(D.s.instagram)?`· <a href="${esc(D.s.instagram)}">Instagram</a>`:''}</p>`;
  waButtons(); saveCart(); render(); track('visit'); validCart().catch(()=>{});
  setInterval(()=>{const b=$('#banner'); if(b&&b.children.length>1) b.scrollTo({left:b.scrollLeft+b.clientWidth>=b.scrollWidth-5?0:b.scrollLeft+b.clientWidth,behavior:'smooth'})},5000);
}catch(e){ $('#main').innerHTML=`<p class="empty">Gagal memuat: ${esc(e.message)}</p>` } })();
