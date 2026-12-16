import { renderSection, sectionText, wire, lightbox, esc, md } from './render.js';
import { loadGuide } from './data.js';

const $ = (s) => document.querySelector(s);
const content = $('#content');

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

function render(data) {
  const { meta = {}, sections } = data;
  document.title = `Guidebook ${meta.title || 'GODA Mobile Apps'}`;
  $('#kicker').textContent = meta.kicker || 'Handbook';
  $('#heroTitle').textContent = meta.title || 'GODA Mobile Apps';
  $('#tagline').textContent = meta.tagline || '';
  $('#intro').innerHTML = md(meta.intro || '');
  $('#footer').textContent = meta.footer || 'GODA';
  $('#updated').textContent = data.updated_at ? `Terakhir diperbarui ${fmtDate(data.updated_at)}` : '';

  // daftar isi per kategori
  const cats = [];
  sections.forEach((s, i) => {
    const c = s.category || 'Lainnya';
    let g = cats.find((x) => x.name === c);
    if (!g) cats.push((g = { name: c, items: [] }));
    g.items.push({ s, i });
  });
  $('#toc').innerHTML = `<div class="toc-title">Daftar Isi</div>` + cats.map((g) => `
    <div class="toc-group"><div class="toc-cat">${esc(g.name)}</div>
    ${g.items.map(({ s, i }) => `<a href="#${esc(s.slug)}" data-link="${esc(s.slug)}"><span class="ti">${esc(s.icon || '•')}</span><span>${esc(s.title)}</span><em>${String(i + 1).padStart(2, '0')}</em></a>`).join('')}
    </div>`).join('');

  $('#chips').innerHTML = cats.map((g) => `<a class="chip" href="#${esc(g.items[0].s.slug)}">${esc(g.items[0].s.icon || '')} ${esc(g.name)}</a>`).join('');

  content.innerHTML = sections.map(renderSection).join('');
  wire(content);
  lightbox();
  buildSearch(sections);
  spy();
  if (location.hash) setTimeout(() => goTo(location.hash.slice(1), false), 60);
}

// ---------- navigasi & scroll spy ----------
function goTo(slug, smooth = true) {
  const el = document.getElementById(slug);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  closeMenu();
}

function spy() {
  const links = [...document.querySelectorAll('[data-link]')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.toggle('on', a.dataset.link === e.target.id));
        const on = links.find((a) => a.dataset.link === e.target.id);
        on?.scrollIntoView({ block: 'nearest' });
      }
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('.sec').forEach((s) => io.observe(s));
}

const bar = $('#progress');
const toTop = $('#toTop');
addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  bar.style.transform = `scaleX(${p})`;
  toTop.classList.toggle('show', h.scrollTop > 700);
}, { passive: true });
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const slug = a.getAttribute('href').slice(1);
  if (!slug || slug === 'top') { closeMenu(); return; }
  if (document.getElementById(slug)) {
    e.preventDefault();
    history.pushState(null, '', '#' + slug);
    goTo(slug);
  }
});

// ---------- menu mobile ----------
const openMenu = () => document.body.classList.add('menu-open');
const closeMenu = () => document.body.classList.remove('menu-open');
$('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
$('#scrim').onclick = closeMenu;

// ---------- tema ----------
$('#themeBtn').onclick = () => {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('goda-theme', next); } catch {}
};

// ---------- pencarian ----------
function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

function buildSearch(sections) {
  const idx = sections.map((s) => ({ s, text: sectionText(s), n: norm(sectionText(s)) }));
  const q = $('#q'), box = $('#results');
  let sel = 0, hits = [];
  const paint = () => {
    box.querySelectorAll('.r').forEach((r, i) => r.classList.toggle('on', i === sel));
  };
  q.oninput = () => {
    const terms = norm(q.value.trim()).split(/\s+/).filter(Boolean);
    if (!terms.length) { box.hidden = true; return; }
    hits = idx.map((x) => {
      let score = 0;
      for (const t of terms) {
        if (!x.n.includes(t)) return null;
        score += (norm(x.s.title).includes(t) ? 10 : 0) + x.n.split(t).length;
      }
      const pos = x.n.indexOf(terms[0]);
      const a = Math.max(0, pos - 40);
      let snip = x.text.slice(a, pos + 90).replace(/\s+/g, ' ');
      snip = esc(snip);
      terms.forEach((t) => { snip = snip.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>'); });
      return { x, score, snip: (a ? '…' : '') + snip + '…' };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    sel = 0;
    box.innerHTML = hits.length
      ? hits.map((h) => `<a class="r" href="#${esc(h.x.s.slug)}"><b>${esc(h.x.s.icon || '')} ${esc(h.x.s.title)}</b><span>${h.snip}</span></a>`).join('')
      : `<div class="empty">Tidak ditemukan untuk “${esc(q.value)}”.<br>Coba kata lain, atau hubungi <a href="#kontak">Contact Person</a>.</div>`;
    box.hidden = false; paint();
  };
  q.onkeydown = (e) => {
    if (box.hidden) return;
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, hits.length - 1); paint(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
    if (e.key === 'Enter' && hits[sel]) { e.preventDefault(); pick(hits[sel].x.s.slug, q.value); }
    if (e.key === 'Escape') { box.hidden = true; q.blur(); }
  };
  box.onclick = (e) => {
    const r = e.target.closest('.r');
    if (!r) return;
    e.preventDefault(); e.stopPropagation();
    pick(r.getAttribute('href').slice(1), q.value);
  };
  const pick = (slug, term) => {
    box.hidden = true; q.blur();
    const el = document.getElementById(slug);
    // buka accordion yang mengandung kata kunci
    const t = norm(term.trim().split(/\s+/)[0] || '');
    el?.querySelectorAll('details').forEach((d) => { if (t && norm(d.textContent).includes(t)) d.open = true; });
    history.pushState(null, '', '#' + slug);
    goTo(slug);
  };
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.hidden = true; });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  });
}

loadGuide()
  .then(render)
  .catch((e) => {
    console.error(e);
    content.innerHTML = `<div class="callout t-danger"><h4>Gagal memuat panduan</h4><p>Periksa koneksi internet lalu muat ulang halaman.</p></div>`;
  });

addEventListener('popstate', () => location.hash && goTo(location.hash.slice(1)));
