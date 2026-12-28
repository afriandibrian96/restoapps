# Kasir Resto — Sangkuriang Resto

Aplikasi kasir & laporan resto berbasis HTML/CSS/JavaScript murni (tanpa proses build) dengan backend Supabase.

## Struktur File

```text
index.html            # Halaman utama aplikasi
css/style.css         # Semua style tampilan aplikasi
js/app.js             # Seluruh logika aplikasi, kasir, laporan, dan cetak tiket (58mm DAPUR / BAR)
js/supabase.min.js    # Library Supabase JS lokal
```

## Deploy ke Cloudflare (Workers / Pages)

Karena `index.html` berada langsung di root repository, pengaturan Cloudflare:

- **Framework preset:** `None`
- **Build command:** kosongkan (jika wajib diisi, isi `exit 0`)
- **Assets directory / Build output directory:** `/`
- **HTML handling:** `auto-trailing-slash`
- **Not found handling:** `none`

## Menjalankan di Komputer Lokal

Buka `index.html` langsung di Chrome/Edge, atau jalankan server statis sederhana (misalnya ekstensi VS Code Live Server).

## Catatan Keamanan

File SQL database, backup data (`db/*.sql`), dan backup kode lama **sengaja tidak disertakan** di repository ini dan disimpan terpisah di komputer lokal agar tidak terekspos ke publik.
# restoapps
