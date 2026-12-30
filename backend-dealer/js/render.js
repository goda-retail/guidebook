import { t } from './i18n.js?v=20261230e';
// Shared renderer — dipakai oleh halaman publik dan preview di admin.
const ROOT = new URL('../', import.meta.url);

export function asset(src) {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return new URL(src.replace(/^\//, ''), ROOT).href;
}

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => {
    const ext = /^https?:/.test(href);
    return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
  });
  t = t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener" class="url">$2</a>');
  return t;
}

const COPY_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch { return false; }
}

// Markdown mini: paragraf, **tebal**, *miring*, `kode`, [link](url), list -, list 1., blok ```kode```
export function md(src = '') {
  const lines = String(src).replace(/\r/g, '').split('\n');
  let out = '', i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out += `<div class="code-box"><button type="button" class="copy-btn" aria-label="${t('copyAria')}">${COPY_ICON}<span>${t('copy')}</span></button><pre class="code">${esc(buf.join('\n'))}</pre></div>`;
      continue;
    }
    if (/^\s*[-•]\s+/.test(l)) {
      out += '<ul>';
      while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) out += `<li>${inline(lines[i++].replace(/^\s*[-•]\s+/, ''))}</li>`;
      out += '</ul>'; continue;
    }
    if (/^\s*\d+[.)]\s+/.test(l)) {
      out += '<ol>';
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) out += `<li>${inline(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))}</li>`;
      out += '</ol>'; continue;
    }
    if (!l.trim()) { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(```|\s*[-•]\s+|\s*\d+[.)]\s+)/.test(lines[i])) buf.push(inline(lines[i++]));
    out += `<p>${buf.join('<br>')}</p>`;
  }
  return out;
}

export function plain(src = '') {
  return String(src).replace(/```/g, '').replace(/\*\*|\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

const img = (src, alt = '', cls = '', group = '', eager = false) =>
  src ? `<img src="${esc(asset(src))}" alt="${esc(alt)}" class="${cls}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" data-zoom data-group="${esc(group)}">` : '';

const H = (b) => (b.heading ? `<h3 class="block-h">${esc(b.heading)}</h3>` : '');
const rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');

const B = {
  table: (b) => `${H(b)}<div class="tbl-wrap"><table class="tbl">
      <thead><tr>${(b.head || []).map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${(b.rows || []).map((r) => `<tr>${r.map((c, i) => `<td data-h="${esc((b.head || [])[i] || '')}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>${b.note ? `<p class="tbl-note">${inline(b.note)}</p>` : ''}`,

  split: (b, ctx) => `${H(b)}<div class="split"><div class="prose">${md(b.md)}</div>
      <figure class="single">${img(b.image, b.caption, '', `${ctx.slug}-${ctx.i}`)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure></div>`,

  tabs: (b) => `${H(b)}<div class="tabs" data-tabs>
      <div class="tab-list" role="tablist">${(b.items || []).map((t, n) => `<button type="button" role="tab" class="tab${n ? '' : ' on'}" data-tab="${n}" aria-selected="${!n}"><span>${esc(t.icon || '')}</span>${esc(t.label)}</button>`).join('')}</div>
      ${(b.items || []).map((t, n) => `<div class="tab-panel${n ? '' : ' on'}" role="tabpanel" data-panel="${n}">
        <div class="crit">${(t.rows || []).map((r) => `<div class="crit-row"><div class="crit-a">${esc(r[0])}</div><div class="crit-b">${inline(r[1])}${r[2] && r[2] !== '—' ? `<span class="crit-n${r[2] === 'Wajib' ? ' must' : ''}">${inline(r[2])}</span>` : ''}</div></div>`).join('')}</div>
      </div>`).join('')}</div>`,

  sitecheck: () => `<div class="tool" data-sitecheck>
      <div class="tool-head"><span class="tool-ic">🧮</span><div><h4>Cek Cepat Kelayakan Lokasi</h4><p>Isi data yang sudah diketahui. Kolom kosong dianggap belum dicek.</p></div></div>
      <div class="tool-form">
        <label>Lebar depan (m)<input type="number" inputmode="decimal" step="0.01" min="0" name="lebar" placeholder="mis. 4,2"></label>
        <label>Panjang ke belakang (m)<input type="number" inputmode="decimal" step="0.01" min="0" name="panjang" placeholder="mis. 9"></label>
        <label>Daya listrik terpasang (VA)<input type="number" inputmode="numeric" step="100" min="0" name="va" placeholder="mis. 2200"></label>
        <label>Rata-rata penjualan Goda (unit/bulan)<input type="number" inputmode="numeric" min="0" name="jual" placeholder="mis. 18"></label>
        <label>Kamar mandi tersedia?<select name="km"><option value="">Belum dicek</option><option value="1">Ya</option><option value="0">Tidak</option></select></label>
        <label>Area kosong 5 × 2 m + dinding polos?<select name="area"><option value="">Belum dicek</option><option value="1">Ya</option><option value="0">Tidak</option></select></label>
        <label>Ada branding Goda lain di lokasi?<select name="brand"><option value="">Belum dicek</option><option value="0">Tidak ada</option><option value="1">Ada</option></select></label>
      </div>
      <div class="tool-out" data-out></div>
      <p class="tool-foot">Hasil ini hanya cek syarat angka. Kondisi bangunan, visibilitas papan nama, dan approval akhir tetap diperiksa terpisah.</p>
    </div>`,

  gradecalc: (b) => `<div class="tool" data-grade data-cfg="${esc(JSON.stringify({ w: b.weights || { t: 35, p: 35, u: 30 }, bands: b.umkBands || [] }))}">
      <div class="tool-head"><span class="tool-ic">🏅</span><div><h4>Kalkulator Grade Goda Store</h4><p>Geser nilai traffic dan potensi penjualan (0–100), lalu isi UMK kota/kabupaten lokasi.</p></div></div>
      <div class="tool-form">
        <label>Traffic pengunjung <b data-v="t">50</b><input type="range" min="0" max="100" value="50" name="t"></label>
        <label>Potensi penjualan <b data-v="p">50</b><input type="range" min="0" max="100" value="50" name="p"></label>
        <label>UMK kota/kabupaten (Rp) <b data-v="u"></b><input type="text" inputmode="numeric" name="u" placeholder="mis. 3.450.000"></label>
      </div>
      <div class="tool-out" data-out></div>
    </div>`,

  plafoncalc: (b) => `<div class="tool" data-plafon data-soft="${b.soft || 4000000}" data-hard="${b.hard || 5000000}">
      <div class="tool-head"><span class="tool-ic">💰</span><div><h4>Kalkulator Plafon Tambahan</h4><p>Isi nilai bruto termasuk pajak, beban GODA saja.</p></div></div>
      <div class="tool-form">
        <label>Tambahan GODA yang sudah disetujui (Rp)<input type="text" inputmode="numeric" name="sudah" placeholder="mis. 3.200.000"></label>
        <label>Usulan baru (Rp)<input type="text" inputmode="numeric" name="baru" placeholder="mis. 1.300.000"></label>
      </div>
      <div class="meter"><div class="meter-bar"><i data-fill></i><span class="mk" style="left:80%"></span></div><div class="meter-lbl"><span>Rp0</span><span style="left:80%">Rp4 jt</span><span>Rp5 jt</span></div></div>
      <div class="tool-out" data-out></div>
    </div>`,

  checklist: (b) => `<div class="tool check" data-check="${esc(b.key || 'cl')}">
      <div class="check-top"><div class="check-prog"><b data-done>0</b> / ${(b.items || []).length} ${t('done')}<div class="pbar"><i data-pbar></i></div></div>
      <button type="button" class="btn ghost sm" data-reset>${t('reset')}</button></div>
      <ol class="check-list">${(b.items || []).map((t, n) => `<li><label><input type="checkbox" data-i="${n}"><span class="box"></span><span class="ct">${inline(t)}</span></label></li>`).join('')}</ol>
    </div>`,

  text: (b) => `${H(b)}<div class="prose">${md(b.md)}</div>`,

  features: (b) => `${H(b)}<div class="features">${(b.items || []).map((f) => `
      <div class="feature"><div class="f-icon">${esc(f.icon || '•')}</div>
      <div><h4>${esc(f.title)}</h4><p>${inline(f.text || '')}</p></div></div>`).join('')}</div>`,

  steps: (b, ctx) => {
    const items = b.items || [];
    const head = b.heading ? `<h3 class="block-h">${esc(b.heading)}</h3>` : '';
    const g = `${ctx.slug}-${ctx.i}`;
    if (b.style === 'walkthrough') {
      return `${head}<div class="walk" data-walk>
        <div class="walk-stage">
          <div class="phone">${items.map((s, n) => `<div class="phone-slide${n ? '' : ' on'}">${img(s.image, s.title, '', g, true)}</div>`).join('')}</div>
          <div class="walk-nav">
            <button class="wbtn" data-prev aria-label="${t('prev')}">‹</button>
            <span class="walk-count"><b data-cur>1</b> / ${items.length}</span>
            <span class="walk-dots" aria-hidden="true">${items.map((_, n) => `<i class="${n ? '' : 'on'}"></i>`).join('')}</span>
            <button class="wbtn" data-next aria-label="${t('next')}">›</button>
            <button class="wbtn zoom" data-zoomcur aria-label="${t('zoom')}">⤢</button>
          </div>
        </div>
        <ol class="walk-steps">${items.map((s, n) => `
          <li class="${n ? '' : 'on'}" data-step="${n}" tabindex="0">
            <span class="num">${n + 1}</span>
            <div><h4>${esc(s.title)}</h4><div class="prose sm">${md(s.text)}</div></div>
          </li>`).join('')}</ol>
      </div>`;
    }
    if (b.style === 'cards') {
      return `${head}<div class="cards">${items.map((s, n) => `
        <figure class="card">${img(s.image, s.title, '', g)}
          <figcaption><span class="num sm">${n + 1}</span><h4>${esc(s.title)}</h4><div class="prose sm">${md(s.text)}</div></figcaption>
        </figure>`).join('')}</div>`;
    }
    return `${head}<div class="steps-wrap${b.aside ? ' has-aside' : ''}">
      <ol class="timeline">${items.map((s, n) => `
        <li><span class="num">${n + 1}</span><div><h4>${esc(s.title)}</h4><div class="prose sm">${md(s.text)}</div>
        ${s.image ? `<div class="tl-img">${img(s.image, s.title, '', g)}</div>` : ''}</div></li>`).join('')}</ol>
      ${b.aside ? `<div class="aside">${img(b.aside, '', '', g)}</div>` : ''}
    </div>`;
  },

  gallery: (b, ctx) => {
    const g = `${ctx.slug}-${ctx.i}`;
    const badge = b.variant === 'good' ? `<span class="badge ok">${t('good')}</span>` : b.variant === 'bad' ? `<span class="badge bad">${t('bad')}</span>` : '';
    return `${b.heading ? `<h3 class="block-h">${esc(b.heading)}</h3>` : ''}
      <div class="gallery v-${esc(b.variant || 'plain')} n-${(b.items || []).length}">${(b.items || []).map((it) => `
        <figure>${badge}${img(it.image, it.caption, '', g)}${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`;
  },

  callout: (b) => `<div class="callout t-${esc(b.tone || 'info')}">
      ${b.title ? `<h4>${esc(b.title)}</h4>` : ''}<div class="prose sm">${md(b.md)}</div></div>`,

  status: (b, ctx) => `${H(b)}<div class="status-wrap${b.aside ? ' has-aside' : ''}">
      <ul class="status">${(b.items || []).map((s) => `
        <li class="t-${esc(s.tone || 'info')}"><span class="dot"></span><div><h4>${esc(s.title)}</h4><div class="prose sm">${md(s.text)}</div></div></li>`).join('')}</ul>
      ${b.aside ? `<div class="aside">${img(b.aside, '', '', `${ctx.slug}-${ctx.i}`)}</div>` : ''}</div>`,

  faq: (b, ctx) => `${H(b)}<div class="faq">${(b.items || []).map((f, n) => `
      <details${n === 0 ? ' open' : ''}><summary><span>${esc(f.q)}</span><i></i></summary>
        <div class="faq-body"><div class="prose sm">${md(f.md)}</div>
        ${(f.images || []).length ? `<div class="faq-imgs">${f.images.map((s) => img(s, f.q, '', `${ctx.slug}-${ctx.i}-${n}`)).join('')}</div>` : ''}</div>
      </details>`).join('')}</div>`,

  contact: (b) => `<div class="contacts">${(b.items || []).map((c) => {
      const digits = String(c.phone || '').replace(/\D/g, '');
      const wa = digits.replace(/^0/, '62');
      return `<div class="contact"><div><h4>${esc(c.label)}</h4><p>${esc(c.area || '')}</p><div class="phone-no">${esc(c.phone || '')}</div></div>
        <div class="c-actions"><a class="btn wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="tel:${digits}">${t('call')}</a></div></div>`;
    }).join('')}</div>`,

  image: (b, ctx) => `<figure class="single">${img(b.src, b.caption, '', `${ctx.slug}-${ctx.i}`)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`,
};

export function renderBlock(b, ctx) {
  const fn = B[b.type];
  return fn ? `<div class="block b-${b.type}">${fn(b, ctx)}</div>` : '';
}

export function renderSection(s, index) {
  return `<section class="sec" id="${esc(s.slug)}" data-slug="${esc(s.slug)}">
    <header class="sec-head"><span class="sec-icon">${esc(s.icon || '📘')}</span>
      <div><div class="sec-cat">${String(index + 1).padStart(2, '0')} · ${esc(s.category || '')}</div><h2>${esc(s.title)}</h2></div>
      <a class="anchor" href="#${esc(s.slug)}" aria-label="${t('anchor')}">#</a></header>
    ${(s.blocks || []).map((b, i) => renderBlock(b, { slug: s.slug, i })).join('')}
  </section>`;
}

// Teks polos per section untuk pencarian
export function sectionText(s) {
  const parts = [s.title, s.category];
  const walk = (v) => {
    if (v == null) return;
    if (typeof v === 'string') { if (!/\.(webp|png|jpe?g|gif|svg)$/i.test(v)) parts.push(plain(v)); }
    else if (typeof v === 'number') {}
    else if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'type' && k !== 'style' && k !== 'tone' && k !== 'variant' && walk(x));
  };
  walk(s.blocks);
  return parts.join(' \n ');
}

// Interaksi: walkthrough + lightbox + tombol salin. Panggil setelah render.
function num(v) { return Number(String(v || '').replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); }
const mark = (ok) => (ok === null ? '<i class="q">?</i>' : ok ? '<i class="y">✓</i>' : '<i class="n">✕</i>');

function wireTools(root) {
  root.querySelectorAll('[data-tabs]').forEach((t) => {
    if (t._wired) return; t._wired = true;
    const tabs = [...t.querySelectorAll('[data-tab]')], panels = [...t.querySelectorAll('[data-panel]')];
    tabs.forEach((b, i) => (b.onclick = () => {
      tabs.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-selected', k === i); });
      panels.forEach((x, k) => x.classList.toggle('on', k === i));
      b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }));
  });

  root.querySelectorAll('[data-sitecheck]').forEach((w) => {
    if (w._wired) return; w._wired = true;
    const f = (n) => w.querySelector(`[name="${n}"]`);
    const run = () => {
      const g = (n) => (f(n).value === '' ? null : Number(f(n).value));
      const L = g('lebar'), P = g('panjang'), V = g('va'), J = g('jual'), K = g('km'), A = g('area'), BR = g('brand');
      const ge = (x, m) => (x === null ? null : x >= m), gt = (x, m) => (x === null ? null : x > m), is = (x, v) => (x === null ? null : x === v);
      const types = [
        ['🏬', 'Goda Store', [['Lebar ≥ 4 m', ge(L, 4)], ['Panjang ≥ 8 m', ge(P, 8)], ['Daya ≥ 2.200 VA', ge(V, 2200)]], 'Cek juga kondisi bangunan.'],
        ['🪧', 'Papan Nama', [['Penjualan ≥ 15 unit/bln', ge(J, 15)], ['Daya ≥ 1.200 VA', ge(V, 1200)]], 'Cek ukuran signage 1,5 × 3 m dan visibilitas fasad.'],
        ['🔧', 'Service Center A', [['Lebar > 8 m', gt(L, 8)], ['Panjang > 8 m', gt(P, 8)], ['Daya ≥ 4.400 VA', ge(V, 4400)], ['Kamar mandi', is(K, 1)]], 'Cek juga kondisi bangunan.'],
        ['🛠️', 'Service Center B', [['Lebar > 5 m', gt(L, 5)], ['Panjang > 8 m', gt(P, 8)], ['Daya ≥ 4.400 VA', ge(V, 4400)], ['Kamar mandi', is(K, 1)]], 'Cek juga kondisi bangunan.'],
        ['🛵', 'Goda Area', [['Area 5 × 2 m & dinding polos', is(A, 1)], ['Tanpa branding Goda lain', is(BR, 0)], ['Daya ≥ 1.200 VA', ge(V, 1200)]], ''],
      ];
      const L2 = L !== null && P !== null ? `<div class="luas">Luas terukur: <b>${(L * P).toLocaleString('id-ID', { maximumFractionDigits: 2 })} m²</b></div>` : '';
      w.querySelector('[data-out]').innerHTML = L2 + `<div class="sc-grid">${types.map(([ic, name, cs, note]) => {
        const st = cs.some((c) => c[1] === false) ? 'no' : cs.every((c) => c[1] === true) ? 'yes' : 'maybe';
        const lbl = { yes: 'Memenuhi syarat dasar', no: 'Tidak memenuhi', maybe: 'Belum lengkap' }[st];
        return `<div class="sc s-${st}"><div class="sc-h"><span>${ic}</span><b>${name}</b><em>${lbl}</em></div>
          <ul>${cs.map(([t, ok]) => `<li>${mark(ok)}${t}</li>`).join('')}</ul>${note && st !== 'no' ? `<p>${note}</p>` : ''}</div>`;
      }).join('')}</div>`;
    };
    w.querySelectorAll('input,select').forEach((i) => i.addEventListener('input', run));
    run();
  });

  root.querySelectorAll('[data-grade]').forEach((w) => {
    if (w._wired) return; w._wired = true;
    const cfg = JSON.parse(w.dataset.cfg || '{}');
    const bands = (cfg.bands || []).slice().sort((a, b) => b.min - a.min);
    const umkScore = (u) => { for (const x of bands) if (u >= x.min) return x; return bands[bands.length - 1]; };
    const ui = w.querySelector('[name="u"]');
    const run = () => {
      const t = +w.querySelector('[name="t"]').value, p = +w.querySelector('[name="p"]').value;
      const u = num(ui.value);
      w.querySelector('[data-v="t"]').textContent = t; w.querySelector('[data-v="p"]').textContent = p;
      const out = w.querySelector('[data-out]');
      if (!u) { w.querySelector('[data-v="u"]').textContent = ''; out.innerHTML = '<div class="g-wait">Isi UMK kota/kabupaten untuk melihat grade.</div>'; return; }
      const band = umkScore(u);
      w.querySelector('[data-v="u"]').textContent = 'skor ' + band.score;
      const W = cfg.w;
      const s = (t * W.t + p * W.p + band.score * W.u) / 100;
      const g = s >= 85 ? 'A' : s >= 70 ? 'B' : s >= 55 ? 'C' : 'D';
      const d = g <= 'B' ? 'Flagship' : 'Standard';
      const f = (x) => x.toLocaleString('id-ID', { maximumFractionDigits: 1 });
      out.innerHTML = `<div class="grade-out g-${g}"><div class="g-badge">${g}</div>
        <div><div class="g-score">Nilai akhir <b>${f(s)}</b></div>
        <div class="g-calc">(${t} × ${W.t}%) + (${p} × ${W.p}%) + (UMK ${band.score} × ${W.u}%)</div>
        <div class="g-note">UMK ${rupiah(u)}: <b>${esc(band.label)}</b> · Mulai 2027: <b>${d}</b></div></div></div>`;
    };
    w.querySelectorAll('input[type=range]').forEach((i) => i.addEventListener('input', run));
    ui.addEventListener('input', () => {
      const pos = ui.value.length - ui.selectionStart, n = num(ui.value);
      ui.value = ui.value.trim() === '' || isNaN(n) ? '' : n.toLocaleString('id-ID');
      try { const q = ui.value.length - pos; ui.setSelectionRange(q, q); } catch {}
      run();
    });
    run();
  });

  root.querySelectorAll('[data-plafon]').forEach((w) => {
    if (w._wired) return; w._wired = true;
    const soft = +w.dataset.soft, hard = +w.dataset.hard;
    const ins = [...w.querySelectorAll('input')];
    const run = () => {
      const a = num(ins[0].value) || 0, b = num(ins[1].value) || 0, tot = a + b;
      const fill = w.querySelector('[data-fill]');
      fill.style.width = Math.min(100, (tot / hard) * 100) + '%';
      const tone = tot > hard ? 'danger' : tot > soft ? 'warn' : 'ok';
      fill.className = 't-' + tone;
      const msg = {
        ok: ['Dalam batas standar', 'Retail memverifikasi kebutuhan, volume, dan harga, lalu ajukan ke atasan sesuai kewenangan anggaran.'],
        warn: ['Perlu justifikasi tambahan', 'Lampirkan sisa plafon, alternatif lebih hemat, dan dampak jika ditunda. Atasan memutuskan tertulis atas total kumulatif.'],
        danger: ['Tolak di jalur standar', 'Tunda item terkait. Revisi lingkup, atau ajukan perubahan anggaran tersendiri ke manajemen bila tetap wajib.'],
      }[tone];
      w.querySelector('[data-out]').innerHTML = !b && !a ? '' : `<div class="pl-out t-${tone}">
        <div class="pl-nums"><div><span>Total kumulatif</span><b>${rupiah(tot)}</b></div><div><span>Sisa plafon</span><b>${tot > hard ? '−' + rupiah(tot - hard) : rupiah(hard - tot)}</b></div></div>
        <h4>${msg[0]}</h4><p>${msg[1]}</p></div>`;
    };
    ins.forEach((i) => i.addEventListener('input', () => {
      const pos = i.value.length - i.selectionStart;
      const n = num(i.value);
      i.value = i.value.trim() === '' ? '' : (isNaN(n) ? '' : n.toLocaleString('id-ID'));
      try { const p = i.value.length - pos; i.setSelectionRange(p, p); } catch {}
      run();
    }));
    run();
  });

  root.querySelectorAll('[data-check]').forEach((w) => {
    if (w._wired) return; w._wired = true;
    const key = 'goda-branding-check-' + w.dataset.check;
    const boxes = [...w.querySelectorAll('input[type=checkbox]')];
    let st = []; try { st = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    boxes.forEach((b, i) => (b.checked = !!st[i]));
    const run = (save) => {
      const done = boxes.filter((b) => b.checked).length;
      w.querySelector('[data-done]').textContent = done;
      w.querySelector('[data-pbar]').style.width = (done / boxes.length) * 100 + '%';
      w.classList.toggle('all', done === boxes.length);
      if (save) try { localStorage.setItem(key, JSON.stringify(boxes.map((b) => b.checked))); } catch {}
    };
    boxes.forEach((b) => b.addEventListener('change', () => run(true)));
    w.querySelector('[data-reset]').onclick = () => { boxes.forEach((b) => (b.checked = false)); run(true); };
    run(false);
  });
}

export function wire(root = document) {
  wireTools(root);
  root.querySelectorAll('.copy-btn').forEach((b) => {
    if (b._wired) return; b._wired = true;
    b.addEventListener('click', async (e) => {
      e.preventDefault(); e.stopPropagation();
      const text = b.parentElement.querySelector('pre').textContent;
      const ok = await copyText(text);
      const label = b.querySelector('span');
      b.classList.toggle('done', ok);
      label.textContent = ok ? t('copied') : t('copyFail');
      clearTimeout(b._t);
      b._t = setTimeout(() => { b.classList.remove('done'); label.textContent = t('copy'); }, 2000);
    });
  });
  root.querySelectorAll('[data-walk]').forEach((w) => {
    if (w._wired) return; w._wired = true;
    const slides = [...w.querySelectorAll('.phone-slide')];
    const steps = [...w.querySelectorAll('[data-step]')];
    const cur = w.querySelector('[data-cur]');
    const dots = [...w.querySelectorAll('.walk-dots i')];
    let n = 0;
    w.classList.add('is-first');
    const go = (k) => {
      n = (k + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('on', i === n));
      steps.forEach((s, i) => s.classList.toggle('on', i === n));
      cur.textContent = n + 1;
      dots.forEach((d, i) => d.classList.toggle('on', i === n));
      w.classList.toggle('is-first', n === 0);
      w.classList.toggle('is-last', n === slides.length - 1);
    };
    w.querySelector('[data-prev]').onclick = () => go(n - 1);
    w.querySelector('[data-next]').onclick = () => go(n + 1);
    steps.forEach((s, i) => {
      s.onclick = () => go(i);
      s.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } };
    });
    w.tabIndex = -1;
    w.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(n + 1);
      if (e.key === 'ArrowLeft') go(n - 1);
    });
    const stage = w.querySelector('.phone');
    let x0 = null, y0 = null;
    w.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    w.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const k = n + (dx < 0 ? 1 : -1);
        if (k >= 0 && k < slides.length) go(k);
      }
      x0 = null;
    }, { passive: true });
    stage.addEventListener('click', () => go(n + 1));
    w.querySelector('[data-zoomcur]').onclick = () => {
      const imgs = slides.map((s) => s.querySelector('img')).filter(Boolean);
      if (imgs.length && lb) lb.openWith(imgs, n);
    };
  });
}

let lb;
export function lightbox() {
  if (lb) return;
  lb = document.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = `<button class="lb-x" aria-label="Tutup">✕</button><button class="lb-p" aria-label="${t('prev')}">‹</button>
    <figure><img alt=""><figcaption></figcaption></figure><button class="lb-n" aria-label="${t('next')}">›</button>`;
  document.body.appendChild(lb);
  let list = [], k = 0;
  const show = () => {
    const im = list[k];
    lb.querySelector('img').src = im.src;
    lb.querySelector('figcaption').textContent = `${im.alt || ''}${list.length > 1 ? `  (${k + 1}/${list.length})` : ''}`;
    lb.classList.toggle('multi', list.length > 1);
  };
  const close = () => { lb.classList.remove('open'); document.body.classList.remove('noscroll'); };
  lb.querySelector('.lb-x').onclick = close;
  lb.querySelector('.lb-p').onclick = (e) => { e.stopPropagation(); k = (k - 1 + list.length) % list.length; show(); };
  lb.querySelector('.lb-n').onclick = (e) => { e.stopPropagation(); k = (k + 1) % list.length; show(); };
  lb.onclick = (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); };
  let lx = null;
  lb.addEventListener('touchstart', (e) => (lx = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (lx == null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - lx; lx = null;
    if (Math.abs(dx) > 50) { k = (k + (dx < 0 ? 1 : -1) + list.length) % list.length; show(); }
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') lb.querySelector('.lb-n').click();
    if (e.key === 'ArrowLeft') lb.querySelector('.lb-p').click();
  });
  lb.openWith = (arr, i) => { list = arr; k = i; show(); lb.classList.add('open'); document.body.classList.add('noscroll'); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('img[data-zoom]');
    if (!t || t.closest('.phone')) return;
    const g = t.dataset.group;
    list = g ? [...document.querySelectorAll(`img[data-zoom][data-group="${CSS.escape(g)}"]`)].filter((x) => !x.closest('.phone')) : [t];
    if (!list.length) list = [t];
    k = Math.max(0, list.indexOf(t));
    show(); lb.classList.add('open'); document.body.classList.add('noscroll');
  });
}
