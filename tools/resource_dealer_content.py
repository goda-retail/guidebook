"""Guidebook Distributor / Pelanggan (GODA Resource) -> public/resource-dealer/content.json
Jalankan: python3 tools/resource_dealer_content.py"""
import json, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = "system.goda-resource.cloud/admin"
S = []
def sec(slug, title, cat, icon, *blocks):
    S.append({"slug": slug, "title": title, "category": cat, "icon": icon, "roles": ["master_distributor"], "published": True, "sort_order": len(S) * 10 + 10, "blocks": list(blocks)})
T = lambda md, h=None: {"type": "text", "md": md, **({"heading": h} if h else {})}
F = lambda items, h=None: {"type": "features", "items": [{"icon": i, "title": t, "text": x} for i, t, x in items], **({"heading": h} if h else {})}
ST = lambda items, h=None: {"type": "steps", "items": [{"title": t, "text": x} for t, x in items], **({"heading": h} if h else {})}
TB = lambda head, rows, h=None, note=None: {"type": "table", "head": head, "rows": rows, **({"heading": h} if h else {}), **({"note": note} if note else {})}
C = lambda tone, title, md: {"type": "callout", "tone": tone, "title": title, "md": md}
STS = lambda items, h=None: {"type": "status", "items": [{"tone": a, "title": b, "text": c} for a, b, c in items], **({"heading": h} if h else {})}
Q = lambda items, h=None: {"type": "faq", "items": [{"q": a, "md": b} for a, b in items], **({"heading": h} if h else {})}
CL = lambda key, items, h=None: {"type": "checklist", "key": key, "items": items, **({"heading": h} if h else {})}

sec("tentang", "Selamat Datang, Distributor GODA", "Pengenalan", "🤝",
  T(f"Guidebook ini khusus untuk **Distributor / Pelanggan GODA**. Lewat **{URL}**, kamu bisa memantau toko-toko milikmu: data store, stok unit, penjualan, dan komisi, tanpa harus menanyakan satu per satu ke tim GODA."),
  F([("🏪", "Toko milikmu", "Data dan status setiap store di bawah dealer kamu."),
     ("📦", "Stok & penjualan", "Posisi stok per toko dan per tipe, serta riwayat Sell In / Sell Out."),
     ("💸", "Komisi", "Status komisi tiap unit terjual, sampai dicairkan ke rekening dealer."),
     ("🏅", "Grade toko", "Nilai grade toko yang menentukan besar komisi per unit.")], "Yang bisa kamu pantau"),
  C("info", "Data yang tampil", "Kamu hanya melihat data toko di bawah kode dealer kamu. Jika ada toko yang tidak muncul atau seharusnya bukan milikmu, hubungi AM/CM atau RM wilayahmu."),
)
sec("login", "Masuk & Ganti Password", "Pengenalan", "🔐",
  ST([("Buka alamat backend", f"Buka **{URL}** di Chrome (laptop atau HP)."),
      ("Isi email dan password", "Gunakan email dealer yang diberikan tim GODA, misalnya berformat kode dealer."),
      ("Klik Sign in", "Kamu masuk ke Dashboard."),
      ("Keluar setelah selesai", "Klik nama akun di kanan atas lalu **Sign out**, terutama di komputer bersama.")], "Cara login"),
  ST([("Buka Reset Password Saya", "Di menu **System Management**."),
      ("Isi password baru", "Gunakan password yang tidak dipakai di tempat lain, lalu simpan.")], "Ganti password"),
  C("warning", "Jaga akunmu", "Akun dealer menampilkan data komisi dan rekening. Jangan bagikan password ke pihak lain, termasuk staf toko."),
)
sec("navigasi", "Cara Memakai Tabel, Filter & Export", "Pengenalan", "🧭",
  F([("🔎", "Cari", "Kotak pencarian di atas tabel: ketik nama toko, kode store, atau serial number."),
     ("⚙️", "Filter", "Ikon corong untuk menyaring per toko, status, tipe unit, atau tanggal."),
     ("↕️", "Urutkan", "Klik judul kolom."),
     ("📄", "Per halaman", "Atur jumlah baris (5–50) di bawah tabel."),
     ("⬇️", "Export", "Unduh data sesuai filter (jika tombolnya tersedia di akunmu).")]),
)
sec("toko", "Data Toko Milikmu", "Toko", "🏪",
  T("Menu **Stores** menampilkan toko di bawah dealermu: kode store, nama, promotor, AM/CM, kota, area, grade, dan status aktif."),
  ST([("Cek data toko", "Pastikan nama, alamat, dan nomor PIC benar."),
      ("Cek status", "Toko **nonaktif** tidak bisa bertransaksi di aplikasi."),
      ("Minta perubahan", "Perubahan data toko (alamat, titik GPS, PIC) diajukan ke AM/CM atau RM. Dealer tidak mengubah data sendiri.")]),
  C("warning", "Titik GPS toko penting", "Sell Out divalidasi dengan lokasi toko. Jika titik GPS toko salah, komisi bisa **Tidak Valid**. Laporkan ke AM/CM bila toko sering mendapat komisi invalid karena jarak."),
)
sec("stok", "Stok Toko", "Stok & Penjualan", "📦",
  STS([("info", "Available From ERP", "Unit sudah dikirim dari gudang dan menunggu di-scan Sell In oleh toko."),
       ("ok", "In Stock", "Unit sudah diterima dan ada di toko."),
       ("warn", "Waiting Receive / Transfer Pending", "Sedang dipindah antar toko."),
       ("ok", "Sold Out", "Sudah terjual ke customer."),
       ("danger", "Deleted", "Dihapus dari stok toko (misalnya salah toko); bisa di-Sell In di toko lain di bawah dealer yang sama.")], "Arti status unit"),
  ST([("Ringkasan Stok Store", "Lihat jumlah unit per toko × tipe × status. Filter **Status = In Stock** untuk stok yang benar-benar ada."),
      ("Serial Unit", "Cari satu unit dengan serial number, QR, atau nomor baterai untuk melihat posisinya."),
      ("Cocokkan dengan fisik", "Lakukan cek stok rutin. Jika berbeda, minta toko memastikan semua unit sudah di-Sell In.")], "Cara mengecek"),
  C("tip", "Unit dikirim tapi belum masuk stok toko", "Jika status masih **Available From ERP**, artinya toko belum scan Sell In. Ingatkan toko untuk scan saat unit tiba."),
)
sec("transaksi", "Riwayat Sell In & Sell Out", "Stok & Penjualan", "🧾",
  TB(["Jenis", "Artinya"], [["Sell In", "Toko menerima unit"], ["Sell Out", "Unit terjual ke customer"], ["Deleted", "Stok dihapus dari toko"], ["Transfer / Receive", "Unit dipindah antar toko dan diterima"]]),
  T("Status transaksi: **Sukses**, **Waiting**, **Gagal**, **Dibatalkan**. Klik **View** untuk melihat unit di dalam transaksi."),
)
sec("komisi", "Alur Komisi sampai Cair", "Komisi", "🔁",
  ST([("Toko Sell Out di aplikasi", "Sistem membuat komisi sesuai tipe unit dan **grade toko**."),
      ("Validasi otomatis", "Komisi menjadi **Valid** atau **Tidak Valid** (misalnya lokasi scan terlalu jauh dari toko atau lampiran kurang)."),
      ("Toko mengajukan pencairan", "Dari aplikasi. Komisi tidak valid bisa diajukan **Review Komisi Invalid**."),
      ("Review tim GODA", "Pengajuan disetujui atau ditolak."),
      ("Transfer", "Komisi dicairkan ke **rekening utama dealer**.")]),
  STS([("ok", "Valid", "Siap diajukan."), ("danger", "Tidak Valid", "Gagal validasi, bisa diajukan review."),
       ("warn", "Sedang Diajukan", "Menunggu review."), ("ok", "Disetujui", "Menunggu transfer."),
       ("danger", "Ditolak", "Tidak dibayar; cek alasannya."), ("ok", "Selesai Dicairkan", "Sudah ditransfer.")], "Status komisi"),
)
sec("laporan-komisi", "Membaca Laporan Komisi", "Komisi", "📑",
  T("**Commission Report** menampilkan komisi per unit: toko, tipe unit, serial, nomor Sell Out, nominal, status, **Jarak GPS**, tanggal earned, dan tanggal cair."),
  CL("cl-dealer-komisi", ["Komisi Valid sudah diajukan oleh toko", "Tidak ada komisi Tidak Valid yang dibiarkan tanpa review", "Rekening utama dealer aktif dan benar", "Komisi Disetujui sudah masuk ke rekening"], "Cek rutin tiap minggu"),
  C("tip", "Banyak komisi invalid karena jarak?", "Lihat kolom **Jarak GPS**. Jika jaraknya hampir selalu besar di satu toko, kemungkinan titik GPS toko salah. Laporkan ke AM/CM."),
)
sec("rekening", "Rekening Dealer", "Komisi", "🏦",
  T("Komisi hanya ditransfer ke rekening yang terdaftar sebagai **Rekening Utama** dan **Aktif**."),
  ST([("Cek rekening terdaftar", "Pastikan bank, nomor rekening, dan atas nama sesuai."),
      ("Ganti rekening", "Ajukan ke tim GODA melalui AM/CM atau RM. Siapkan buku tabungan atas nama dealer.")]),
  C("danger", "Data pribadi", "Jangan membagikan screenshot halaman rekening ke grup."),
)
sec("grade", "Grade Toko & Besar Komisi", "Grade", "🏅",
  T("Besar komisi per unit mengikuti **grade toko (A–D)**. Grade dihitung dari KPI: **Sales, Stock, Warehouse, Training, Event**."),
  T("Lihat nilai tiap periode di **Store Grade Report** (Grade KPI, nilai per indikator, dan nilai akhir)."),
  F([("📈", "Sales", "Capai target penjualan."), ("📦", "Stock", "Jaga stok sesuai standar."), ("🏬", "Warehouse", "Upload dokumentasi toko/gudang yang rapi."),
     ("🎓", "Training", "Ikuti training dan upload buktinya."), ("🎉", "Event", "Ikut event online/offline dan upload buktinya.")], "Cara menaikkan grade"),
)
sec("faq", "Pertanyaan Umum", "Bantuan", "❓",
  Q([("Ada toko saya yang tidak muncul", "Hubungi AM/CM atau RM wilayahmu untuk mengecek kode dealer di data toko."),
     ("Stok di sistem berbeda dengan fisik", "Pastikan toko scan Sell In setiap unit datang dan Sell Out setiap unit terjual. Unit salah toko bisa dihapus stoknya dari aplikasi lalu di-Sell In di toko yang benar."),
     ("Komisi belum cair", "Cek status di Commission Report. **Valid** berarti toko belum mengajukan; **Sedang Diajukan** sedang direview; **Disetujui** menunggu transfer."),
     ("Lupa password", "Klik **Forgot password?** di halaman login, atau hubungi tim GODA.")]),
)
meta = {"title": "Distributor GODA", "kicker": "Guidebook · Distributor / Pelanggan", "tagline": "Panduan memantau toko, stok, dan komisi di GODA Resource",
        "intro": f"Cara memakai **{URL}** untuk dealer: cek toko, stok, penjualan, komisi, dan grade.",
        "footer": "GODA · Safer Smart EV — Retail Department", "roles": [{"id": "master_distributor", "label": "Distributor / Pelanggan", "icon": "🏢", "desc": "Dealer: memantau store, stok, dan komisi miliknya."}], "single": True}
out = {"meta": meta, "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "sections": S}
(ROOT / "public/resource-dealer/content.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(len(S), "sections")
