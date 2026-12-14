# DistriFlow

Aplikasi sales order, pembayaran, dan piutang untuk distributor di Bandung. Dikembangkan oleh Kelompok Palembang IF-48-09, mata kuliah Komputasi Awan & Terdistribusi (CAK3EAB3), Telkom University.

- **Front-end**: HTML, CSS, JavaScript di folder `public/`
- **Back-end**: REST API Node.js + Express di folder `backend/src/`, dijalankan Vercel sebagai Vercel Function (`api/index.js`)
- **Live**: https://distriflow-saas-v2.vercel.app (halaman Profil Tim: `/anggota.html`)

Versi 1.1.0 menerapkan tiga prinsip **Twelve-Factor App** (Tugas 13): Codebase, Dependencies, dan Config.

---

## I. Codebase: satu repositori, banyak deploy

Seluruh aplikasi (front-end + back-end) ada di **satu repositori Git** ini. Tidak ada salinan kode terpisah per lingkungan; yang berbeda hanya konfigurasinya.

| Deploy | Sumber | Cara jalan |
|---|---|---|
| Development (laptop) | repo ini | `npm run dev` + file `.env` |
| Preview (Vercel) | branch selain `main` | otomatis setiap push |
| Production (Vercel) | branch `main` | otomatis setiap push, domain `distriflow-saas-v2.vercel.app` |

## II. Dependencies: dideklarasikan dan diisolasi

- Semua library back-end dideklarasikan di **`package.json`** dengan versi pasti (`express` `4.22.3`).
- **`package-lock.json`** mengunci seluruh pohon dependency (versi dan hash), sehingga hasil install di laptop, di komputer dosen, dan di Vercel sama.
- Versi Node.js dikunci di `package.json` (`engines.node: 24.x`) dan `.nvmrc`.
- Dependency di-install ke folder lokal `node_modules/` (tidak memakai paket global) dan folder itu **tidak** di-commit.
- Front-end tidak memakai CDN pihak ketiga: font dan ikon disimpan di `public/fonts/` beserta lisensinya.

```bash
npm ci        # install persis sesuai package-lock.json
```

## III. Config: konfigurasi di environment variable

Semua nilai yang berbeda antar-deploy dibaca dari environment variable lewat satu modul, `backend/src/config.js`. Tidak ada secret atau setelan lingkungan yang ditulis langsung di kode.

| Variable | Default (development) | Fungsi |
|---|---|---|
| `APP_ENV` | `development` (di Vercel otomatis `preview`/`production`) | Mode aplikasi |
| `APP_NAME` | `DistriFlow` | Nama aplikasi |
| `PORT` | `3000` | Port server lokal |
| `JWT_SECRET` | secret development | Kunci token login, **wajib** di production |
| `SESSION_TTL_MINUTES` | `30` | Lama sesi login (FR-02 SKPL) |
| `LOGIN_MAX_FAILED` | `5` | Salah password sebelum akun dikunci |
| `LOGIN_LOCK_MINUTES` | `5` | Lama akun terkunci |
| `APP_TZ` | `Asia/Jakarta` | Zona waktu laporan harian |
| `CORS_ORIGIN` | `*` | Asal front-end yang boleh memanggil API |

- **Development**: salin `.env.example` menjadi `.env`, lalu jalankan `npm run dev`. File `.env` tidak di-commit (ada di `.gitignore`).
- **Production (Vercel)**: isi nilai di *Settings → Environment Variables*.
- **Validasi**: nilai yang tidak valid langsung menghentikan aplikasi dengan pesan jelas, dan production tanpa `JWT_SECRET` menolak berjalan (*fail fast*).
- **Front-end** membaca konfigurasi publik (tanpa secret) dari `GET /api/config`, misalnya lama sesi untuk logout otomatis dan label mode di halaman login.

---

## Menjalankan di laptop

Butuh Node.js 24.

```bash
npm ci
cp .env.example .env          # Windows: copy .env.example .env
npm run dev                   # http://localhost:3000, restart otomatis saat kode diubah
```

Tanpa `.env`, `npm start` tetap jalan memakai nilai default development.

## Deploy ke Vercel

1. Import repositori ini di https://vercel.com/new (Framework Preset **Other**).
2. Isi Environment Variables minimal `JWT_SECRET`, dan opsional variable lain dari tabel di atas.
3. Deploy. Setiap push ke `main` akan otomatis ter-deploy ulang.

## Struktur folder

```
├── api/index.js            # Vercel Function: mengekspor aplikasi Express
├── backend/src/
│   ├── config.js           # semua konfigurasi dari environment variable
│   ├── app.js              # aplikasi Express (route, middleware), tanpa app.listen()
│   ├── server.js           # server lokal: API + folder public
│   ├── data.js             # data JSON contoh (tanpa database)
│   └── middleware/, routes/, services/, utils/
├── public/                 # front-end statis
├── .env.example            # contoh konfigurasi (tanpa secret asli)
├── .nvmrc                  # versi Node.js
├── package.json            # deklarasi dependency + script
├── package-lock.json       # penguncian versi dependency
└── vercel.json             # pengaturan Vercel
```

## Akun uji

| Peran | Username | Password |
|---|---|---|
| Admin | admin | admin123 |
| Sales | sales1 | sales123 |
| Kasir | kasir1 | kasir123 |
| Petugas Gudang | gudang1 | gudang123 |

## Keterbatasan

Data disimpan di memori (tanpa database, sesuai ketentuan mata kuliah), sehingga perubahan data bisa kembali ke data awal saat fungsi Vercel dimulai ulang.
