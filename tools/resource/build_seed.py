"""Buat seed.sql (allowlist dari CSV export Users GODA Resource + isi guidebook).
python3 tools/resource/build_seed.py users.csv > /tmp/seed.sql   (JANGAN commit hasilnya: berisi email)"""
import csv, json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
KEEP = {"super_admin","super_spectator","master_admin","master_distributor","master_region","master_area"}
q = lambda s: "'" + str(s).replace("'", "''") + "'"
rows = [r for r in csv.DictReader(open(sys.argv[1], encoding="utf-8-sig")) if r["Role"] in KEEP]
print("begin;")
print("delete from public.res_allowlist;")
for r in rows:
    print(f"insert into public.res_allowlist(email,nama,role,aktif) values({q(r['Email'].strip().lower())},{q(r['Nama'].strip())},{q(r['Role'])},{'true' if r['Status']=='Aktif' else 'false'});")
print("delete from public.res_sections; delete from public.res_meta;")
for guide, folder in (("internal", "backend-internal"), ("dealer", "backend-dealer")):
    c = json.loads((ROOT / f"public/{folder}/content.json").read_text())
    for s in c["sections"]:
        d = {k: s[k] for k in ("title","category","icon","blocks")}
        print(f"insert into public.res_sections(guide,slug,sort_order,roles,data) values({q(guide)},{q(s['slug'])},{s['sort_order']},array[{','.join(q(x) for x in s['roles'])}]::text[],{q(json.dumps(d,ensure_ascii=False))}::jsonb);")
    print(f"insert into public.res_meta(guide,data) values({q(guide)},{q(json.dumps(c['meta'],ensure_ascii=False))}::jsonb);")
print("commit;")
print(f"-- {len(rows)} akun, {sum(r['Status']=='Aktif' for r in rows)} aktif", file=sys.stderr)
