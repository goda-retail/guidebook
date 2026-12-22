// Mengambil konten: Supabase (jika dikonfigurasi) → cache lokal → content.json bawaan.
const CFG = window.GUIDE_CONFIG || {};
const CACHE_KEY = 'goda-guide-cache-v1';

export const hasBackend = () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey);

async function fromSupabase() {
  const base = CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/';
  const h = { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}` };
  const [secR, metaR] = await Promise.all([
    fetch(base + 'guide_sections?select=*&published=eq.true&order=sort_order.asc', { headers: h }),
    fetch(base + 'guide_meta?select=data,updated_at&id=eq.1', { headers: h }),
  ]);
  if (!secR.ok) throw new Error('Supabase sections ' + secR.status);
  const sections = await secR.json();
  const metaRows = metaR.ok ? await metaR.json() : [];
  if (!sections.length) throw new Error('Database masih kosong');
  const stamps = sections.map((s) => s.updated_at).concat(metaRows.map((m) => m.updated_at)).filter(Boolean).sort();
  return { meta: metaRows[0]?.data || {}, sections, updated_at: stamps[stamps.length - 1], source: 'live' };
}

async function fromBundle() {
  const r = await fetch(new URL('../content.json', import.meta.url), { cache: 'no-cache' });
  const j = await r.json();
  j.sections = j.sections.filter((s) => s.published !== false).sort((a, b) => a.sort_order - b.sort_order);
  return { ...j, source: 'bundle' };
}

async function translate(d, lang) {
  if (!lang || lang === 'id') return d;
  try {
    const r = await fetch(new URL(`../content.${lang}.json`, import.meta.url), { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    const tr = await r.json();
    const bySlug = Object.fromEntries((tr.sections || []).map((s) => [s.slug, s]));
    return {
      ...d,
      meta: { ...d.meta, ...(tr.meta || {}) },
      sections: d.sections.map((s) => (bySlug[s.slug] ? { ...bySlug[s.slug], sort_order: s.sort_order, slug: s.slug } : s)),
      lang,
    };
  } catch (e) {
    console.warn('[guide] terjemahan tidak tersedia:', e.message);
    return d;
  }
}

export async function loadGuide(lang = 'id') {
  return translate(await loadBase(), lang);
}

async function loadBase() {
  if (hasBackend()) {
    try {
      const d = await fromSupabase();
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch {}
      return d;
    } catch (e) {
      console.warn('[guide] gagal memuat dari Supabase, pakai cadangan:', e.message);
      try {
        const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (c) return { ...c, source: 'cache' };
      } catch {}
    }
  }
  return fromBundle();
}
