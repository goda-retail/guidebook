// Pilihan bahasa: Indonesia (default), English, 中文.
// Isi panduan versi EN/ZH ada di content.en.json & content.zh.json (dibuat oleh tools/i18n-backend/build.py).
export const LANGS = [
  { code: 'id', name: 'Bahasa Indonesia', short: 'ID' },
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'zh', name: '中文', short: '中文' },
];
const DICT = {
  id: {
    toc: 'Daftar Isi', openToc: 'Buka daftar isi', search: 'Cari', searchPh: 'Cari panduan… (mis. komisi, stok, GPS)', closeSearch: 'Tutup pencarian',
    theme: 'Ganti tema terang/gelap', lang: 'Pilih bahasa', toTop: 'Kembali ke atas', mainNav: 'Navigasi utama',
    navHome: 'Beranda', navToc: 'Daftar Isi', navSearch: 'Cari', navRole: 'Role', navTop: 'Atas',
    updated: 'Terakhir diperbarui', notFound: 'Tidak ditemukan untuk', tryOther: 'Coba kata lain.',
    loadFail: 'Gagal memuat panduan', loadFailMsg: 'Periksa koneksi internet lalu muat ulang halaman.',
    copy: 'Salin', copied: 'Tersalin ✓', copyFail: 'Gagal, salin manual', copyAria: 'Salin format',
    prev: 'Sebelumnya', next: 'Berikutnya', zoom: 'Perbesar gambar', close: 'Tutup', anchor: 'Link ke bagian ini',
    good: '✓ Benar', bad: '✕ Salah', call: 'Telepon', done: 'selesai', reset: 'Reset', other: 'Lainnya', locale: 'id-ID',
    rolePick: 'Tampilkan panduan untuk role:', allRoles: 'Semua role', roleHint: 'Pilih role akunmu untuk menyaring panduan.',
    guideFor: 'Panduan untuk', shown: (n, a) => `${n} dari ${a} bagian ditampilkan.`, showAll: 'Tampilkan semua', note: '',
  },
  en: {
    toc: 'Contents', openToc: 'Open contents', search: 'Search', searchPh: 'Search the guide… (e.g. commission, stock, GPS)', closeSearch: 'Close search',
    theme: 'Toggle light/dark theme', lang: 'Choose language', toTop: 'Back to top', mainNav: 'Main navigation',
    navHome: 'Home', navToc: 'Contents', navSearch: 'Search', navRole: 'Role', navTop: 'Top',
    updated: 'Last updated', notFound: 'Nothing found for', tryOther: 'Try another word.',
    loadFail: 'Could not load the guide', loadFailMsg: 'Check your internet connection and reload the page.',
    copy: 'Copy', copied: 'Copied ✓', copyFail: 'Failed, copy manually', copyAria: 'Copy format',
    prev: 'Previous', next: 'Next', zoom: 'Enlarge image', close: 'Close', anchor: 'Link to this section',
    good: '✓ Correct', bad: '✕ Wrong', call: 'Call', done: 'done', reset: 'Reset', other: 'Other', locale: 'en-GB',
    rolePick: 'Show the guide for role:', allRoles: 'All roles', roleHint: 'Choose your account role to filter the guide.',
    guideFor: 'Guide for', shown: (n, a) => `${n} of ${a} sections shown.`, showAll: 'Show all',
    note: 'Menu names and buttons stay as they appear in the system (mostly English/Indonesian).',
  },
  zh: {
    toc: '目录', openToc: '打开目录', search: '搜索', searchPh: '搜索手册…（如：佣金、库存、GPS）', closeSearch: '关闭搜索',
    theme: '切换浅色/深色主题', lang: '选择语言', toTop: '返回顶部', mainNav: '主导航',
    navHome: '首页', navToc: '目录', navSearch: '搜索', navRole: '角色', navTop: '顶部',
    updated: '最后更新', notFound: '未找到', tryOther: '请换个关键词。',
    loadFail: '手册加载失败', loadFailMsg: '请检查网络连接后刷新页面。',
    copy: '复制', copied: '已复制 ✓', copyFail: '复制失败，请手动复制', copyAria: '复制格式',
    prev: '上一张', next: '下一张', zoom: '放大图片', close: '关闭', anchor: '链接到此部分',
    good: '✓ 正确', bad: '✕ 错误', call: '电话', done: '已完成', reset: '重置', other: '其他', locale: 'zh-CN',
    rolePick: '显示以下角色的指南：', allRoles: '全部角色', roleHint: '选择你的账号角色以筛选指南。',
    guideFor: '指南：', shown: (n, a) => `显示 ${a} 个部分中的 ${n} 个。`, showAll: '显示全部',
    note: '菜单名称和按钮保留系统中的原文（多为英语/印尼语）。',
  },
};
function detect() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && DICT[q]) { localStorage.setItem('goda-lang', q); return q; }
    const s = localStorage.getItem('goda-lang');
    if (s && DICT[s]) return s;
  } catch {}
  return 'id';
}
export const lang = detect();
export const t = (k) => (DICT[lang] && DICT[lang][k] != null ? DICT[lang][k] : DICT.id[k] ?? k);
export function setLang(code) {
  if (!DICT[code] || code === lang) return;
  try { localStorage.setItem('goda-lang', code); } catch {}
  const u = new URL(location.href);
  if (code === 'id') u.searchParams.delete('lang'); else u.searchParams.set('lang', code);
  location.replace(u.toString());
}
export function applyStatic(root = document) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}
