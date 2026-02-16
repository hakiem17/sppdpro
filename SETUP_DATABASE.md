# 🗄️ Setup Database Supabase - Panduan Cepat

## 📋 Langkah-langkah Setup

### 1️⃣ Buka Supabase Dashboard
1. Kunjungi: https://app.supabase.com
2. Login ke akun Anda
3. Pilih project yang sudah ada atau buat project baru

### 2️⃣ Buka SQL Editor
1. Di sidebar kiri, klik **"SQL Editor"**
2. Klik tombol **"New Query"** (atau icon + di pojok kanan atas)

### 3️⃣ Copy & Paste Script SQL
1. Buka file `database.sql` di project Anda
2. **Copy seluruh isi file** (Ctrl+A, Ctrl+C atau Cmd+A, Cmd+C)
3. **Paste** ke SQL Editor di Supabase (Ctrl+V atau Cmd+V)

### 4️⃣ Jalankan Script
1. Klik tombol **"Run"** di pojok kanan bawah
   - Atau tekan **Ctrl+Enter** (Windows/Linux)
   - Atau tekan **Cmd+Enter** (Mac)
2. Tunggu hingga muncul pesan **"Success. No rows returned"**

### 5️⃣ Verifikasi Tabel
1. Di sidebar kiri, klik **"Table Editor"**
2. Pastikan tabel **"pegawai"** sudah muncul
3. Klik tabel **"pegawai"** untuk melihat struktur kolom

### 6️⃣ Konfigurasi API Keys
1. Di sidebar kiri, klik **"Settings"** > **"API"**
2. Copy **"Project URL"** (contoh: `https://znxmafmcwqklaoxjqbth.supabase.co`)
3. Copy **"anon public" key** (key yang panjang, dimulai dengan `eyJ...`)
4. Buka file `config.js` di project Anda
5. Ganti `YOUR_SUPABASE_URL` dengan Project URL
6. Ganti `YOUR_SUPABASE_ANON_KEY` dengan anon key

**Contoh `config.js`:**
```javascript
const supabaseConfig = {
    url: 'https://znxmafmcwqklaoxjqbth.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpueG1hZm1jd3FrbGFveGpxYnRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MjAwMDAwMDAwMH0.example'
};
```

### 7️⃣ Test Koneksi
1. Refresh browser di `http://localhost:3000`
2. Buka Developer Console (F12)
3. Buka menu **Master** > **Master Pegawai**
4. Klik **"Tambah Pegawai"**
5. Isi form dan klik **"Simpan"**
6. Cek di Supabase **Table Editor** apakah data sudah tersimpan

## ✅ Checklist Setup

- [ ] Script SQL sudah dijalankan di SQL Editor
- [ ] Tabel `pegawai` sudah muncul di Table Editor
- [ ] Project URL sudah diisi di `config.js`
- [ ] Anon key sudah diisi di `config.js`
- [ ] Data bisa disimpan dari form
- [ ] Data muncul di tabel Supabase

## 🔍 Troubleshooting

### ❌ Error: "relation 'pegawai' does not exist"
**Solusi:** Pastikan script SQL sudah dijalankan dengan sukses. Cek di Table Editor apakah tabel sudah ada.

### ❌ Error: "new row violates row-level security policy"
**Solusi:** Pastikan policy "Allow all operations for anon users" sudah dibuat. Jalankan ulang bagian policy di script SQL.

### ❌ Error: "Invalid supabaseUrl"
**Solusi:** 
- Pastikan URL tidak ada spasi di awal/akhir
- Format URL harus: `https://xxxxx.supabase.co`
- Jangan tambahkan `/` di akhir URL

### ❌ Data tidak tersimpan
**Solusi:**
1. Buka Developer Console (F12) dan cek error
2. Pastikan anon key sudah benar
3. Cek Network tab untuk melihat request ke Supabase
4. Pastikan RLS policy sudah benar

## 📝 Query Berguna

### Lihat semua data pegawai
```sql
SELECT * FROM public.pegawai ORDER BY created_at DESC;
```

### Hitung jumlah pegawai
```sql
SELECT COUNT(*) FROM public.pegawai;
```

### Cari pegawai berdasarkan NIP
```sql
SELECT * FROM public.pegawai WHERE nip = '123456789';
```

### Hapus semua data (HATI-HATI!)
```sql
DELETE FROM public.pegawai;
```

## 🔒 Keamanan untuk Production

Untuk production, **WAJIB** mengubah RLS policy:

1. **Hapus** policy "Allow all operations for anon users"
2. **Buat** policy yang lebih ketat, contoh:
   - Hanya allow SELECT untuk anon
   - Hanya allow INSERT/UPDATE/DELETE untuk authenticated users
   - Atau buat policy custom sesuai kebutuhan

Lihat bagian 4 di file `database.sql` untuk contoh policy yang lebih aman.

---

**Selamat! Database Anda sudah siap digunakan! 🎉**
