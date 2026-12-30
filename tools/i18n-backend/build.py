"""Buat content.en.json & content.zh.json untuk public/backend-internal dan public/backend-dealer.
Terjemahan: tools/i18n-backend/<lang>.json = {teks Indonesia: terjemahan}. Teks yang tidak ada di kamus tetap Indonesia.
Jalankan setelah tools/resource_content.py / tools/resource_dealer_content.py:  python3 tools/i18n-backend/build.py"""
import json, copy, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
KEYS = {'title','category','md','text','q','caption','label','heading','kicker','tagline','intro','footer','desc','note'}
SKIP = {'roles','slug','type','tone','icon','id','style','variant','key','image','src'}
def tr(v, D, miss):
    if isinstance(v, dict):
        for k, x in list(v.items()):
            if k in SKIP and not (k == 'roles' and isinstance(x, list) and x and isinstance(x[0], dict)): continue
            if isinstance(x, str):
                if k in KEYS: v[k] = look(x, D, miss)
            else: tr(x, D, miss)
    elif isinstance(v, list):
        for i, x in enumerate(v):
            if isinstance(x, str): v[i] = look(x, D, miss)
            else: tr(x, D, miss)
def look(s, D, miss):
    if s in D: return D[s]
    miss.add(s); return s
for L in ('en', 'zh'):
    D = json.loads((ROOT / f'tools/i18n-backend/{L}.json').read_text())
    for d in ('backend-internal', 'backend-dealer'):
        c = json.loads((ROOT / f'public/{d}/content.json').read_text()); o = copy.deepcopy(c); miss = set()
        tr(o, D, miss)
        (ROOT / f'public/{d}/content.{L}.json').write_text(json.dumps(o, ensure_ascii=False, indent=1))
        print(L, d, 'tetap Indonesia/asli:', len(miss))
