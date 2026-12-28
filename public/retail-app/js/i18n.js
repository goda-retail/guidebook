// Pilihan bahasa: Indonesia (default), English, 中文. Teks antarmuka ada di sini;
// isi panduan versi EN/ZH ada di content.en.json & content.zh.json.
export const LANGS = [
  { code: 'id', name: 'Bahasa Indonesia', short: 'ID' },
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'zh', name: '中文', short: '中文' },
];

const DICT = {
  id: {
    pageTitle: 'Guidebook GODA Mobile Apps', brand: 'Guidebook', toc: 'Daftar Isi', openToc: 'Buka daftar isi',
    search: 'Cari', searchPh: 'Cari panduan… (mis. banding, GPS, iOS)', closeSearch: 'Tutup pencarian',
    theme: 'Ganti tema terang/gelap', lang: 'Pilih bahasa', toTop: 'Kembali ke atas', mainNav: 'Navigasi utama',
    navHome: 'Beranda', navToc: 'Daftar Isi', navSearch: 'Cari', navHelp: 'Bantuan',
    updated: 'Terakhir diperbarui', notFound: 'Tidak ditemukan untuk', tryOther: 'Coba kata lain, atau hubungi',
    contact: 'Contact Person', loadFail: 'Gagal memuat panduan', loadFailMsg: 'Periksa koneksi internet lalu muat ulang halaman.',
    copy: 'Salin', copied: 'Tersalin ✓', copyFail: 'Gagal, salin manual', copyAria: 'Salin format',
    prev: 'Sebelumnya', next: 'Berikutnya', zoom: 'Perbesar gambar', close: 'Tutup', anchor: 'Link ke bagian ini',
    good: '✓ Benar', bad: '✕ Salah', call: 'Telepon', locale: 'id-ID', fallbackNote: '',
  },
  en: {
    pageTitle: 'GODA Mobile Apps Guidebook', brand: 'Guidebook', toc: 'Contents', openToc: 'Open contents',
    search: 'Search', searchPh: 'Search the guide… (e.g. appeal, GPS, iOS)', closeSearch: 'Close search',
    theme: 'Toggle light/dark theme', lang: 'Choose language', toTop: 'Back to top', mainNav: 'Main navigation',
    navHome: 'Home', navToc: 'Contents', navSearch: 'Search', navHelp: 'Help',
    updated: 'Last updated', notFound: 'Nothing found for', tryOther: 'Try another word, or contact the',
    contact: 'Contact Person', loadFail: 'Could not load the guide', loadFailMsg: 'Check your internet connection and reload the page.',
    copy: 'Copy', copied: 'Copied ✓', copyFail: 'Failed, copy manually', copyAria: 'Copy format',
    prev: 'Previous', next: 'Next', zoom: 'Enlarge image', close: 'Close', anchor: 'Link to this section',
    good: '✓ Correct', bad: '✕ Wrong', call: 'Call', locale: 'en-GB',
    fallbackNote: 'App screenshots and copy-paste formats stay in Indonesian, as used in the app.',
  },
  zh: {
    pageTitle: 'GODA Mobile Apps 使用手册', brand: '使用手册', toc: '目录', openToc: '打开目录',
    search: '搜索', searchPh: '搜索手册…（如：申诉、GPS、iOS）', closeSearch: '关闭搜索',
    theme: '切换浅色/深色主题', lang: '选择语言', toTop: '返回顶部', mainNav: '主导航',
    navHome: '首页', navToc: '目录', navSearch: '搜索', navHelp: '帮助',
    updated: '最后更新', notFound: '未找到', tryOther: '请换个关键词，或联系',
    contact: '联系人', loadFail: '手册加载失败', loadFailMsg: '请检查网络连接后刷新页面。',
    copy: '复制', copied: '已复制 ✓', copyFail: '复制失败，请手动复制', copyAria: '复制格式',
    prev: '上一张', next: '下一张', zoom: '放大图片', close: '关闭', anchor: '链接到此部分',
    good: '✓ 正确', bad: '✕ 错误', call: '电话', locale: 'zh-CN',
    fallbackNote: '应用截图和可复制的报告格式保留印尼语，与应用中一致。',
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
