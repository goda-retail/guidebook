"""Generator isi Guidebook GODA Resource (backend) -> public/backend-internal/content.json
Jalankan: python3 tools/resource_content.py
Setiap section punya `roles`: daftar id role yang melihat bagian itu ('*' = semua role)."""
import json, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent

ROLES = [
  {"id": "super_admin", "label": "Super Admin", "icon": "👑", "desc": "Akses penuh ke semua menu dan pengaturan sistem."},
  {"id": "master_admin", "label": "Master Admin", "icon": "🛠️", "desc": "Mengelola operasional harian: store, stok, komisi, profil toko, dan user."},
  {"id": "super_spectator", "label": "Super Spectator", "icon": "👁️", "desc": "Memantau dashboard dan laporan tanpa mengubah data."},
  {"id": "management", "label": "Management", "icon": "📊", "desc": "Memantau performa bisnis lewat Executive Monitoring."},
  {"id": "master_region", "label": "Master Region (RM)", "icon": "🗺️", "desc": "Memantau store, stok, komisi, dan grade di region yang dipegang."},
  {"id": "master_area", "label": "Master Area (AM / CM)", "icon": "📍", "desc": "Memantau dan membina store di area yang dipegang."},
  {"id": "master_distributor", "label": "Distributor / Pelanggan", "icon": "🏢", "desc": "Dealer: memantau store, stok, dan komisi miliknya."},
  {"id": "stock", "label": "Stock Admin", "icon": "📦", "desc": "Mengelola data serial unit, import ERP, dan stok store."},
  {"id": "finance", "label": "Finance", "icon": "💰", "desc": "Memproses pengajuan dan pencairan komisi."},
  {"id": "profile", "label": "Profile Admin", "icon": "🏅", "desc": "Mengelola dokumentasi toko, training, misi reward, dan grade."},
  {"id": "support", "label": "Support", "icon": "🤝", "desc": "Membantu toko: dokumentasi, materi, reset perangkat, dan pengumuman."},
  {"id": "store", "label": "Single Store", "icon": "🏪", "desc": "Akun toko. Pekerjaan harian dilakukan di GODA Mobile APP."},
]
KEEP = ["super_admin", "super_spectator", "master_admin", "master_region", "master_area"]  # Guidebook Internal; Distributor punya guidebook sendiri (Hazzen, 30 Des 2026)
ROLES = sorted([r for r in ROLES if r["id"] in KEEP], key=lambda r: KEEP.index(r["id"]))
ALL = [r["id"] for r in ROLES]
ADM = ["super_admin", "master_admin"]
MON = ADM + ["super_spectator", "management", "master_region", "master_area"]
FIELD = ["master_region", "master_area"]

S = []
def sec(slug, title, cat, icon, roles, *blocks):
    S.append({"slug": slug, "title": title, "category": cat, "icon": icon, "roles": roles, "published": True, "sort_order": len(S) * 10 + 10, "blocks": list(blocks)})
T = lambda md, h=None: {"type": "text", "md": md, **({"heading": h} if h else {})}
F = lambda items, h=None: {"type": "features", "items": [{"icon": i, "title": t, "text": x} for i, t, x in items], **({"heading": h} if h else {})}
ST = lambda items, h=None: {"type": "steps", "items": [{"title": t, "text": x} for t, x in items], **({"heading": h} if h else {})}
TB = lambda head, rows, h=None, note=None: {"type": "table", "head": head, "rows": rows, **({"heading": h} if h else {}), **({"note": note} if note else {})}
C = lambda tone, title, md: {"type": "callout", "tone": tone, "title": title, "md": md}
STS = lambda items, h=None: {"type": "status", "items": [{"tone": a, "title": b, "text": c} for a, b, c in items], **({"heading": h} if h else {})}
Q = lambda items, h=None: {"type": "faq", "items": [{"q": a, "md": b} for a, b in items], **({"heading": h} if h else {})}
CL = lambda key, items, h=None: {"type": "checklist", "key": key, "items": items, **({"heading": h} if h else {})}
URL = "system.goda-resource.cloud/admin"

# ================= PENGENALAN =================
sec("tentang", "Tentang GODA Resource", "Pengenalan", "📘", ["*"],
  T(f"**GODA Resource** adalah sistem backend (website admin) di **{URL}** yang menjadi pusat data GODA Mobile APP. Semua yang dilakukan toko di aplikasi, seperti Sell In, Sell Out, komisi, dokumentasi, dan grade, tercatat dan dikelola di sini."),
  F([("🏪", "Store Management", "Data store, dealer, dan penanggung jawab (RM, AM/CM, Promotor)."),
     ("📦", "Stock Management", "Serial unit, transaksi stok, ringkasan stok per store, tipe unit, dan import ERP."),
     ("📱", "Store App", "Reset password & perangkat toko, pengumuman, dan iklan popup di aplikasi."),
     ("📊", "Executive Monitoring", "Dashboard performa, stok & scan, komisi, grade, alert, dan kesehatan sistem."),
     ("💸", "Commission Management", "Rekening dealer, pengajuan, pencairan, dan laporan komisi."),
     ("🏅", "Profile Management", "Dokumentasi toko, training, misi reward, dan laporan grade.")], "Enam area utama"),
  C("info", "Menu mengikuti role akun", "Setiap akun hanya melihat menu dan data sesuai **role**-nya. Pilih role kamu di bagian atas halaman ini supaya panduan yang tampil hanya yang relevan."),
)
sec("login", "Masuk, Keluar & Ganti Password", "Pengenalan", "🔐", ["*"],
  ST([("Buka alamat backend", f"Buka **{URL}** di browser (Chrome disarankan, di laptop atau HP)."),
      ("Isi email dan password", "Masukkan **Email address** dan **Password** akun yang terdaftar. Centang **Remember me** hanya di perangkat pribadi."),
      ("Klik Sign in", "Setelah berhasil, kamu masuk ke **Dashboard** dengan sapaan nama akun."),
      ("Keluar", "Klik nama/avatar di kanan atas lalu pilih **Sign out**, terutama di komputer bersama.")], "Cara login"),
  ST([("Buka menu Reset Password Saya", "Ada di grup **System Management** di sidebar."),
      ("Isi password baru", "Ikuti petunjuk di form, lalu simpan."),
      ("Login ulang bila diminta", "Gunakan password baru untuk login berikutnya.")], "Ganti password sendiri"),
  Q([("Lupa password?", "Klik **Forgot password?** di halaman login dan ikuti instruksi di email. Jika email tidak masuk, hubungi Master Admin untuk direset lewat menu **Users**."),
     ("Akun tidak bisa login padahal password benar", "Kemungkinan akun **nonaktif**. Minta Master Admin mengecek kolom **Aktif** di menu **Users**."),
     ("Akun toko lupa password aplikasi", "Itu ditangani lewat **Reset Password Store** (khusus admin), bukan dari halaman login backend.")], "Kendala login"),
)
sec("navigasi", "Cara Memakai Tabel, Filter & Export", "Pengenalan", "🧭", ["*"],
  T("Hampir semua menu berbentuk **tabel**. Cara pakainya sama di semua halaman:"),
  F([("🔎", "Cari", "Kotak pencarian di kanan atas tabel mencari di kolom utama (nama, kode, serial)."),
     ("⚙️", "Filter", "Ikon corong membuka filter (status, store, tanggal, dll.). Jumlah filter aktif tampil sebagai angka."),
     ("↕️", "Urutkan", "Klik judul kolom untuk mengurutkan naik/turun."),
     ("📄", "Per halaman", "Atur jumlah baris (5/10/25/50) di bawah tabel. Pilihan ini tersimpan selama sesi."),
     ("⬇️", "Export", "Tombol **Export Data / Export Excel** mengunduh data sesuai filter yang sedang aktif."),
     ("👁️", "Aksi baris", "Tombol di ujung baris: **View**, **Edit**, **Detail**, **Approve/Reject**, dll.")]),
  C("tip", "Tips", "Pasang filter dulu sebelum export supaya file kecil dan cepat. Link halaman (URL) ikut menyimpan filter, jadi bisa dibagikan ke rekan dengan role yang sama."),
)
sec("role", "Role & Menu yang Bisa Diakses", "Pengenalan", "🧑‍💼", ["*"],
  T("Hak akses tiap role di GODA Resource. ✅ = bisa dipakai, 👁️ = hanya lihat, ❌ = tidak ada akses. Master Region dan Master Area hanya melihat toko di wilayahnya."),
  {"type": "table", "head": ["Menu"], "rows": [], "_matrix": True},
)
# ================= EXECUTIVE MONITORING =================
EM = "Executive Monitoring"
sec("management-dashboard", "Management Dashboard", EM, "📊", MON + ["finance", "profile"],
  T("Satu layar untuk memantau performa store, stok, Sell In, Sell Out, komisi, grade, dokumentasi, dan alert operasional."),
  ST([("Atur periode", "Isi **Dari Tanggal** dan **Sampai Tanggal** (default: bulan berjalan)."),
      ("Pilih filter", "Kombinasikan **Dealer, Area, Grade, Store, RM, AM/CM**, lalu klik **Terapkan Filter**. **Reset Filter** mengembalikan ke semua data."),
      ("Baca kartu ringkasan", "**Store Aktif**, **Stock in Store** (plus Waiting Receive), **Sell Out** (plus Sell In), dan **Avg Grade Progress**."),
      ("Cek Commission Overview", "Total **Komisi Valid** dan **Komisi Paid** pada periode."),
      ("Tindak lanjuti Operational Alerts", "Jumlah **Dokumentasi Pending**, **Device Reset Pending**, **Komisi Pending**, dan **Komisi Invalid**."),
      ("Lihat ranking", "**Top Store Performance** (Sell Out terbanyak, tombol **Detail**) dan **Area Performance** per area.")], "Cara membaca"),
  C("tip", "Pintasan", "Tombol di bawah filter membuka dashboard turunan: Stock & Scan, Commission & Finance, Profile Grade & Reward, Export Reports, Alert Center, dan Production Health. **Export Excel** mengunduh ringkasan sesuai filter."),
)
sec("stock-scan-monitoring", "Stock & Scan Monitoring", EM, "📡", MON + ["stock"],
  T("Memantau posisi stok per tipe unit dan aktivitas scan per store."),
  TB(["Bagian", "Kolom", "Gunanya"],
     [["Per tipe unit", "Total, Available ERP, In Stock, Waiting, Sold Out, Deleted", "Melihat tipe yang menumpuk atau habis"],
      ["Per store", "Total Scan, Sell In, Sell Out, Deleted, Transfer, Receive", "Melihat store yang aktif/pasif melakukan scan"]]),
  C("info", "Catatan", "Angka di dashboard menghitung **store aktif** saja. Tabel Serial Unit dan Ringkasan Stok ikut menghitung store nonaktif, jadi angkanya bisa sedikit berbeda."),
)
sec("commission-finance", "Commission & Finance Monitoring", EM, "💹", MON + ["finance"],
  T("Ringkasan komisi per store: berapa yang sudah valid tapi belum diajukan, yang sedang diproses, sampai yang sudah dibayar."),
  TB(["Kolom", "Arti"],
     [["Valid Unsubmitted", "Komisi valid yang belum diajukan pencairannya oleh toko"],
      ["Pending", "Sudah diajukan, menunggu review"],
      ["Approved", "Disetujui, menunggu dibayar"],
      ["Paid", "Sudah dicairkan"],
      ["Total Payable", "Total yang masih harus dibayar"],
      ["Bank", "Rekening dealer yang terdaftar (kosong = belum ada rekening)"]]),
  C("warning", "Perhatikan", "Store dengan komisi valid besar tapi **Bank** kosong perlu diingatkan untuk mendaftarkan rekening di **Dealer Bank Accounts**."),
)
sec("profile-grade-reward", "Profile, Grade & Reward Monitoring", EM, "🏆", MON + ["profile"],
  T("Melihat grade KPI dan progress tiap store aktif: total poin, performance score, dan nilai per indikator **Sales, Stock, Warehouse, Training, Event**."),
  ST([("Urutkan atau cari store", "Gunakan kolom **Store** atau pencarian."),
      ("Lihat progress", "Kolom **Progress** dan **Total Point** menunjukkan seberapa dekat store ke grade berikutnya."),
      ("Klik Detail", "Melihat rincian poin per indikator untuk pembinaan store.")]),
  C("tip", "Grade yang dipakai", "Untuk laporan, pakai **grade KPI** dari halaman ini. Kolom Grade di menu **Stores** adalah grade awal dan belum tentu sama."),
)
sec("export-reports", "Export Reports", EM, "⬇️", MON,
  T("Tombol **Export Reports** di Management Dashboard mengunduh laporan monitoring (performa store, stok & scan, komisi, grade) dalam bentuk Excel."),
  ST([("Atur periode dan filter dulu", "Laporan mengikuti periode dan filter (Dealer, Area, Grade, Store, RM, AM/CM) yang sedang aktif."),
      ("Klik Export Reports / Export Excel", "File terunduh ke perangkat."),
      ("Gunakan seperlunya", "Data yang terunduh hanya untuk keperluan kerja dan tidak dibagikan ke luar.")]),
)
sec("alert-center", "Alert Center", EM, "🚨", MON,
  T("Daftar masalah operasional yang terdeteksi otomatis, misalnya komisi invalid menumpuk atau dokumentasi lama tidak direview."),
  STS([("info", "Info", "Informasi, tidak mendesak."), ("warn", "Warning", "Perlu dicek dalam waktu dekat."),
       ("danger", "Danger", "Perlu ditindaklanjuti hari ini."), ("danger", "Critical", "Segera ditangani dan dieskalasi.")], "Tingkat severity"),
  ST([("Open", "Klik **Open** untuk melihat detail dan data terkait."),
      ("Acknowledge", "Tandai bahwa alert sudah dilihat dan sedang ditangani. Nama kamu tercatat di **Ack By**."),
      ("Resolve", "Setelah masalah beres, klik **Resolve** (tercatat di **Resolved By**)."),
      ("Dismiss", "Hanya untuk alert yang memang bukan masalah.")], "Alur penanganan"),
  T("Filter tersedia untuk **Status** (Open, Acknowledged, Resolved, Dismissed), **Severity**, **Module** (Stock & Scan, Commission & Finance, Profile Grade & Reward, Management), dan **Store**."),
)
sec("production-health", "Production Health", EM, "🩺", ADM + ["super_spectator", "management"],
  T("Hasil pengecekan otomatis kesehatan sistem per modul: **Status**, **Check**, **Message**, **Count**, dan **Checked At**. Jika ada status merah yang tidak hilang setelah dicek ulang, laporkan ke tim developer beserta screenshot.")
)

# ================= STORE MANAGEMENT =================
SM = "Store Management"
sec("stores", "Stores", SM, "🏪", ADM + FIELD + ["master_distributor", "super_spectator", "support"],
  T("Data induk semua store: kode, nama, dealer, promotor, AM/CM, lokasi, grade, dan status."),
  ST([("Klik Tambah Store", "Hanya role admin."),
      ("Informasi Utama Store", "**Kode Store** (format seperti GD12-240011), **Nama Store**, Go Live Date, Tipe Store, **Grade Store**, Performance Score, dan status Aktif."),
      ("Data Dealer & Penanggung Jawab", "Dealer Code/Name/Email/Phone, Dealer Code Tambahan (opsional), **RM Name**, **AM/CM Name**, Nama Promotor, PIC Name & Phone."),
      ("Kontak & Alamat", "Phone, Email, Area, Province, City, District, Village, Address."),
      ("Lokasi GPS Store", "**Latitude**, **Longitude**, dan **Radius Validasi GPS**. Ini dipakai untuk memvalidasi Sell Out: scan di luar radius membuat komisi invalid."),
      ("Ukuran Area Store", "Lebar, Panjang, dan Luas Area."),
      ("Simpan", "Klik **Create** atau **Save changes**.")], "Menambah atau mengubah store"),
  C("warning", "Titik GPS harus akurat", "Koordinat yang salah membuat semua Sell Out toko itu tercatat jauh dari lokasi, sehingga komisinya **Tidak Valid**. Ambil koordinat langsung di depan toko."),
  T("**Filter** tersedia untuk Kode Store, Nama Store, Dealer Code, Dealer, Promotor, RM, AM/CM, City, Area, Province, Grade, dan Status. **Export Data** mengunduh daftar sesuai filter."),
)
sec("dealers", "Dealers", SM, "🏢", ADM + ["super_spectator"],
  T("Daftar dealer/distributor beserta jumlah store yang terhubung."),
  ST([("New Dealer", "Isi **Dealer Code**, **Dealer Name**, Email, Phone, Alamat, dan status **Aktif**."),
      ("Hubungkan store", "Store terhubung ke dealer lewat isian Dealer Code di menu **Stores**.")]),
)
sec("penanggung-jawab", "Penanggung Jawab (RM, AM/CM, Promotor)", SM, "👥", ADM,
  T("Daftar orang yang bertanggung jawab atas store, dengan posisi **RM**, **AM / CM**, atau **Promotor**."),
  ST([("New Penanggung Jawab", "Isi **Nama** dan **Position**."),
      ("Reassign Toko", "Klik **Reassign Toko** di baris orangnya untuk memindahkan atau menambah toko yang dipegang. Kolom **Toko Terhubung** menunjukkan jumlahnya.")]),
  C("tip", "Saat ada rotasi wilayah", "Gunakan **Reassign Toko** agar dashboard RM/AM langsung mengikuti wilayah baru, lalu nonaktifkan orang yang sudah tidak bertugas."),
)

# ================= STOCK MANAGEMENT =================
SK = "Stock Management"
STATUS_UNIT = STS([
  ("info", "Available From ERP", "Unit sudah keluar dari gudang (data ERP) dan siap di-scan **Sell In** oleh toko tujuan."),
  ("ok", "In Stock", "Sudah di-Sell In dan ada di toko."),
  ("warn", "Waiting Receive / Transfer Pending", "Sedang dipindah antar toko, menunggu diterima toko tujuan."),
  ("ok", "Sold Out", "Sudah terjual (Sell Out) ke customer."),
  ("danger", "Deleted", "Stok dihapus dari toko (misalnya salah toko). Unit kembali bisa di-Sell In di toko lain di bawah dealer yang sama."),
  ("info", "Transferred", "Transfer selesai.")], "Status unit")
sec("transaksi-stok", "Riwayat Transaksi Stok", SK, "🧾", ADM + FIELD + ["master_distributor", "stock", "super_spectator", "support"],
  T("Log semua transaksi stok dari aplikasi dan sistem: tanggal, nomor transaksi, jenis, store, customer, PIC, jumlah unit, dan status."),
  TB(["Jenis", "Artinya"],
     [["Sell In", "Toko menerima unit dari dealer/gudang"], ["Sell Out", "Unit terjual ke customer"],
      ["Deleted", "Stok dihapus dari toko"], ["Transfer Stock / Receive Transfer", "Pindah unit antar toko dan penerimaannya"],
      ["Adjustment", "Koreksi stok oleh admin"], ["Import ERP", "Unit masuk dari file ERP"]], "Jenis transaksi"),
  T("Status transaksi: **Sukses**, **Waiting**, **Gagal**, **Dibatalkan**. Klik **View** untuk melihat unit apa saja di dalam transaksi."),
)
sec("serial-unit", "Serial Unit", SK, "🔢", ADM + FIELD + ["master_distributor", "stock", "super_spectator", "support"],
  T("Data per unit kendaraan: serial number, nomor mesin, QR code, tipe, store, status, warna, nomor baterai, dan tanggal pergerakan."),
  STATUS_UNIT,
  ST([("Cari unit", "Ketik serial number, QR, atau nomor baterai di kotak pencarian, atau filter per **Tipe Unit**, **Store**, **Status**."),
      ("View", "Melihat detail dan riwayat pergerakan unit."),
      ("Edit (admin)", "Memperbaiki data unit: tipe, store, warna, nomor baterai, status, dan tanggal pergerakan. Gunakan hanya untuk koreksi data."),
      ("Generate QR", "Membuat ulang QR code unit bila label rusak/hilang.")], "Yang bisa dilakukan"),
  F([("➕", "New Serial Unit", "Input satu unit manual (Tipe Unit, Store, Serial Number, QR Code wajib)."),
     ("📥", "Import ERP Excel", "Upload file ERP untuk memasukkan banyak unit sekaligus. Lihat bagian **Import ERP**."),
     ("🔄", "Recalculate Stock", "Menghitung ulang ringkasan stok bila angka di Ringkasan Stok Store terlihat tidak sesuai."),
     ("⬇️", "Export Data", "Unduh daftar unit sesuai filter.")], "Tombol di atas tabel (khusus admin)"),
)
sec("ringkasan-stok", "Ringkasan Stok Store", SK, "📋", ADM + FIELD + ["master_distributor", "stock", "super_spectator"],
  T("Jumlah (Qty) unit per **store × tipe unit × status**. Cocok untuk mengecek stok satu toko dengan cepat."),
  ST([("Filter Store", "Pilih toko yang ingin dicek."),
      ("Filter Status = In Stock", "Untuk melihat stok yang benar-benar ada di toko."),
      ("Export Data to CSV", "Unduh untuk rekap. **Recalculate Stock** dipakai bila angka tidak cocok dengan Serial Unit.")]),
)
sec("tipe-unit", "Tipe Unit & Komisi per Grade", SK, "🛵", ADM + ["stock", "super_spectator", "finance"],
  T("Master tipe/model unit: foto, kode, model, nama tipe, urutan tampil, status aktif, dan total serial. Kolom **Grade A–D** berisi **nominal komisi** per unit untuk store sesuai grade-nya."),
  C("info", "Hak ubah", "Menambah atau mengubah tipe unit hanya bisa dilakukan Super Admin. Role lain hanya bisa melihat."),
)
sec("import-erp", "Import ERP & Log Import", SK, "📥", ADM + ["stock"],
  ST([("Siapkan file ERP", "Gunakan format Excel dari ERP tanpa mengubah urutan kolom."),
      ("Buka Serial Unit → Import ERP Excel", "Pilih file lalu mulai import."),
      ("Pantau di Log Import ERP", "Proses berjalan di antrean. Kolom **Progress**, **Total Row**, **Diproses**, **Imported**, **Skipped**, **Duplicate**, dan **Error** menunjukkan hasilnya."),
      ("Cek Detail Error", "Klik **Detail Error** untuk melihat baris yang gagal, perbaiki di file, lalu import ulang baris tersebut.")], "Alur import"),
  C("tip", "Duplicate bukan error", "**Duplicate** berarti serial sudah ada di sistem, sehingga tidak dimasukkan dua kali."),
)

# ================= STORE APP =================
SA = "Store App"
sec("reset-password-store", "Reset Password Store", SA, "🔑", ADM + ["support"],
  T("Permintaan reset password dari akun toko yang lupa password GODA Mobile APP."),
  ST([("Buka daftar permintaan", "Cek permintaan yang masih menunggu."),
      ("Verifikasi pemilik toko", "Pastikan permintaan benar dari toko tersebut (konfirmasi lewat RM/AM atau nomor PIC yang terdaftar)."),
      ("Proses reset", "Jalankan aksi reset di baris permintaan, lalu sampaikan password baru hanya ke PIC toko.")]),
  C("danger", "Keamanan", "Jangan kirim password lewat grup WhatsApp. Kirim langsung ke PIC toko."),
)
sec("device-reset", "Device Reset Requests", SA, "📲", ADM + ["support"],
  T("Satu akun toko terkunci ke satu HP. Jika toko ganti HP, toko mengajukan reset perangkat dari aplikasi dan permintaannya muncul di sini."),
  TB(["Kolom", "Arti"], [["Current Device", "HP yang terdaftar sekarang"], ["Requested Device", "HP baru yang ingin dipakai"], ["Alasan", "Alasan dari toko"], ["Status", "Pending Review, Approved, Rejected"]]),
  ST([("Filter Status = Pending Review", "Lihat permintaan yang belum diproses."),
      ("Cek alasan", "Pastikan wajar (HP rusak/hilang/ganti). Tanyakan RM/AM bila ragu."),
      ("Approve atau Reject", "Setelah di-approve, toko bisa login di HP baru. Nama peninjau tercatat di **Reviewed By**.")]),
)
sec("notification-center", "Notification Center (Pengumuman)", SA, "📣", ADM + ["support"],
  T("Mengirim pengumuman ke aplikasi toko."),
  ST([("Klik Buat Pengumuman", ""),
      ("Isi Pengumuman", "**Judul**, **Isi Pesan**, dan **Kategori**."),
      ("Target Toko", "Centang **Kirim ke semua toko aktif**, atau pilih toko tertentu."),
      ("Publikasikan", "Tabel mencatat **Target Toko**, jumlah **Notif Dibuat**, pembuat, dan waktu publish.")]),
  C("warning", "Cek dulu sebelum kirim", "Pengumuman langsung masuk ke HP toko dan tidak bisa ditarik. Baca ulang isi dan target."),
)
sec("app-advertisements", "App Advertisements (Iklan Popup)", SA, "🖼️", ADM + ["support"],
  ST([("Buat Advertising", ""),
      ("Konten Popup", "Upload gambar, isi **Judul**, **Mulai Tayang**, **Selesai Tayang**, dan centang **Aktif**."),
      ("Tombol (opsional)", "**Teks Tombol** dan **Backlink (URL Eksternal)**, misalnya link form atau katalog."),
      ("Target Toko", "Semua toko atau toko tertentu.")]),
  C("tip", "Ukuran gambar", "Gunakan gambar portrait yang terbaca di layar HP dan matikan **Aktif** jika promo selesai lebih cepat."),
)

# ================= COMMISSION =================
CM = "Commission Management"
COM = ADM + ["finance"]
sec("commission-rules", "Commission Rules", CM, "📏", ADM,
  T("Aturan perhitungan komisi, misalnya nominal per tipe unit dan per grade store, serta syarat validasi. Perubahan aturan berpengaruh ke komisi Sell Out berikutnya."),
  C("warning", "Ubah dengan hati-hati", "Catat tanggal berlaku setiap perubahan aturan, dan informasikan ke tim terkait sebelum aturan baru dipakai."),
)
sec("alur-komisi", "Alur Komisi dari Sell Out sampai Cair", CM, "🔁", ADM + ["finance", "super_spectator", "management", "master_region", "master_area", "master_distributor"],
  ST([("Sell Out di aplikasi", "Toko scan unit dan upload lampiran. Sistem membuat **komisi** sesuai tipe unit dan grade store."),
      ("Validasi otomatis", "Komisi jadi **Valid** atau **Tidak Valid** (misalnya karena **Jarak GPS** di luar radius store)."),
      ("Toko mengajukan", "Toko mengajukan pencairan dari aplikasi → status **Sedang Diajukan**. Komisi tidak valid bisa diajukan banding (**Review Komisi Invalid**)."),
      ("Review admin", "Di **Commission Submissions**: **Approve** (Disetujui) atau **Reject** (Ditolak)."),
      ("Pencairan", "Transfer ke rekening dealer lalu catat di **Commission Disbursements** dengan bukti → **Selesai Dicairkan**.")]),
  STS([("ok", "Valid", "Lolos validasi, bisa diajukan."), ("danger", "Tidak Valid", "Gagal validasi; bisa diajukan review."),
       ("warn", "Sedang Diajukan", "Menunggu review."), ("ok", "Disetujui", "Menunggu transfer."),
       ("danger", "Ditolak", "Tidak dibayar; alasan terlihat di detail."), ("ok", "Selesai Dicairkan", "Sudah ditransfer.")], "Status komisi"),
)
sec("rekening-dealer", "Dealer Bank Accounts", CM, "🏦", COM + ["master_distributor"],
  ST([("New Dealer Bank Account", "Pilih **Store / Dealer**, **Bank** (BCA, BRI, BNI, Mandiri, dll.), **Nomor Rekening**, **Atas Nama**."),
      ("Rekening Utama", "Tandai **Yes** untuk rekening tujuan pencairan. Satu store sebaiknya hanya punya satu rekening utama."),
      ("Aktif", "Nonaktifkan rekening lama, jangan dihapus, supaya riwayat pencairan tetap terbaca.")]),
  C("danger", "Data sensitif", "Nomor rekening adalah data pribadi. Jangan di-screenshot atau dibagikan ke grup."),
)
sec("commission-submissions", "Commission Submissions (Review Pengajuan)", CM, "✅", COM,
  T("Semua pengajuan dari toko. **Jenis Pengajuan**: **Pencairan Komisi** atau **Review Komisi Invalid**."),
  ST([("Filter", "Status = **Sedang Diajukan**, plus Store/Kode Store/Kode Dealer dan rentang tanggal bila perlu."),
      ("Detail", "Cek unit, nominal, tanggal Sell Out, rekening tujuan (Bank & Atas Nama), dan lampiran."),
      ("Approve", "Jika data benar dan rekening sesuai."),
      ("Reject", "Jika tidak sesuai. Tulis alasan yang jelas agar toko bisa memperbaiki."),
      ("Refresh Komisi", "Menarik ulang perhitungan komisi terbaru bila ada data yang baru masuk."),
      ("Export Excel", "Rekap untuk proses transfer.")], "Langkah review"),
  CL("cl-komisi", ["Nama toko & kode store sesuai", "Unit dan nomor transaksi Sell Out cocok", "Lampiran Sell Out lengkap dan jelas", "Untuk Review Komisi Invalid: alasan GPS/lampiran masuk akal", "Rekening utama aktif dan atas nama sesuai dealer", "Nominal sesuai grade store saat Sell Out"], "Checklist sebelum Approve"),
)
sec("commission-disbursements", "Commission Disbursements (Pencairan)", CM, "💸", COM + ["super_spectator", "management"],
  T("Catatan setiap pencairan: nomor pencairan, nomor pengajuan, store, nominal, bank, atas nama, dibayar oleh, tanggal cair, dan **Bukti** transfer. Simpan bukti transfer di sini agar toko dan audit bisa menelusuri."),
)
sec("commission-report", "Commission Report", CM, "📑", ADM + ["finance", "super_spectator", "management", "master_region", "master_area", "master_distributor"],
  T("Daftar seluruh komisi per unit: nomor komisi, store, tipe unit, serial, nomor Sell Out, customer, nominal, status, **Jarak GPS**, tanggal earned, dan tanggal cair."),
  C("tip", "Membaca Jarak GPS", "Jarak GPS adalah jarak lokasi scan Sell Out dari titik store. Jika banyak komisi toko invalid dengan jarak besar, cek titik GPS store di menu **Stores** sebelum menyalahkan toko."),
)

# ================= PROFILE =================
PM = "Profile Management"
PRO = ADM + ["profile", "support"]
sec("store-documentations", "Store Documentations (Review Dokumentasi)", PM, "📸", PRO + ["master_area"],
  T("Foto dokumentasi yang diupload toko dari aplikasi untuk poin grade."),
  TB(["Kategori", "Contoh"], [["Warehouse / Dokumentasi Toko", "Foto display, gudang, kerapian toko"], ["Bukti Training", "Foto/sertifikat mengikuti training"], ["Bukti Event", "Event Online atau Event Offline"]]),
  ST([("Filter Status = Pending Review", "Lihat yang belum direview."),
      ("Lihat Foto", "Buka foto ukuran penuh."),
      ("Approve", "Jika foto jelas, sesuai kategori dan periode. Poin otomatis masuk ke grade toko."),
      ("Reject", "Jika buram, salah kategori, duplikat, atau bukan foto toko itu.")]),
  C("info", "Dampak ke grade", "Dokumentasi pending tidak menambah poin. Review rutin supaya progress grade toko akurat."),
)
sec("training", "Training Categories & Materials", PM, "🎓", PRO,
  ST([("Training Categories", "Buat kategori: **Nama Kategori**, **Slug** (huruf kecil-tanda hubung), urutan, aktif, deskripsi."),
      ("Training Materials", "Tambah materi: **Kategori**, **Judul Materi**, **Slug**, file materi, tanggal publish, dan aktif."),
      ("Pantau", "Kolom **Views** dan **Downloads** menunjukkan materi yang paling sering dibuka toko.")]),
)
sec("grade-periods", "Grade Periods", PM, "🗓️", ADM,
  T("Periode penilaian grade store. Poin dokumentasi, misi reward, dan nilai KPI dihitung per periode yang aktif di sini."),
  C("tip", "Sebelum periode baru", "Pastikan periode baru sudah dibuat dan misi reward untuk periode itu sudah disiapkan, supaya poin toko langsung terhitung."),
)
sec("reward-missions", "Reward Missions", PM, "🎯", ADM + ["profile"],
  T("Misi yang memberi poin ke toko, per **Periode**."),
  TB(["Isian", "Keterangan"], [["Code & Name", "Kode unik dan nama misi"], ["Category", "Pencapaian Sales, Bukti Dokumentasi Toko, Bukti Dokumentasi Training, Bukti Dokumentasi Event"],
     ["Target value", "Target yang harus dicapai"], ["Point reward", "Poin bila tercapai"], ["Target grade", "Grade store yang dituju (opsional)"], ["Sort order / Is active", "Urutan tampil dan status"]]),
  C("warning", "Hati-hati menghapus", "Menghapus misi di tengah periode bisa mengubah poin toko. Lebih aman matikan **Is active**."),
)
sec("store-grade-report", "Store Grade Report", PM, "📈", MON + ["profile", "master_distributor"],
  T("Riwayat nilai grade per store per **Periode**: Grade Lama, **Grade KPI**, nilai Sales, Stock, Warehouse, Training, Event (lama/online/offline), Total KPI, Performance Score, Nilai Akhir."),
  T("Filter berdasarkan **Periode**, **Grade Lama**, dan **Grade KPI** untuk melihat store yang naik atau turun grade."),
)

# ================= SYSTEM =================
SY = "System Management"
sec("users", "Users (Kelola Akun)", SY, "👤", ADM,
  ST([("New User", "Isi **Nama**, **Email**, **Role**, dan **Password**."),
      ("Store", "Isi hanya untuk akun **Single Store** (akun toko)."),
      ("Aktif", "Matikan untuk memblokir akun tanpa menghapus riwayat."),
      ("Reset password user", "Edit user lalu isi Password baru. Kosongkan jika tidak ingin mengganti."),
      ("Export Data Users", "Unduh daftar akun sesuai filter Role/Status.")]),
  C("warning", "Pilih role seminimal mungkin", "Berikan role dengan akses paling kecil yang cukup untuk pekerjaannya. Nonaktifkan akun karyawan yang keluar di hari yang sama."),
)
sec("akun-toko", "Untuk Akun Toko (Single Store)", SY, "🏪", ["store"],
  T("Akun toko bekerja di **GODA Mobile APP**, bukan di backend. Panduan lengkap Sell In, Sell Out, komisi, dan banding ada di guidebook aplikasi."),
  C("info", "Guidebook GODA Mobile Apps", "Buka **[goda-retail.github.io/guidebook/retail-app](https://goda-retail.github.io/guidebook/retail-app/)**."),
)
sec("faq", "Pertanyaan Umum", "Bantuan", "❓", ["*"],
  Q([("Kenapa angka di dashboard berbeda dengan tabel?", "Dashboard hanya menghitung **store aktif** dan mengikuti periode filter. Tabel Serial Unit / Ringkasan Stok menghitung semua store, termasuk nonaktif."),
     ("Saya tidak melihat menu yang disebut di panduan", "Menu mengikuti role akun. Pastikan kamu memilih role yang benar di atas halaman ini, atau minta Master Admin mengecek role akunmu."),
     ("Komisi toko banyak yang Tidak Valid", "Cek **Jarak GPS** di Commission Report dan titik GPS store di menu Stores. Jika titik store salah, perbaiki koordinatnya lalu toko bisa mengajukan **Review Komisi Invalid**."),
     ("Stok toko tidak cocok dengan fisik", "Cek Serial Unit per toko (status In Stock). Jika ringkasan berbeda dengan Serial Unit, admin bisa menjalankan **Recalculate Stock**."),
     ("Unit salah toko saat Sell In", "Toko menghapus stok (**Hapus Stock**) dari aplikasi. Unit kembali **Available From ERP** dan bisa di-Sell In di toko yang benar di bawah dealer yang sama."),
     ("Data yang boleh dibagikan", "Jangan menyebarkan nomor rekening, nama/nomor customer, atau password. Export hanya untuk keperluan kerja.")]),
)

# ===== Hak akses resmi per role (dari Hazzen, 30 Des 2026) =====
F_, V_ = "", "Hanya lihat"
RM_, AM_ = "Hanya toko di bawah RM", "Hanya toko di bawah AM"
SA_SS_MA = {"super_admin": F_, "super_spectator": V_, "master_admin": F_}
FIELDX = {"super_admin": F_, "super_spectator": V_, "master_admin": F_, "master_region": RM_, "master_area": AM_}
ACCESS = {
  "management-dashboard": FIELDX, "stock-scan-monitoring": FIELDX, "commission-finance": FIELDX, "profile-grade-reward": FIELDX, "export-reports": FIELDX,
  "alert-center": {**SA_SS_MA, "master_region": RM_}, "production-health": {**SA_SS_MA, "master_region": RM_},
  "stores": FIELDX, "dealers": SA_SS_MA, "penanggung-jawab": SA_SS_MA,
  "transaksi-stok": {**FIELDX, "master_admin": V_}, "serial-unit": {**FIELDX, "master_admin": "Bisa tambah data, tidak bisa hapus"},
  "ringkasan-stok": {**FIELDX, "master_admin": V_}, "tipe-unit": {"super_admin": F_, "super_spectator": V_, "master_admin": V_},
  "import-erp": SA_SS_MA,
  "reset-password-store": SA_SS_MA, "notification-center": SA_SS_MA, "app-advertisements": SA_SS_MA,
  "commission-rules": SA_SS_MA, "alur-komisi": SA_SS_MA, "rekening-dealer": SA_SS_MA, "commission-submissions": SA_SS_MA,
  "commission-disbursements": SA_SS_MA, "commission-report": SA_SS_MA,
  "store-documentations": SA_SS_MA, "device-reset": SA_SS_MA, "training": SA_SS_MA, "grade-periods": SA_SS_MA,
  "reward-missions": SA_SS_MA, "store-grade-report": SA_SS_MA,
  "users": {"super_admin": F_, "super_spectator": V_},
  "akun-toko": {},
}
LBL = {r["id"]: r["label"] for r in ROLES}
for s in S:
    acc = ACCESS.get(s["slug"])
    if acc is None:
        s["roles"] = ALL; continue
    s["roles"] = [r for r in ALL if r in acc]
    notes = [f"**{LBL[r]}**: {n[0].lower()+n[1:]}" for r, n in acc.items() if n and r in LBL]
    if notes:
        s["blocks"].insert(1 if len(s["blocks"]) > 1 else len(s["blocks"]), {"type": "callout", "tone": "info", "title": "Hak akses", "md": "\n".join("- " + x for x in notes)})
# matriks di bagian Role
MENU = [("stores","Stores"),("transaksi-stok","Riwayat Transaksi Stok"),("serial-unit","Serial Unit"),("ringkasan-stok","Ringkasan Stok Store"),("tipe-unit","Tipe Unit"),
        ("reset-password-store","Reset Password Store"),("notification-center","Notification Center"),("app-advertisements","App Advertisements"),
        ("management-dashboard","Management Dashboard"),("stock-scan-monitoring","Stock & Scan Monitoring"),("commission-finance","Commission & Finance"),("profile-grade-reward","Profile, Grade & Reward"),("export-reports","Export Reports"),("alert-center","Alert Center"),("production-health","Production Health"),
        ("commission-rules","Commission Rules"),("rekening-dealer","Dealer Bank Accounts"),("commission-submissions","Commission Submissions"),("commission-disbursements","Commission Disbursements"),("commission-report","Commission Report"),
        ("store-documentations","Store Documentations"),("device-reset","Device Reset Requests"),("training","Training Categories & Materials"),("grade-periods","Grade Periods"),("reward-missions","Reward Missions"),("store-grade-report","Store Grade Report"),("users","Users")]
def cell(slug, r):
    a = ACCESS[slug]
    if r not in a: return "❌"
    n = a[r]
    return "👁️" if n == V_ else ("✅" if not n else "✅ (" + n[0].lower()+n[1:] + ")")
for s in S:
    for b in s["blocks"]:
        if b.get("_matrix"):
            del b["_matrix"]
            b["head"] = ["Menu"] + [LBL[r] for r in ALL]
            b["rows"] = [[m] + [cell(k, r) for r in ALL] for k, m in MENU]
for s in S:
    s["roles"] = [r for r in ALL if r in s["roles"]]
S = [s for s in S if s["roles"]]
for i, s in enumerate(S): s["sort_order"] = i * 10 + 10
meta = {"title": "GODA Resource", "kicker": "Guidebook Internal · Backend System", "tagline": "Panduan pengoperasian backend GODA, disesuaikan dengan role akunmu",
        "intro": f"Cara memakai **{URL}**: memantau performa, mengelola store dan stok, memproses komisi, dan membina profil toko.",
        "footer": "GODA · Safer Smart EV — Retail Department", "roles": ROLES}
out = {"meta": meta, "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "sections": S}
p = ROOT / "public/backend-internal/content.json"
p.write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(len(S), "sections;", {r["id"]: sum(r["id"] in s["roles"] for s in S) for r in ROLES})
