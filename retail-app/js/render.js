import { t } from './i18n.js?v=20261222a';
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

const B = {
  text: (b) => `<div class="prose">${md(b.md)}</div>`,

  features: (b) => `<div class="features">${(b.items || []).map((f) => `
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

  status: (b, ctx) => `<div class="status-wrap${b.aside ? ' has-aside' : ''}">
      <ul class="status">${(b.items || []).map((s) => `
        <li class="t-${esc(s.tone || 'info')}"><span class="dot"></span><div><h4>${esc(s.title)}</h4><div class="prose sm">${md(s.text)}</div></div></li>`).join('')}</ul>
      ${b.aside ? `<div class="aside">${img(b.aside, '', '', `${ctx.slug}-${ctx.i}`)}</div>` : ''}</div>`,

  faq: (b, ctx) => `<div class="faq">${(b.items || []).map((f, n) => `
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
    else if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'type' && k !== 'style' && k !== 'tone' && k !== 'variant' && walk(x));
  };
  walk(s.blocks);
  return parts.join(' \n ');
}

// Interaksi: walkthrough + lightbox + tombol salin. Panggil setelah render.
export function wire(root = document) {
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
  lb.innerHTML = `<button class="lb-x" aria-label="${t('close')}">✕</button><button class="lb-p" aria-label="${t('prev')}">‹</button>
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
