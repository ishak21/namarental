const $ = s => document.querySelector(s);
let D={}, page='dashboard', range=7, editing=null, find='', pageNo=0, shown=[];
const PER=20;
// [kunci, label, jenis, opsi]  tanda * = wajib
const F={
 products:[['name','Nama produk','text*'],['type','Jenis','select',[['rental','Rental'],['jual','Jual']]],['kind','Satuan / paket','select',[['satuan','Satuan'],['paket','Paket']]],['price','Harga (rental: per hari)','number*'],['category_id','Kategori','ref','categories'],['brand_id','Merek','ref','brands'],['branch_ids','Cabang (tidak dicentang = semua)','multi','branches'],['photos','Foto (bisa banyak)','photos'],['description','Deskripsi','area'],['specs','Spesifikasi','area'],['contents','Isi paket','area'],['available','Tersedia','check'],['is_new','Label NEW','check'],['active','Tampilkan di website','check']],
 categories:[['name','Nama kategori','text*']],
 brands:[['name','Nama merek','text*'],['logo','Logo','image']],
 branches:[['name','Nama cabang','text*'],['wa','Nomor WhatsApp (628...)','text*']],
 banners:[['title','Judul','text*'],['kind','Jenis media','select',[['image','Gambar'],['video','Video']]],['media','File gambar / video (maks. 10 MB)','media'],['link','Link tujuan (https://...)','text'],['sort','Urutan','number'],['active','Tampilkan','check']],
 articles:[['title','Judul','text*'],['category','Kategori','text'],['date','Tanggal','date'],['author','Penulis','text'],['summary','Ringkasan','area'],['content','Isi artikel','area'],['image','Foto','image'],['active','Tampilkan','check']],
 settings:[['name','Nama usaha','text*'],['logo','Logo','image'],['color','Warna aksen','color'],['wa','WhatsApp utama (628...)','text*'],['address','Alamat','area'],['hours','Jam buka','text'],['instagram','Link Instagram','text'],['disc_pct','Diskon sewa multi-hari (%), 0 = nonaktif','number'],['disc_days','Diskon berlaku untuk sewa minimal (hari)','number']]
};
const NAMES={dashboard:'Dashboard',products:'Produk',categories:'Kategori',brands:'Merek',branches:'Cabang & WA',banners:'Banner',articles:'Artikel',import:'Impor CSV',settings:'Pengaturan',password:'Ganti Password'};

function loginView(){
  $('#dlg').close();
  $('#app').innerHTML=`<form id="login" class="stack card" style="max-width:380px;margin:60px auto"><h2>Login Admin</h2>
  ${location.protocol==='https:'?'':'<div class="note">Koneksi belum HTTPS. Login hanya berfungsi lewat https://</div>'}
  <label>Email<input name="email" type="email" required></label><label>Password<input name="pw" type="password" required></label>
  <button class="primary">Masuk</button><span class="mute">Lupa password? Reset lewat server (lihat BACA-DULU).</span><a href="/">← Kembali ke katalog</a></form>`;
}
async function refresh(){
  const [s,c,b,l]=await Promise.all(['settings','categories','brands','branches'].map(t=>api('admin/'+t)));
  D={s:s.items[0],categories:c.items,brands:b.items,branches:l.items}; applyTheme(D.s); await view();
}
async function view(){
  $('#app').innerHTML=`<div class="row between" style="padding-top:12px"><h2>${NAMES[page]}</h2><div class="row"><a class="btn" href="/" target="_blank">Lihat web</a><button id="logout">Keluar</button></div></div>
  <div class="chips">${Object.entries(NAMES).map(([k,v])=>`<button class="${k===page?'on':''}" data-page="${k}">${v}</button>`).join('')}</div><div id="body"></div>`;
  if(page==='dashboard') return dashboard();
  if(page==='settings') return form('settings',D.s,$('#body'));
  if(page==='import') return $('#body').innerHTML=`<form id="import" class="stack card"><p>Di Excel: <b>Save As → CSV UTF-8</b>. Baris pertama berisi judul kolom:</p>
    <code>nama;jenis;harga;kategori;merek;satuan_paket;deskripsi</code><p class="mute">Wajib: nama, jenis (rental/jual), harga. Foto diunggah lewat Edit produk. Mengimpor file yang sama dua kali membuat produk ganda.</p>
    <input type="file" name="file" accept=".csv" required><button class="primary">Impor</button></form>`;
  if(page==='password') return $('#body').innerHTML=`<form id="pass" class="stack card"><label>Password lama<input type="password" name="old" required></label><label>Password baru (min. 8)<input type="password" name="new" minlength="8" required></label><button class="primary">Ganti</button></form>`;
  $('#body').innerHTML=`<div class="stack"><button class="primary" data-edit="">+ Tambah ${NAMES[page]}</button>${page==='products'?`<input id="find" placeholder="Cari produk" value="${esc(find)}">`:''}<div id="rows" class="stack"></div></div>`;
  await listRows();
}
async function listRows(){
  const t=page, prod=t==='products';
  const r=await api('admin/'+t+(prod?'?'+new URLSearchParams({q:find,limit:PER,offset:pageNo*PER,sort:'new'}):''));
  if(t!==page) return;
  shown=r.items; if(prod&&!shown.length&&pageNo>0){pageNo--; return listRows()}
  $('#rows').innerHTML=(shown.map(x=>`<div class="item">${prod?`<img loading="lazy" src="${esc(thumb(safeUrl(x.photos[0]))||ph('Foto'))}" alt="">`:''}<div class="grow">${esc(x.name||x.title)}${prod?`<div class="mute">${esc(x.type)} · ${rp(x.price)}${x.active?'':' · disembunyikan'}${x.available?'':' · tidak tersedia'}</div>`:''}</div><button data-edit="${esc(x.id)}">Edit</button><button class="danger" data-del="${esc(x.id)}">Hapus</button></div>`).join('')||'<div class="empty">Belum ada data.</div>')
   +(prod?`<div class="pager"><button data-pg="-1" ${pageNo?'':'disabled'}>‹</button><span class="mute">Halaman ${pageNo+1} dari ${Math.max(1,Math.ceil(r.total/PER))} · ${r.total} produk</span><button data-pg="1" ${(pageNo+1)*PER<r.total?'':'disabled'}>›</button></div>`:'');
}
async function dashboard(){
  const r=await api(`admin/stats?range=${range}&tz=${-new Date().getTimezoneOffset()}`), count=t=>r.count[t]||0;
  const max=Math.max(1,...r.daily), date=i=>new Date(Date.now()-(range-1-i)*864e5).toLocaleDateString('id-ID');
  $('#body').innerHTML=`<div class="chips">${[7,30].map(n=>`<button class="${n===range?'on':''}" data-range="${n}">${n} hari</button>`).join('')}</div>
  <div class="stats">${[['Total produk',r.total],['Kunjungan',count('visit')],['Produk dilihat',count('view_product')],['Klik WhatsApp',count('wa_click')]].map(([a,b])=>`<div class="card"><span class="mute">${a}</span><b>${b}</b></div>`).join('')}</div>
  <div class="card"><b>Kunjungan harian (tertinggi: ${max})</b><div class="bars">${r.daily.map((n,i)=>`<i style="height:${n/max*100}%" title="${date(i)}: ${n}"></i>`).join('')}</div><div class="row between mute"><span>${date(0)}</span><span>${date(range-1)}</span></div></div>
  <div class="card" style="margin-top:12px"><b>Produk paling dilihat</b>${r.top.map(([name,n])=>`<div class="row between"><span>${esc(name)}</span><b>${n}</b></div>`).join('')||'<span class="mute">Belum ada data.</span>'}</div>`;
}
function field([k,label,type,opt],v){
  const req=type.endsWith('*')?'required':''; type=type.replace('*','');
  if(type==='check') return `<label style="flex-direction:row"><input type="checkbox" name="${k}" ${v?'checked':''}> ${label}</label>`;
  if(type==='area') return `<label>${label}<textarea name="${k}" rows="3">${esc(v)}</textarea></label>`;
  if(type==='select'||type==='ref'){const o=type==='ref'?[['','-'],...D[opt].map(x=>[x.id,x.name])]:opt; return `<label>${label}<select name="${k}">${o.map(([a,b])=>`<option value="${esc(a)}" ${a===v?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`}
  if(type==='multi') return `<div><b class="mute">${label}</b><div class="row">${D[opt].map(x=>`<label style="flex-direction:row"><input type="checkbox" name="${k}" value="${esc(x.id)}" ${v?.includes(x.id)?'checked':''}> ${esc(x.name)}</label>`).join('')}</div></div>`;
  if(['photos','image','media'].includes(type)){const list=[].concat(v||[]).filter(Boolean);
    return `<label>${label}<input type="file" name="${k}" ${type==='photos'?'multiple':''} accept="image/*${type==='media'?',video/mp4,video/webm':''}"></label>${list.length?`<div class="row">${list.map((u,i)=>`<label>${type==='media'?'File lama':`<img src="${esc(thumb(safeUrl(u)))}" width="60" alt="">`}<span><input type="checkbox" name="rm_${k}" value="${i}"> hapus</span></label>`).join('')}</div>`:''}`}
  return `<label>${label}<input name="${k}" type="${type}" value="${esc(v)}" ${req} ${type==='number'?'min="0" step="1"':''}></label>`;
}
function form(table,row,target){
  editing={table,row};
  target.innerHTML=`<form id="edit" class="stack">${F[table].map(f=>field(f,row[f[0]])).join('')}<button class="primary">Simpan</button></form>`;
}
async function upload(file){ const f=new FormData(); f.append('file',file); return (await api('admin/upload',f)).url }
async function submit(el){
  const {table,row}=editing, out={id:row.id||''};
  for(const [k,label,type0] of F[table]){
    const type=type0.replace('*','');
    if(type==='check') out[k]=el.elements[k].checked;
    else if(type==='multi') out[k]=[...el.querySelectorAll(`[name="${k}"]:checked`)].map(x=>x.value);
    else if(['photos','image','media'].includes(type)){
      const rm=[...el.querySelectorAll(`[name="rm_${k}"]:checked`)].map(x=>+x.value);
      const list=[].concat(row[k]||[]).filter(Boolean).filter((u,i)=>!rm.includes(i));
      const added=[]; for(const f of el.elements[k].files) added.push(await upload(f));
      out[k]= type==='photos' ? [...list,...added] : (added[0]||list[0]||'');
    } else out[k]=el.elements[k].value.trim();
  }
  await api('admin/'+table,out);
}
const newRow=()=>({type:'rental',kind:'satuan',available:true,active:true,date:new Date().toLocaleDateString('en-CA')});
document.addEventListener('click',async e=>{
  const t=e.target.closest('button'); if(!t) return; const d=t.dataset;
  try{
    if(d.page){page=d.page;pageNo=0;find='';await view()}
    else if(d.range){range=+d.range;await dashboard()}
    else if(d.pg){pageNo+=+d.pg;await listRows()}
    else if('edit' in d){const row=shown.find(x=>x.id===d.edit)||newRow(); const m=$('#dlg'); m.innerHTML='<div class="row between"><b></b><button type="button" data-close>✕</button></div><div></div>'; form(page,row,m.lastChild); m.showModal()}
    else if('close' in d) $('#dlg').close();
    else if(d.del&&confirm('Hapus data ini? Tidak bisa dibatalkan.')){ await api(`admin/${page}/${encodeURIComponent(d.del)}`,null,'DELETE'); await refresh() }
    else if(t.id==='logout'){await api('admin/logout',{});loginView()}
  }catch(err){ if(err.status===401) loginView(); alert(err.message) }
});
document.addEventListener('submit',async e=>{
  e.preventDefault(); const f=e.target, b=f.querySelector('.primary'); b.disabled=true;
  try{
    if(f.id==='login'){await api('admin/login',{email:f.elements.email.value,password:f.elements.pw.value});await refresh()}
    else if(f.id==='import'){const r=await api('admin/import',new FormData(f)); alert(r.count+' produk diimpor'); f.reset()}
    else if(f.id==='pass'){await api('admin/password',{old:f.elements.old.value,new:f.elements['new'].value}); alert('Password diganti'); f.reset()}
    else {await submit(f); $('#dlg').close(); await refresh(); alert('Tersimpan')}
  }catch(err){ if(err.status===401&&f.id!=='login') loginView(); alert(err.message) }
  b.disabled=false;
});
let timer;
document.addEventListener('input',e=>{ if(e.target.id==='find'){ find=e.target.value; pageNo=0; clearTimeout(timer); timer=setTimeout(()=>listRows().catch(err=>alert(err.message)),300) } });
(async()=>{ try{ await api('admin/me'); await refresh() }catch(e){ if(e.status===401) loginView(); else $('#app').innerHTML=`<p class="empty">${esc(e.message)}</p>` } })();
