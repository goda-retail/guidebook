"""Buat public/retail-app/content.en.json & public/retail-app/content.zh.json dari public/retail-app/content.json + terjemahan di tools/i18n/<lang>.json.
Kunci terjemahan = path teks di content.json, mis. "sections[2].blocks[0].items[1].text".
Jalankan: python3 tools/build_i18n.py   (cetak kunci yang belum diterjemahkan)"""
import json, re, copy, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
KEYS = {'title', 'category', 'md', 'text', 'q', 'caption', 'label', 'heading', 'area', 'kicker', 'tagline', 'intro', 'footer'}
base = json.loads((ROOT / "public/retail-app/content.json").read_text())

def flat(v, path='', out=None):
    out = {} if out is None else out
    if isinstance(v, dict):
        for k, x in v.items():
            p = f'{path}.{k}' if path else k
            if isinstance(x, str) and k in KEYS: out[p] = x
            else: flat(x, p, out)
    elif isinstance(v, list):
        for i, x in enumerate(v): flat(x, f'{path}[{i}]', out)
    return out

def setp(obj, path, val):
    parts = re.findall(r'[^.\[\]]+|\[\d+\]', path)
    for i, p in enumerate(parts):
        key = int(p[1:-1]) if p.startswith('[') else p
        if i == len(parts) - 1: obj[key] = val
        else: obj = obj[key]

src = flat(base)
for lang in ('en', 'zh'):
    tr = json.loads((ROOT / f'tools/i18n/{lang}.json').read_text())
    out = copy.deepcopy(base)
    missing = [k for k in src if k not in tr]
    for k, v in tr.items():
        if k in src: setp(out, k, v)
    (ROOT / f"public/retail-app/content.{lang}.json").write_text(json.dumps(out, ensure_ascii=False, indent=2))
    print(lang, 'ok', 'belum diterjemahkan:', missing or '-')
