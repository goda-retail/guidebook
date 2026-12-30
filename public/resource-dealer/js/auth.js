// Login Guidebook GODA Resource lewat Supabase Auth (REST, tanpa library tambahan).
const CFG = window.GUIDE_CONFIG || {};
const GUIDE = CFG.guide || 'dealer';
const KEY = 'goda-dealer-session';
export const authOn = () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const base = () => CFG.supabaseUrl.replace(/\/$/, '');

let ses = null;
try { ses = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
const save = (s) => { ses = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {} };

async function token(grant, body) {
  const r = await fetch(`${base()}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || 'Login gagal');
  save({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user?.email });
  return ses;
}
export const signIn = (email, password) => token('password', { email: email.trim().toLowerCase(), password });
export function signOut() {
  if (ses) fetch(`${base()}/auth/v1/logout`, { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${ses.access}` } }).catch(() => {});
  save(null);
}
export const hasSession = () => !!ses;
export const sessionEmail = () => ses?.email || '';
async function access() {
  if (!ses) throw new Error('NOAUTH');
  if (Date.now() > ses.exp) { try { await token('refresh_token', { refresh_token: ses.refresh }); } catch { save(null); throw new Error('NOAUTH'); } }
  return ses.access;
}
async function api(path, opt = {}) {
  const r = await fetch(`${base()}/rest/v1/${path}`, { ...opt, headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${await access()}`, 'Content-Type': 'application/json', ...(opt.headers || {}) } });
  if (r.status === 401) { save(null); throw new Error('NOAUTH'); }
  if (!r.ok) throw new Error('API ' + r.status);
  return r.json();
}
// Ambil role akun + isi guidebook yang boleh dibaca (disaring oleh RLS di server).
export async function loadLocked() {
  const role = await api('rpc/res_my_role', { method: 'POST', body: '{}' });
  if (!role) throw new Error('NOTALLOWED');
  const [rows, meta] = await Promise.all([api(`res_sections?select=slug,sort_order,roles,data,updated_at&guide=eq.${GUIDE}&order=sort_order.asc`), api(`res_meta?select=data&guide=eq.${GUIDE}`)]);
  if (!rows.length) throw new Error('NOTALLOWED'); // role ini tidak punya akses ke guidebook ini
  const sections = rows.map((r) => ({ slug: r.slug, sort_order: r.sort_order, roles: r.roles, ...r.data }));
  const updated_at = rows.map((r) => r.updated_at).sort().pop();
  return { meta: meta[0]?.data || {}, sections, updated_at, myRole: role };
}
