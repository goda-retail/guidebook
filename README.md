# GODA Mobile Apps — Guidebook Online

**Live:** https://goda-retail.github.io/guidebook/retail-app/  ·  **Admin:** https://goda-retail.github.io/guidebook/retail-app/admin/

Hosting: **GitHub Pages** dari branch `gh-pages` (isi folder `public/`). Database & gambar: Supabase project *Cobain Dulu*.
Update isi panduan cukup lewat panel admin — tidak perlu deploy ulang. Deploy ulang hanya kalau kode diubah: salin isi `public/` ke branch `gh-pages` lalu push.

Guidebook interaktif (read-only untuk pembaca) + panel admin untuk update isi.
**100% gratis:** hosting di **Vercel** (Hobby), database & gambar di **Supabase** (Free).

```
public/                ← semua file website (yang di-deploy)
  index.html           ← halaman guidebook
  admin/               ← panel admin  →  https://<situs-kamu>/admin
  config.js            ← ISI URL & KEY Supabase di sini
  content.json         ← isi awal guidebook (juga cadangan kalau backend tidak bisa diakses)
  img/                 ← screenshot dari PDF guidebook
supabase/schema.sql    ← jalankan sekali di Supabase
vercel.json
```

Tanpa langkah 1–3 pun website **sudah bisa langsung di-deploy** — isinya diambil dari `content.json`.
Langkah 1–3 diperlukan supaya isi bisa diupdate dari panel admin tanpa coding.

---

## 1. Buat backend di Supabase (± 5 menit)

1. Daftar/masuk di **https://supabase.com** → **New project** (pilih region *Southeast Asia (Singapore)*, plan **Free**).
2. Buka **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`.
   **Ganti** baris `ganti-dengan-email-kamu@contoh.com` dengan email admin, lalu klik **Run**.
   (Boleh lebih dari satu email: `('a@goda.id'), ('b@goda.id')`.)
3. Buka **Authentication → Users → Add user → Create new user**: isi email yang sama + password. Centang *Auto Confirm User*.
4. Supaya orang lain tidak bisa daftar sendiri: **Authentication → Sign In / Providers → Email** → matikan **Allow new users to sign up**.
5. Buka **Project Settings → API**, salin:
   - **Project URL** → `supabaseUrl`
   - **anon public key** → `supabaseAnonKey`

## 2. Isi `public/retail-app/config.js`

```js
window.GUIDE_CONFIG = {
  supabaseUrl: 'https://xxxxxxxx.supabase.co',
  supabaseAnonKey: 'eyJhbGciOi...',
  storageBucket: 'guide'
};
```
> anon key memang aman ditaruh di website. Yang menjaga data adalah aturan RLS di `schema.sql`:
> publik hanya bisa **membaca**, hanya email di tabel `guide_admins` yang bisa **mengubah**.

## 3. Deploy ke Vercel (gratis)

**Cara A — lewat GitHub (disarankan, tanpa install apa pun):**
1. Buat repo baru di GitHub, upload semua file proyek ini.
2. Di Vercel: **Add New → Project → Import** repo tersebut.
3. *Framework Preset*: **Other**. Build command: kosong. Output directory: `public`. Klik **Deploy**.

**Cara B — lewat terminal (perlu Node.js):** buka folder proyek, jalankan `npx vercel --prod`, ikuti pertanyaannya.

Selesai — situs tampil di `https://nama-proyek.vercel.app`.
Catatan: perubahan **isi** lewat admin tidak perlu deploy ulang. Deploy ulang hanya kalau file kode / `config.js` diubah.

## 4. Pertama kali masuk admin

1. Buka `https://nama-proyek.vercel.app/admin` → login dengan email & password dari langkah 1.3.
2. Database masih kosong → klik **"Impor isi awal dari content.json"**. Semua 13 bagian guidebook masuk ke database.
3. Mulai sekarang semua perubahan cukup lewat admin → klik **Simpan** → situs langsung terupdate (refresh halaman).

## Cara pakai panel admin

| Mau apa | Caranya |
|---|---|
| Ubah teks / judul | Pilih bagian di kiri → edit → **Simpan** |
| Ganti screenshot | Klik **⬆ Upload** di kolom gambar (otomatis dikompres ke WebP) |
| Tambah langkah | **+ Tambah langkah** di bawah blok |
| Tambah konten baru | **+ Tambah blok** (teks, langkah, galeri, catatan, FAQ, kontak, dll.) |
| Bagian baru | **+ Baru** di kiri atas |
| Urutkan bagian | Panah ▲▼ di daftar kiri |
| Sembunyikan sementara | Hilangkan centang **Tampilkan di situs** |
| Ubah judul/tagline situs | **⚙ Pengaturan situs** |

Format teks: `**tebal**`, `*miring*`, baris diawali `- ` jadi bullet, `1. ` jadi nomor,
`[teks](#slug)` untuk link ke bagian lain (mis. `[Komisi](#komisi)`).

Jenis tampilan blok **Langkah-langkah**:
- **Daftar bernomor** — timeline langkah, bisa pakai 1 gambar samping.
- **Walkthrough interaktif** — screenshot HP + tombol ‹ › / swipe, langkah aktif menyala.
- **Kartu bergambar** — grid kartu dengan foto.

## Catatan

- **Batas gratis**: Supabase Free = 500 MB database + 1 GB storage — jauh lebih dari cukup untuk guidebook ini.
  Project Free yang tidak ada aktivitas selama ±7 hari bisa di-*pause* oleh Supabase; tinggal klik **Restore** di dashboard.
  Selama itu, website tetap tampil memakai salinan terakhir di browser pengunjung atau `content.json`.
- Kalau isi di admin sudah banyak berubah, sesekali perbarui `content.json` sebagai cadangan (opsional).
- Preview lokal: `cd public && python3 -m http.server 8000` lalu buka `http://localhost:8000`.

---

## Guidebook Branding Retail

Folder `public/branding/` → **https://goda-retail.github.io/guidebook/branding/**
Isi ada di `public/branding/content.json` (pemilihan ruko, pengukuran, budget renovasi). Situs statis, belum memakai Supabase.

## Bahasa (Indonesia / English / 中文)

Pilihan bahasa ada di tombol 🌐 di kanan atas (atau tambahkan `?lang=en` / `?lang=zh` di alamat).
Bahasa Indonesia diambil dari Supabase seperti biasa. Versi EN/ZH dibaca dari `public/retail-app/content.en.json` dan `public/retail-app/content.zh.json`,
yang dibuat oleh `python3 tools/build_i18n.py` dari terjemahan di `tools/i18n/`. **Kalau isi Indonesia diubah lewat admin, terjemahannya perlu diperbarui juga**;
bagian yang belum diterjemahkan otomatis tampil dalam bahasa Indonesia.

## Struktur alamat

- Guidebook GODA Mobile Apps: `public/retail-app/` → https://goda-retail.github.io/guidebook/retail-app/
- Guidebook Branding Retail: `public/branding/` → https://goda-retail.github.io/guidebook/branding/
- `public/index.html` dan `public/admin/index.html` hanya mengalihkan link lama ke `retail-app/` (query `?lang=` dan `#bagian` ikut terbawa).

## Guidebook Backend GODA Resource

- Internal (Super Admin, Super Spectator, Master Admin, Master Region, Master Area): `public/backend-internal/` → https://goda-retail.github.io/guidebook/backend-internal/ — isi dibuat oleh `python3 tools/resource_content.py`
- Distributor / Pelanggan: `public/backend-dealer/` → https://goda-retail.github.io/guidebook/backend-dealer/ — `python3 tools/resource_dealer_content.py`
- Tanpa login (keputusan Desember 2026). Kode login Supabase (`js/auth.js`, `tools/resource/`) disiapkan tapi tidak aktif selama `config.js` kosong.
