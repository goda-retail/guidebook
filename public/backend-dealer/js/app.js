import { renderSection, sectionText, wire, lightbox, esc, md } from './render.js?v=20261230d';
import { loadGuide } from './data.js?v=20261230d';
import { t, lang, LANGS, setLang, applyStatic } from './i18n.js?v=20261230d';
applyStatic();
import { authOn, hasSession, signIn, signOut, loadLocked, sessionEmail } from './auth.js?v=20261230d';

const $ = (s) => document.querySelector(s);
const content = $('#content');

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString(t('locale'), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

function render(data) {
  const { meta = {}, sections } = data;
  document.title = `Guidebook ${meta.title || 'GODA Resource'}`;
  $('#kicker').textContent = meta.kicker || 'Handbook';
  $('#heroTitle').textContent = meta.title || 'GODA Resource';
  $('#tagline').textContent = meta.tagline || '';
  $('#intro').innerHTML = md(meta.intro || '');
  $('#footer').textContent = meta.footer || 'GODA';
  $('#updated').textContent = (t('note') ? t('note') + ' · ' : '') + (data.updated_at ? `${t('updated')} ${fmtDate(data.updated_at)}` : '');

  ALLDATA = data;
  ROLES = meta.roles || [];
  if (data.myRole) {
    MYROLE = data.myRole;
    if (!['super_admin', 'master_admin'].includes(MYROLE)) { ROLES = ROLES.filter((x) => x.id === MYROLE); role = MYROLE; }
    else if (!ROLES.some((x) => x.id === role)) role = 'all';
  }
  roleUI();
  paint();
}

function paint() {
  const all = ALLDATA.sections;
  const r = ROLES.find((x) => x.id === role);
  const sections = r ? all.filter((s) => !s.roles || s.roles.includes(role)) : all;
  document.body.dataset.role = r ? role : 'all';
  // daftar isi per kategori
  const cats = [];
  sections.forEach((s, i) => {
    const c = s.category || t('other');
    let g = cats.find((x) => x.name === c);
    if (!g) cats.push((g = { name: c, items: [] }));
    g.items.push({ s, i });
  });
  $('#toc').innerHTML = `<div class="toc-title">${esc(t('toc'))}</div>` + cats.map((g) => `
    <div class="toc-group"><div class="toc-cat">${esc(g.name)}</div>
    ${g.items.map(({ s, i }) => `<a href="#${esc(s.slug)}" data-link="${esc(s.slug)}"><span class="ti">${esc(s.icon || '•')}</span><span>${esc(s.title)}</span><em>${String(i + 1).padStart(2, '0')}</em></a>`).join('')}
    </div>`).join('');

  $('#chips').innerHTML = cats.map((g) => `<a class="chip" href="#${esc(g.items[0].s.slug)}">${esc(g.items[0].s.icon || '')} ${esc(g.name)}</a>`).join('');

  for (const k in sectionsById) delete sectionsById[k];
  sections.forEach((s) => (sectionsById[s.slug] = s));
  content.innerHTML = (r ? `<div class="role-banner"><span>${esc(r.icon)}</span><div><b>${esc(t('guideFor'))} ${esc(r.label)}</b><small>${esc(t('shown')(sections.length, all.length))} ${esc(r.desc)}</small></div>${ROLES.length > 1 ? `<button type="button" data-role-pick="all">${esc(t('showAll'))}</button>` : ''}</div>` : '') + sections.map(renderSection).join('');
  if (!r) content.querySelectorAll('.sec').forEach((el) => {
    const s = sectionsById[el.id];
    if (!s?.roles || s.roles.length >= ROLES.length) return;
    el.querySelector('.sec-head').insertAdjacentHTML('afterend', `<div class="sec-roles">${s.roles.map((id) => ROLES.find((x) => x.id === id)).filter(Boolean).map((x) => `<span>${esc(x.icon)} ${esc(x.label)}</span>`).join('')}</div>`);
  });
  wire(content);
  lightbox();
  buildSearch(sections);
  spy();
  if (location.hash) setTimeout(() => goTo(location.hash.slice(1), false), 60);
}

// ---------- pilihan role ----------
let ALLDATA = null, ROLES = [], MYROLE = null;
let role = (() => { try { return new URLSearchParams(location.search).get('role') || localStorage.getItem('goda-dealer-role') || 'all'; } catch { return 'all'; } })();
function roleUI() {
  const sel = $('#roleSel');
  sel.innerHTML = (ROLES.length > 1 ? `<option value="all">🌐 ${esc(t('allRoles'))}</option>` : '') + ROLES.map((x) => `<option value="${esc(x.id)}">${esc(x.icon)} ${esc(x.label)}</option>`).join('');
  sel.onchange = () => setRole(sel.value);
  markRole();
}
function markRole() {
  const r = ROLES.find((x) => x.id === role);
  $('#roleSel').value = r ? role : 'all';
  $('#roleNote').textContent = (MYROLE ? `Masuk sebagai ${sessionEmail()}. ` : '') + (r ? r.desc : t('roleHint'));
  $('#roleSel').disabled = ROLES.length < 2;
}
function setRole(id) {
  role = id;
  try { localStorage.setItem('goda-dealer-role', id); } catch {}
  const u = new URL(location.href);
  if (id === 'all') u.searchParams.delete('role'); else u.searchParams.set('role', id);
  history.replaceState(null, '', u.pathname + u.search);
  markRole();
  paint();
  scrollTo({ top: 0, behavior: 'smooth' });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-role-pick]');
  if (b) { e.preventDefault(); setRole(b.dataset.rolePick); }
});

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
        if (!document.body.classList.contains('menu-open')) on?.scrollIntoView({ block: 'nearest' });
        const s = sectionsById[e.target.id];
        if (s) $('#curSec').innerHTML = `<span>${esc(s.icon || '')}</span>${esc(s.title)}`;
      }
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('.sec').forEach((s) => io.observe(s));
}

const sectionsById = {};
const bar = $('#progress');
const toTop = $('#toTop');
addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  bar.style.transform = `scaleX(${p})`;
  toTop.classList.toggle('show', h.scrollTop > 700);
  const heroH = $('#top').offsetHeight - 40;
  document.body.classList.toggle('scrolled', h.scrollTop > heroH);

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
const openMenu = () => { closeSearch(); document.body.classList.add('menu-open'); document.querySelector('.toc a.on')?.scrollIntoView({ block: 'center' }); };
const closeMenu = () => document.body.classList.remove('menu-open');
$('#menuBtn').onclick = () => (document.body.classList.contains('menu-open') ? closeMenu() : openMenu());
$('#scrim').onclick = () => { closeMenu(); closeSearch(); };

// ---------- pencarian layar penuh (HP) ----------
const isMobile = () => matchMedia('(max-width: 760px)').matches;
function openSearch() {
  closeMenu();
  document.body.classList.add('search-open');
  setTimeout(() => $('#q').focus(), 50);
}
function closeSearch() {
  if (!document.body.classList.contains('search-open')) return;
  document.body.classList.remove('search-open');
  $('#results').hidden = true;
  $('#q').blur();
}
$('#searchClose').onclick = closeSearch;

// ---------- navigasi bawah (HP) ----------
$('#bnav').addEventListener('click', (e) => {
  const b = e.target.closest('[data-nav]'); if (!b) return;
  const k = b.dataset.nav;
  if (k === 'home') { closeMenu(); closeSearch(); history.pushState(null, '', location.pathname); scrollTo({ top: 0, behavior: 'smooth' }); }
  if (k === 'toc') document.body.classList.contains('menu-open') ? closeMenu() : openMenu();
  if (k === 'search') document.body.classList.contains('search-open') ? closeSearch() : openSearch();
  if (k === 'help') { closeMenu(); closeSearch(); scrollTo({ top: 0, behavior: 'smooth' }); }
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); closeSearch(); } });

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
      : `<div class="empty">${esc(t('notFound'))} “${esc(q.value)}”.<br>${esc(t('tryOther'))}</div>`;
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
    box.hidden = true; q.blur(); closeSearch();
    const el = document.getElementById(slug);
    // buka accordion yang mengandung kata kunci
    const t = norm(term.trim().split(/\s+/)[0] || '');
    el?.querySelectorAll('details').forEach((d) => { if (t && norm(d.textContent).includes(t)) d.open = true; });
    history.pushState(null, '', '#' + slug);
    goTo(slug);
  };
  document.addEventListener('click', (e) => { if (!e.target.closest('.search') && !e.target.closest('.bnav')) box.hidden = true; });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  });
}

// ---------- bahasa ----------
const langBtn = $('#langBtn'), langMenu = $('#langMenu');
langBtn.querySelector('span').textContent = LANGS.find((l) => l.code === lang).short;
langMenu.innerHTML = LANGS.map((l) => `<button type="button" role="menuitemradio" aria-checked="${l.code === lang}" data-lang="${l.code}"><b>${l.short}</b>${esc(l.name)}${l.code === lang ? '<i>✓</i>' : ''}</button>`).join('');
langBtn.onclick = (e) => { e.stopPropagation(); const open = langMenu.hidden; langMenu.hidden = !open; langBtn.setAttribute('aria-expanded', open); };
langMenu.onclick = (e) => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); };
document.addEventListener('click', (e) => { if (!e.target.closest('.lang')) { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); } });

// ---------- login ----------
const gate = $('#gate');
function showGate(msg = '') { gate.hidden = false; document.body.classList.add('locked'); $('#lgErr').textContent = msg; setTimeout(() => $('#lgEmail').focus(), 50); }
function fail(e) {
  console.error(e);
  if (e.message === 'NOAUTH') return showGate();
  if (e.message === 'NOTALLOWED') { signOut(); return showGate('Akun ini tidak punya akses ke guidebook. Hanya email terdaftar dengan role yang diizinkan dan status aktif.'); }
  content.innerHTML = `<div class="callout t-danger"><h4>${esc(t('loadFail'))}</h4><p>${esc(t('loadFailMsg'))}</p></div>`;
}
function start() {
  if (!authOn()) return loadGuide(lang).then(render).catch(fail); // mode pratinjau (tanpa login)
  if (!hasSession()) return showGate();
  return loadLocked().then((d) => { gate.hidden = true; document.body.classList.remove('locked'); $('#logoutBtn').hidden = false; render(d); }).catch(fail);
}
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#lgBtn'); btn.disabled = true; btn.textContent = 'Memeriksa…'; $('#lgErr').textContent = '';
  try { await signIn($('#lgEmail').value, $('#lgPass').value); $('#lgPass').value = ''; await start(); }
  catch (err) { $('#lgErr').textContent = /invalid/i.test(err.message) ? 'Email atau password salah.' : err.message; }
  finally { btn.disabled = false; btn.textContent = 'Masuk'; }
});
$('#logoutBtn').onclick = () => { signOut(); location.replace(location.pathname); };
start();

addEventListener('popstate', () => location.hash && goTo(location.hash.slice(1)));
