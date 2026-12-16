import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { renderSection, wire, lightbox, esc, asset } from '../js/render.js?v=20261216a';

const CFG = window.GUIDE_CONFIG || {};
const BUCKET = CFG.storageBucket || 'guide';
const $ = (s, r = document) => r.querySelector(s);
const show = (id) => ['loginView', 'setupView', 'appView'].forEach((v) => ($('#' + v).hidden = v !== id));

// ---------- skema blok (menentukan form editor) ----------
const TONES = [['info', 'Info (biru)'], ['ok', 'Benar / sukses (hijau)'], ['warn', 'Perhatian (kuning)'], ['danger', 'Larangan / error (merah)']];
const SCHEMA = {
  text: { label: 'Teks / paragraf', fields: [{ k: 'md', t: 'md', l: 'Isi' }] },
  steps: {
    label: 'Langkah-langkah',
    fields: [
      { k: 'heading', t: 'text', l: 'Judul kecil (opsional)' },
      { k: 'style', t: 'select', l: 'Tampilan', o: [['list', 'Daftar bernomor'], ['walkthrough', 'Walkthrough interaktif (dengan screenshot)'], ['cards', 'Kartu bergambar']] },
      { k: 'aside', t: 'image', l: 'Gambar samping (khusus tampilan daftar, opsional)' },
    ],
    item: { label: 'Langkah', fields: [{ k: 'title', t: 'text', l: 'Judul' }, { k: 'text', t: 'md', l: 'Penjelasan' }, { k: 'image', t: 'image', l: 'Screenshot' }] },
  },
  features: { label: 'Kartu fitur', item: { label: 'Fitur', fields: [{ k: 'icon', t: 'text', l: 'Ikon (emoji)', w: 'xs' }, { k: 'title', t: 'text', l: 'Judul' }, { k: 'text', t: 'textarea', l: 'Deskripsi' }] } },
  gallery: {
    label: 'Galeri gambar',
    fields: [{ k: 'heading', t: 'text', l: 'Judul kecil (opsional)' }, { k: 'variant', t: 'select', l: 'Gaya', o: [['', 'Biasa'], ['phones', 'Bingkai HP'], ['good', 'Contoh BENAR (hijau)'], ['bad', 'Contoh SALAH (merah)']] }],
    item: { label: 'Gambar', fields: [{ k: 'image', t: 'image', l: 'Gambar' }, { k: 'caption', t: 'text', l: 'Keterangan' }] },
  },
  callout: { label: 'Kotak catatan', fields: [{ k: 'tone', t: 'select', l: 'Warna', o: TONES }, { k: 'title', t: 'text', l: 'Judul' }, { k: 'md', t: 'md', l: 'Isi' }] },
  status: {
    label: 'Daftar status',
    fields: [{ k: 'aside', t: 'image', l: 'Gambar samping (opsional)' }],
    item: { label: 'Status', fields: [{ k: 'tone', t: 'select', l: 'Warna', o: TONES }, { k: 'title', t: 'text', l: 'Judul' }, { k: 'text', t: 'md', l: 'Penjelasan' }] },
  },
  faq: { label: 'Tanya-jawab / kendala (accordion)', item: { label: 'Pertanyaan', fields: [{ k: 'q', t: 'text', l: 'Pertanyaan / judul kendala' }, { k: 'md', t: 'md', l: 'Jawaban / solusi' }, { k: 'images', t: 'images', l: 'Screenshot (opsional)' }] } },
  contact: { label: 'Kontak', item: { label: 'Kontak', fields: [{ k: 'label', t: 'text', l: 'Nama / jabatan' }, { k: 'area', t: 'text', l: 'Wilayah' }, { k: 'phone', t: 'text', l: 'Nomor HP (08…)' }] } },
  image: { label: 'Gambar tunggal', fields: [{ k: 'src', t: 'image', l: 'Gambar' }, { k: 'caption', t: 'text', l: 'Keterangan' }] },
};
const NEW_BLOCK = {
  text: () => ({ type: 'text', md: '' }),
  steps: () => ({ type: 'steps', style: 'list', items: [{ title: '', text: '' }] }),
  features: () => ({ type: 'features', items: [{ icon: '✨', title: '', text: '' }] }),
  gallery: () => ({ type: 'gallery', variant: '', items: [{ image: '', caption: '' }] }),
  callout: () => ({ type: 'callout', tone: 'info', title: '', md: '' }),
  status: () => ({ type: 'status', items: [{ tone: 'info', title: '', text: '' }] }),
  faq: () => ({ type: 'faq', items: [{ q: '', md: '', images: [] }] }),
  contact: () => ({ type: 'contact', items: [{ label: '', area: '', phone: '' }] }),
  image: () => ({ type: 'image', src: '', caption: '' }),
};
const META_FIELDS = [
  { k: 'kicker', t: 'text', l: 'Label kecil di atas judul' },
  { k: 'title', t: 'text', l: 'Judul utama' },
  { k: 'tagline', t: 'text', l: 'Tagline' },
  { k: 'intro', t: 'md', l: 'Paragraf pembuka' },
  { k: 'footer', t: 'text', l: 'Teks footer' },
];

// ---------- state ----------
let sb, sections = [], meta = {}, cur = null, mode = null, dirty = false;

const toast = (msg, bad) => {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = 'toast'), 3200);
};
const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setP = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const setDirty = (v) => { dirty = v; $('#saveBtn')?.classList.toggle('pulse', v); const s = $('#saveState'); if (s) s.textContent = v ? 'Belum disimpan' : 'Tersimpan'; };
addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

// ---------- auth ----------
async function init() {
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return show('setupView');
  sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const { data: { session } } = await sb.auth.getSession();
  if (session) return enter(session);
  show('loginView');
}
$('#loginForm').onsubmit = async (e) => {
  e.preventDefault();
  $('#loginErr').textContent = '';
  const { data, error } = await sb.auth.signInWithPassword({ email: $('#email').value.trim(), password: $('#password').value });
  if (error) return ($('#loginErr').textContent = 'Gagal masuk: ' + error.message);
  enter(data.session);
};
$('#logoutBtn').onclick = async () => { if (dirty && !confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return; dirty = false; await sb.auth.signOut(); location.reload(); };

async function enter(session) {
  const { data: ok, error } = await sb.rpc('is_guide_admin');
  if (error || !ok) {
    await sb.auth.signOut();
    show('loginView');
    $('#loginErr').textContent = 'Akun ini belum terdaftar sebagai admin (tabel guide_admins).';
    return;
  }
  $('#who').textContent = session.user.email;
  show('appView');
  lightbox();
  await loadAll();
}

async function loadAll() {
  const [{ data: secs, error }, { data: m }] = await Promise.all([
    sb.from('guide_sections').select('*').order('sort_order'),
    sb.from('guide_meta').select('data').eq('id', 1).maybeSingle(),
  ]);
  if (error) return toast('Gagal memuat: ' + error.message, true);
  sections = secs || [];
  meta = m?.data || {};
  $('#seedBox').hidden = sections.length > 0;
  renderList();
}

// ---------- daftar section ----------
function renderList() {
  $('#secList').innerHTML = sections.map((s, i) => `
    <div class="li${cur && mode === 'sec' && cur.id === s.id ? ' on' : ''}" data-id="${s.id}">
      <span class="li-ico">${esc(s.icon || '📘')}</span>
      <span class="li-t"><b>${esc(s.title)}</b><small>${esc(s.category || '')}${s.published ? '' : ' · <i>disembunyikan</i>'}</small></span>
      <span class="li-mv"><button data-mv="-1" ${i === 0 ? 'disabled' : ''} title="Naikkan">▲</button><button data-mv="1" ${i === sections.length - 1 ? 'disabled' : ''} title="Turunkan">▼</button></span>
    </div>`).join('');
}
$('#secList').onclick = async (e) => {
  const li = e.target.closest('.li'); if (!li) return;
  const mv = e.target.closest('[data-mv]');
  if (mv) { e.stopPropagation(); return moveSection(li.dataset.id, +mv.dataset.mv); }
  if (dirty && !confirm('Ada perubahan yang belum disimpan. Buang perubahan?')) return;
  openSection(li.dataset.id);
};
async function moveSection(id, d) {
  const i = sections.findIndex((s) => s.id === id), j = i + d;
  if (j < 0 || j >= sections.length) return;
  const a = sections[i], b = sections[j];
  // pastikan sort_order unik & berurutan
  sections.splice(i, 1); sections.splice(j, 0, a);
  const updates = sections.map((s, k) => ({ id: s.id, sort_order: (k + 1) * 10 })).filter((u) => sections.find((s) => s.id === u.id).sort_order !== u.sort_order);
  for (const u of updates) {
    const { error } = await sb.from('guide_sections').update({ sort_order: u.sort_order }).eq('id', u.id);
    if (error) return toast('Gagal mengurutkan: ' + error.message, true);
    sections.find((s) => s.id === u.id).sort_order = u.sort_order;
    if (cur?.id === u.id) cur.sort_order = u.sort_order;
  }
  renderList(); toast('Urutan disimpan');
  void b;
}
$('#newBtn').onclick = () => {
  if (dirty && !confirm('Buang perubahan yang belum disimpan?')) return;
  const max = Math.max(0, ...sections.map((s) => s.sort_order || 0));
  cur = { id: null, slug: '', title: 'Bagian baru', category: sections.at(-1)?.category || 'Umum', icon: '📘', sort_order: max + 10, published: false, blocks: [NEW_BLOCK.text()] };
  mode = 'sec'; renderEditor(); renderList(); setDirty(true);
};
function openSection(id) {
  cur = structuredClone(sections.find((s) => s.id === id)); mode = 'sec';
  renderEditor(); renderList(); setDirty(false);
}
$('#metaBtn').onclick = () => {
  if (dirty && !confirm('Buang perubahan yang belum disimpan?')) return;
  cur = structuredClone(meta); mode = 'meta'; renderEditor(); renderList(); setDirty(false);
};

// ---------- form builder ----------
function field(f, path, val) {
  const id = 'f_' + path.replace(/\./g, '_');
  const lab = `<label for="${id}">${esc(f.l)}</label>`;
  if (f.t === 'text') return `<div class="fld ${f.w || ''}">${lab}<input id="${id}" data-p="${path}" value="${esc(val ?? '')}"></div>`;
  if (f.t === 'number') return `<div class="fld xs">${lab}<input id="${id}" type="number" data-p="${path}" data-num value="${esc(val ?? 0)}"></div>`;
  if (f.t === 'textarea') return `<div class="fld">${lab}<textarea id="${id}" rows="2" data-p="${path}">${esc(val ?? '')}</textarea></div>`;
  if (f.t === 'md') return `<div class="fld">${lab}<textarea id="${id}" rows="4" data-p="${path}" class="mdta">${esc(val ?? '')}</textarea>
      <div class="hint">**tebal** · *miring* · baris diawali "- " jadi bullet · "1. " jadi nomor · [teks](#slug) untuk link</div></div>`;
  if (f.t === 'select') return `<div class="fld">${lab}<select id="${id}" data-p="${path}">${f.o.map(([v, t]) => `<option value="${esc(v)}"${(val ?? '') === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
  if (f.t === 'check') return `<div class="fld chk"><label><input type="checkbox" data-p="${path}" data-bool ${val ? 'checked' : ''}> ${esc(f.l)}</label></div>`;
  if (f.t === 'image') return `<div class="fld">${lab}<div class="imgf">
      <div class="thumb">${val ? `<img src="${esc(asset(val))}" alt="">` : '<span>—</span>'}</div>
      <div class="imgf-r"><input id="${id}" data-p="${path}" value="${esc(val ?? '')}" placeholder="URL gambar atau upload →">
      <div class="row"><label class="btn-s sm up">⬆ Upload<input type="file" accept="image/*" data-up="${path}" hidden></label>${val ? `<button class="btn-s sm" data-clear="${path}">Hapus</button>` : ''}</div></div></div></div>`;
  if (f.t === 'images') {
    const arr = val || [];
    return `<div class="fld">${lab}<div class="imgs">${arr.map((src, i) => `
      <div class="thumb sm"><img src="${esc(asset(src))}" alt=""><button data-rmimg="${path}" data-i="${i}" title="Hapus">✕</button></div>`).join('')}
      <label class="thumb sm add">＋<input type="file" accept="image/*" multiple data-upmany="${path}" hidden></label></div></div>`;
  }
  return '';
}

function blockEditor(b, bi, total) {
  const sc = SCHEMA[b.type] || { label: b.type };
  const P = `blocks.${bi}`;
  const items = sc.item ? (b.items || []) : null;
  return `<div class="blk" data-bi="${bi}">
    <div class="blk-h"><span class="tag">${esc(sc.label)}</span>
      <span class="tools">
        <button data-act="bup" ${bi === 0 ? 'disabled' : ''} title="Naikkan">▲</button>
        <button data-act="bdown" ${bi === total - 1 ? 'disabled' : ''} title="Turunkan">▼</button>
        <button data-act="bdup" title="Duplikat">⧉</button>
        <button data-act="bdel" class="danger" title="Hapus blok">🗑</button>
      </span></div>
    <div class="blk-b">
      ${(sc.fields || []).map((f) => field(f, `${P}.${f.k}`, b[f.k])).join('')}
      ${items ? `<div class="items">${items.map((it, ii) => `
        <div class="it" data-ii="${ii}">
          <div class="it-h"><span class="n">${ii + 1}</span><b>${esc(sc.item.label)}</b>
            <span class="tools"><button data-act="iup" ${ii === 0 ? 'disabled' : ''}>▲</button><button data-act="idown" ${ii === items.length - 1 ? 'disabled' : ''}>▼</button><button data-act="idel" class="danger">✕</button></span></div>
          ${sc.item.fields.map((f) => field(f, `${P}.items.${ii}.${f.k}`, it[f.k])).join('')}
        </div>`).join('')}
        <button class="btn-s add-it" data-act="iadd">+ Tambah ${esc(sc.item.label.toLowerCase())}</button></div>` : ''}
    </div></div>`;
}

function renderEditor() {
  const ed = $('#editor');
  if (mode === 'meta') {
    ed.innerHTML = `<div class="ed-head"><h2>⚙ Pengaturan situs</h2><span class="muted" id="saveState"></span>
      <button class="btn-p" id="saveBtn">Simpan</button></div>
      <div class="panel">${META_FIELDS.map((f) => field(f, f.k, cur[f.k])).join('')}</div>`;
    $('#saveBtn').onclick = saveMeta;
    preview(); return;
  }
  const s = cur;
  ed.innerHTML = `
    <div class="ed-head"><h2>${esc(s.icon || '')} ${esc(s.title || 'Tanpa judul')}</h2><span class="muted" id="saveState"></span>
      ${s.id ? '<button class="btn-s danger" id="delBtn">Hapus bagian</button>' : ''}
      <button class="btn-p" id="saveBtn">Simpan</button></div>
    <div class="panel grid">
      ${field({ t: 'text', l: 'Judul' }, 'title', s.title)}
      ${field({ t: 'text', l: 'Ikon (emoji)', w: 'xs' }, 'icon', s.icon)}
      ${field({ t: 'text', l: 'Kategori (grup di daftar isi)' }, 'category', s.category)}
      ${field({ t: 'text', l: 'Slug / alamat (#…)' }, 'slug', s.slug)}
      ${field({ t: 'check', l: 'Tampilkan di situs (published)' }, 'published', s.published)}
    </div>
    <div class="blocks">${(s.blocks || []).map((b, i) => blockEditor(b, i, s.blocks.length)).join('')}</div>
    <div class="add-blk"><span>+ Tambah blok:</span>${Object.entries(SCHEMA).map(([k, v]) => `<button class="btn-s sm" data-add="${k}">${esc(v.label)}</button>`).join('')}</div>`;
  $('#saveBtn').onclick = saveSection;
  $('#delBtn') && ($('#delBtn').onclick = deleteSection);
  setDirty(dirty);
  preview();
}

// input → state
$('#editor').addEventListener('input', (e) => {
  const el = e.target; const p = el.dataset.p; if (!p) return;
  let v = el.dataset.bool !== undefined ? el.checked : el.dataset.num !== undefined ? +el.value : el.value;
  setP(cur, p, v);
  if (p === 'title' && mode === 'sec' && !cur.id && (!cur.slug || cur._autoslug)) { cur.slug = slugify(v); cur._autoslug = true; const sl = $('#f_slug'); if (sl) sl.value = cur.slug; }
  if (p === 'slug') delete cur._autoslug;
  if (el.closest('.imgf') && el.tagName === 'INPUT') { const th = el.closest('.imgf').querySelector('.thumb'); th.innerHTML = v ? `<img src="${esc(asset(v))}" alt="">` : '<span>—</span>'; }
  setDirty(true); schedulePreview();
});
$('#editor').addEventListener('change', (e) => {
  if (e.target.dataset.bool !== undefined || e.target.tagName === 'SELECT') { setP(cur, e.target.dataset.p, e.target.dataset.bool !== undefined ? e.target.checked : e.target.value); setDirty(true); preview(); }
  const up = e.target.dataset.up, many = e.target.dataset.upmany;
  if (up && e.target.files[0]) uploadTo(up, [e.target.files[0]], false);
  if (many && e.target.files.length) uploadTo(many, [...e.target.files], true);
});

// tombol struktur
$('#editor').addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) { cur.blocks.push(NEW_BLOCK[add.dataset.add]()); return restructure(() => $('.blk:last-child')?.scrollIntoView({ behavior: 'smooth', block: 'center' })); }
  const clr = e.target.closest('[data-clear]');
  if (clr) { setP(cur, clr.dataset.clear, ''); return restructure(); }
  const rm = e.target.closest('[data-rmimg]');
  if (rm) { getP(cur, rm.dataset.rmimg).splice(+rm.dataset.i, 1); return restructure(); }
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const bi = +btn.closest('.blk').dataset.bi; const B = cur.blocks;
  const itEl = btn.closest('.it'); const ii = itEl ? +itEl.dataset.ii : -1; const I = B[bi].items;
  const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  switch (btn.dataset.act) {
    case 'bup': swap(B, bi, bi - 1); break;
    case 'bdown': swap(B, bi, bi + 1); break;
    case 'bdup': B.splice(bi + 1, 0, structuredClone(B[bi])); break;
    case 'bdel': if (!confirm('Hapus blok ini?')) return; B.splice(bi, 1); break;
    case 'iup': swap(I, ii, ii - 1); break;
    case 'idown': swap(I, ii, ii + 1); break;
    case 'idel': I.splice(ii, 1); break;
    case 'iadd': {
      const tpl = NEW_BLOCK[B[bi].type]().items?.[0] || {};
      I.push(structuredClone(tpl)); break;
    }
  }
  restructure();
});
function restructure(after) {
  const y = $('#editor').scrollTop; setDirty(true); renderEditor(); $('#editor').scrollTop = y; after?.();
}

// ---------- upload gambar ----------
async function shrink(file) {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return { blob: file, ext: file.name.split('.').pop() };
  const bmp = await createImageBitmap(file);
  const max = 1600, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85));
  return blob && blob.size < file.size ? { blob, ext: 'webp' } : { blob: file, ext: file.name.split('.').pop() };
}
async function uploadTo(path, files, many) {
  toast('Mengupload gambar…');
  const urls = [];
  for (const f of files) {
    const { blob, ext } = await shrink(f);
    const name = `uploads/${new Date().toISOString().slice(0, 10)}/${Date.now()}-${slugify(f.name.replace(/\.[^.]+$/, '')) || 'img'}.${ext}`;
    const { error } = await sb.storage.from(BUCKET).upload(name, blob, { contentType: blob.type || f.type, upsert: false });
    if (error) return toast('Upload gagal: ' + error.message, true);
    urls.push(sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl);
  }
  if (many) { const arr = getP(cur, path) || []; arr.push(...urls); setP(cur, path, arr); }
  else setP(cur, path, urls[0]);
  restructure(); toast('Gambar terupload — jangan lupa Simpan');
}

// ---------- simpan ----------
async function saveSection() {
  const s = cur;
  s.slug = slugify(s.slug || s.title);
  if (!s.title?.trim()) return toast('Judul wajib diisi', true);
  if (!s.slug) return toast('Slug wajib diisi', true);
  if (sections.some((x) => x.slug === s.slug && x.id !== s.id)) return toast('Slug sudah dipakai bagian lain', true);
  const row = { slug: s.slug, title: s.title.trim(), category: s.category || '', icon: s.icon || '', sort_order: s.sort_order || 0, published: !!s.published, blocks: s.blocks || [] };
  const q = s.id ? sb.from('guide_sections').update(row).eq('id', s.id).select().single() : sb.from('guide_sections').insert(row).select().single();
  const { data, error } = await q;
  if (error) return toast('Gagal menyimpan: ' + error.message, true);
  cur = structuredClone(data);
  const i = sections.findIndex((x) => x.id === data.id);
  if (i >= 0) sections[i] = data; else sections.push(data);
  sections.sort((a, b) => a.sort_order - b.sort_order);
  setDirty(false); renderEditor(); renderList(); $('#seedBox').hidden = true;
  toast('Tersimpan ✓ — situs langsung terupdate');
}
async function saveMeta() {
  const { error } = await sb.from('guide_meta').upsert({ id: 1, data: cur });
  if (error) return toast('Gagal menyimpan: ' + error.message, true);
  meta = structuredClone(cur); setDirty(false); toast('Pengaturan tersimpan ✓');
}
async function deleteSection() {
  if (!confirm(`Hapus bagian "${cur.title}" secara permanen? Tindakan ini tidak bisa dibatalkan.`)) return;
  const { error } = await sb.from('guide_sections').delete().eq('id', cur.id);
  if (error) return toast('Gagal menghapus: ' + error.message, true);
  sections = sections.filter((s) => s.id !== cur.id); cur = null; mode = null; dirty = false;
  $('#editor').innerHTML = '<div class="placeholder">Bagian dihapus.</div>'; $('#preview').innerHTML = ''; renderList(); toast('Bagian dihapus');
}

// ---------- impor awal ----------
$('#seedBtn').onclick = async () => {
  if (!confirm('Impor seluruh isi guidebook awal ke database?')) return;
  const j = await (await fetch('../content.json', { cache: 'no-cache' })).json();
  const rows = j.sections.map(({ slug, title, category, icon, sort_order, published, blocks }) => ({ slug, title, category, icon, sort_order, published, blocks }));
  const { error } = await sb.from('guide_sections').insert(rows);
  if (error) return toast('Impor gagal: ' + error.message, true);
  await sb.from('guide_meta').upsert({ id: 1, data: j.meta });
  toast(`${rows.length} bagian diimpor ✓`); await loadAll();
};

// ---------- preview ----------
let pvT;
const schedulePreview = () => { clearTimeout(pvT); pvT = setTimeout(preview, 250); };
function preview() {
  const pv = $('#preview');
  if (mode === 'meta') {
    pv.innerHTML = `<div class="hero mini"><div class="hero-inner"><div class="kicker">${esc(cur.kicker || '')}</div><h1>${esc(cur.title || '')}</h1><p class="tagline">${esc(cur.tagline || '')}</p></div></div>`;
    return;
  }
  if (!cur) return;
  const idx = Math.max(0, sections.findIndex((s) => s.id === cur.id));
  pv.innerHTML = renderSection(cur, cur.id ? idx : sections.length);
  wire(pv);
}

init();
