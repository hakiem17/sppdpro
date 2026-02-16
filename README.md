# 📄 SPD Perjalanan Dinas (Sistem Perjalanan Dinamis)

![Status: Stable](https://img.shields.io/badge/Status-Stable-success?style=for-the-badge&logo=statuspage)
![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge&logo=open-source-initiative)
![Version: 1.0.0](https://img.shields.io/badge/Version-1.0.0-orange?style=for-the-badge)
![Supabase](https://img.shields.io/badge/Supabase-Integrated-3ECF8E?style=for-the-badge&logo=supabase)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## 📌 Tentang Aplikasi

**SPD Perjalanan Dinas** adalah Sistem Informasi Manajemen Perjalanan Dinas berbasis web yang dirancang untuk mendigitalkan dan mengotomatisasi seluruh alur proses administrasi perjalanan dinas. Aplikasi ini menggantikan proses manual dengan solusi *all-in-one* yang modern, efisien, dan transparan.

Mulai dari penerbitan **Surat Tugas**,  pembuatan **SPD (Surat Perjalanan Dinas)**, perhitungan **Rincian Biaya** secara otomatis, pencatatan **Pengeluaran Riil**, hingga penyusunan **Laporan Perjalanan** lengkap dengan bukti dokumentasi.

---

## 🚀 Fitur Utama

Aplikasi ini mencakup 5 modul inti yang saling terintegrasi:

### 1. 📝 Manajemen Surat Tugas
- **Multi-Pegawai:** Satu surat tugas dapat menugaskan banyak pegawai sekaligus.
- **Dasar Surat Fleksibel:** Mendukung multiple dasar hukum/surat.
- **Tujuan & Penandatangan:** Integrasi langsung dengan Master Data.
- **Cetak PDF:** Format surat tugas resmi siap cetak.

### 2. 🎫 SPD (Surat Perjalanan Dinas)
- **Auto-Generate:** Data pegawai otomatis terisi dari Surat Tugas.
- **Tingkat Biaya:** Pilihan tingkat biaya perjalanan (A-F).
- **Pengikut:** Dukungan untuk menambahkan pengikut perjalanan.
- **Cetak SPD:** Cetak halaman depan & belakang SPD sesuai standar.

### 3. 💰 Kalkulator Rincian Biaya
- **Perhitungan Otomatis:** Menghitung total biaya berdasarkan standar harga (Uang Harian, Transport, Penginapan).
- **Komponen Lengkap:** Mengelola Uang Saku, Uang Makan, Transportasi (Darat/Udara), dan Akomodasi.
- **Validasi Anggaran:** Memastikan biaya sesuai dengan pagu yang tersedia.

### 4. 🧾 Pengeluaran Riil
- **Pencatatan Detail:** Input pengeluaran riil (taksi, parkir, dll) dengan mudah.
- **Bukti Dukung:** Upload bukti transaksi jika diperlukan.

### 5. 📊 Laporan & Dokumentasi
- **Laporan Aktivitas:** Input hasil kegiatan perjalanan secara terstruktur.
- **Galeri Foto:** Upload dokumentasi kegiatan dengan kompresi otomatis (mendukung format HEIC dari iPhone).
- **Multi-Kontributor:** Satu laporan dapat dikerjakan oleh beberapa peserta.

---

## 🛠️ Arsitektur Teknologi

Aplikasi dibangun dengan pendekatan **Serverless & Static Web App** untuk performa tinggi, biaya rendah, dan kemudahan deployment.

| Kategori | Teknologi | Deskripsi |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JS | Ringan, cepat, tanpa build step kompleks. |
| **Backend & DB** | **Supabase** (PostgreSQL) | Database relasional, Auth, & Realtime API. |
| **Styling** | Modern CSS (Flexbox/Grid) | Desain responsif dengan CSS Variables (Dark Mode ready). |
| **PDF Engine** | `pdf-lib` & `jspdf` | Pembuatan dokumen PDF di sisi client (browser). |
| **Charts** | `Chart.js` | Visualisasi data dashboard yang interaktif. |
| **Data Export** | `SheetJS (xlsx)` | Export laporan ke format Excel. |
| **Image Process** | `heic2any` | Konversi otomatis foto format HEIC ke JPEG/PNG. |

---

## 📂 Struktur Proyek

Struktur folder proyek dirancang agar mudah dipahami dan dikelola:

```bash
sppd/
├── 📄 index.html           # Single Entry Point (SPA-like navigation)
├── 🎨 styles.css           # Styling Global, Tema, & Komponen Responsif
├── 📜 script.js            # Core Logic, DOM Manipulation, & Supabase Integration
├── ⚙️ config.js            # Konfigurasi Koneksi Supabase (Environment)
├── 💾 database.sql         # Skema Database PostgreSQL & RLS Policies
├── 📘 README.md            # Dokumentasi Proyek (File ini)
├── 📗 README_DATABASE.md   # Dokumentasi detail Struktur Database
├── 📙 REKOMENDASI_FITUR.md # Roadmap & Ide pengembangan masa depan
└── 🔧 SETUP_DATABASE.md    # Panduan instalasi database
```

---

## ⚙️ Instalasi & Penggunaan

### Prasyarat
- Browser modern (Chrome, Edge, Firefox, Safari).
- Koneksi Internet (untuk memuat library CDN & akses Supabase).

### Cara Menjalankan (Lokal)
1. **Clone Repository**
   ```bash
   git clone https://github.com/username/sppd.git
   cd sppd
   ```

2. **Konfigurasi Database**
   - Buat projek baru di [Supabase](https://supabase.com).
   - Jalankan script `database.sql` di SQL Editor Supabase.
   - Salin URL & Anon Key dari Supabase Settings.
   - Edit `config.js`:
     ```javascript
     const supabaseConfig = {
         url: 'HTTPS://YOUR_PROJECT.SUPABASE.CO',
         anonKey: 'YOUR_ANON_KEY'
     };
     ```

3. **Jalankan Aplikasi**
   Cukup buka file `index.html` di browser Anda!
   Atau gunakan live server:
   ```bash
   npx http-server .
   ```

---

## 🛡️ Keamanan & Lisensi

- **Row Level Security (RLS):** Data dlindungi di level database Supabase (hanya user terautentikasi yang bisa akses).
- **Client-Side Validation:** Validasi input form sebelum dikirim.
- **License:** MIT License - Bebas untuk digunakan dan dimodifikasi.

---

<p align="center">
  Dibuat dengan ❤️ untuk efisiensi administrasi pemerintahan.
</p>
