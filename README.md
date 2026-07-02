# KOSKU Admin – Sistem Informasi Pembayaran Kos
**Versi 2.0 – Siap Hosting**

Antarmuka web lengkap untuk **Pemilik Kos (Admin)** – kelola penghuni, kamar, dan pembayaran dari mana saja, di perangkat apa saja.

---

## Struktur Folder

```
kosku-admin/
├── index.html                  ← Halaman utama (entry point)
├── README.md                   ← Panduan ini
└── assets/
    ├── css/
    │   └── style.css           ← Semua style & responsif
    ├── js/
    │   └── app.js              ← Semua logika & data
    └── img/
        ├── logo.svg            ← Logo KOSKU
        ├── favicon.svg         ← Ikon tab browser
        └── login-illustration.svg  ← Ilustrasi halaman login
```

---

## Cara Masuk Sistem

- **Username:** `admin`
- **Password:** `admin123`

> ⚠️ Ubah username dan password di file `assets/js/app.js`, pada bagian variabel `PROFIL` dan kondisi login di fungsi `doLogin()`.

---

## Langkah Awal Penggunaan

1. **Isi data profil** → Sidebar → Profil Saya → Edit Profil
2. **Tambah kamar** → Sidebar → Data Kamar → Tambah Kamar
3. **Tambah penghuni** → Sidebar → Data Penghuni → Tambah Penghuni
4. **Tambah rekening** → Sidebar → Info Pembayaran → Tambah Rekening
5. **Mulai catat pembayaran** → Input Cash atau Verifikasi Transfer

---

## 15 Halaman (Fitur)

| # | Halaman             | Fungsi |
|---|---------------------|--------|
| 1 | Dashboard           | Statistik & ringkasan cepat |
| 2 | Data Penghuni       | Tambah, edit, hapus, cari penghuni |
| 3 | Data Kamar          | Kelola kamar, tipe, harga, status |
| 4 | Input Cash          | Catat pembayaran tunai |
| 5 | Verifikasi Transfer | Verifikasi bukti transfer penghuni |
| 6 | Laporan Bayar       | Rekap semua transaksi |
| 7 | Tunggakan           | Daftar penghuni belum bayar + kirim pengingat |
| 8 | Data Keluar         | Riwayat penghuni yang sudah keluar |
| 9 | Proses Keluar       | Form proses penghuni keluar |
|10 | Notifikasi          | Pemberitahuan sistem |
|11 | Profil Saya         | Data pemilik kos |
|12 | Pengaturan          | Tarif, denda, notifikasi |
|13 | Info Pembayaran     | Rekening bank / e-wallet |
|14 | Peraturan Kos       | Tata tertib penghuni |

---

## Cara Hosting

### Opsi A – Buka Lokal
Langsung buka `index.html` di browser (Chrome, Firefox, Edge, Safari).

### Opsi B – GitHub Pages (Gratis)
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/username/kosku-admin.git
git push -u origin main
```
Aktifkan di: **Settings → Pages → Source → main / root**

Akses di: `https://username.github.io/kosku-admin/`

### Opsi C – Netlify (Gratis, Disarankan)
1. Buka [netlify.com/drop](https://netlify.com/drop)
2. Drag & drop folder `kosku-admin/`
3. Langsung online dalam hitungan detik

### Opsi D – Hosting Biasa
Upload semua file ke folder `public_html` atau `htdocs` via FTP/cPanel.

---

## Kustomisasi Data Awal

Edit file `assets/js/app.js` di bagian atas:

```javascript
// Ubah profil pemilik
let PROFIL = {
  nama:     'Nama Anda',
  username: 'admin',
  email:    'email@anda.com',
  hp:       '08xxxxxxxxxx',
  namaKos:  'Nama Kos Anda',
  alamat:   'Alamat Kos Anda',
};

// Ubah pengaturan default
let PENGATURAN = {
  dendaPerHari:   10000,   // Denda per hari keterlambatan
  tarifStandar:   500000,  // Harga kamar standar
  tarifVIP:       700000,  // Harga kamar VIP
  tarifEkonomi:   350000,  // Harga kamar ekonomi
};
```

---

## Dependensi Eksternal (CDN)

| Aset | URL |
|------|-----|
| Google Fonts (Inter) | `fonts.googleapis.com` |
| Tabler Icons | `cdn.jsdelivr.net/npm/@tabler/icons-webfont` |

> Untuk penggunaan **offline penuh**, unduh kedua aset tersebut dan simpan secara lokal.

---

## Catatan Penting

- Data tersimpan **di memori browser** (tidak persisten setelah halaman di-refresh).
- Untuk penyimpanan permanen, integrasikan dengan **backend** (Node.js, PHP, Firebase, Supabase, dll).
- Sistem ini adalah **frontend statis** – cocok untuk demo, prototipe, atau penggunaan ringan.

---

## Dukungan Browser

| Browser | Status |
|---------|--------|
| Chrome 90+ | ✅ Didukung |
| Firefox 88+ | ✅ Didukung |
| Safari 14+ | ✅ Didukung |
| Edge 90+ | ✅ Didukung |
| Mobile (iOS/Android) | ✅ Responsif |
