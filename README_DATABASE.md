# Setup Database Supabase

## Langkah-langkah Setup

### 1. Buat Tabel di Supabase

1. Buka Supabase Dashboard: https://app.supabase.com
2. Pilih project Anda (atau buat project baru)
3. Buka **SQL Editor** di sidebar kiri
4. Klik **New Query**
5. Copy dan paste isi file `database.sql` ke editor
6. Klik **Run** untuk menjalankan script

### 2. Konfigurasi API Keys

1. Di Supabase Dashboard, buka **Settings** > **API**
2. Copy **Project URL** (contoh: `https://znxmafmcwqklaoxjqbth.supabase.co`)
3. Copy **anon/public key** (key yang dimulai dengan `eyJ...`)
4. Buka file `config.js` di project Anda
5. Ganti `YOUR_SUPABASE_URL` dengan Project URL yang sudah di-copy
6. Ganti `YOUR_SUPABASE_ANON_KEY` dengan anon key yang sudah di-copy

Contoh:
```javascript
const supabaseConfig = {
    url: 'https://znxmafmcwqklaoxjqbth.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

### 3. Set Row Level Security (RLS)

Script SQL sudah membuat policy untuk allow all operations. Untuk production, Anda perlu mengatur RLS policy yang lebih ketat sesuai kebutuhan.

**Untuk Development:**
- Policy "Allow all operations for anon users" sudah dibuat
- Ini memungkinkan semua operasi tanpa authentication

**Untuk Production:**
- Hapus policy untuk anon users
- Buat policy yang hanya allow untuk authenticated users
- Atau buat policy custom sesuai kebutuhan bisnis

### 4. Verifikasi Tabel

1. Di Supabase Dashboard, buka **Table Editor**
2. Pastikan tabel `pegawai` sudah muncul
3. Cek struktur kolom sesuai dengan yang ada di `database.sql`

### 5. Test Koneksi

1. Refresh browser di `http://localhost:3000`
2. Buka Developer Console (F12)
3. Buka menu Master > Master Pegawai
4. Coba tambah data pegawai baru
5. Cek di Supabase Table Editor apakah data sudah tersimpan

## Struktur Tabel

Tabel `pegawai` memiliki kolom:
- `id` (UUID, Primary Key, Auto-generated)
- `nama_pegawai` (TEXT, Required)
- `jenis_pegawai` (TEXT, Required)
- `nip` (TEXT, Required)
- `jenis_kelamin` (TEXT, Required) - Laki-Laki atau Perempuan
- `pangkat_golongan` (TEXT, Required)
- `jabatan_dinas` (TEXT, Required)
- `jabatan_keuangan` (TEXT, Required)
- `bidang` (TEXT, Required)
- `created_at` (TIMESTAMP, Auto-generated)
- `updated_at` (TIMESTAMP, Auto-updated)

## Menambahkan Kolom jenis_kelamin ke Tabel yang Sudah Ada

Jika tabel `pegawai` sudah dibuat sebelumnya tanpa kolom `jenis_kelamin`, gunakan script `database_add_jenis_kelamin.sql`:

1. Buka Supabase Dashboard > SQL Editor
2. Klik **New Query**
3. Copy dan paste isi file `database_add_jenis_kelamin.sql`
4. Klik **Run** untuk menjalankan script
5. Verifikasi dengan query:
   ```sql
   SELECT column_name, data_type, is_nullable 
   FROM information_schema.columns 
   WHERE table_name = 'pegawai' AND column_name = 'jenis_kelamin';
   ```

**Catatan**: Script akan menambahkan kolom sebagai nullable. Jika ingin set sebagai NOT NULL:
1. Pastikan semua data sudah memiliki nilai `jenis_kelamin`
2. Uncomment bagian 3 di script `database_add_jenis_kelamin.sql`
3. Jalankan script lagi

## Troubleshooting

### Error: "relation 'pegawai' does not exist"
- Pastikan script SQL sudah dijalankan di SQL Editor
- Cek apakah tabel sudah muncul di Table Editor

### Error: "new row violates row-level security policy"
- Cek RLS policy di Supabase Dashboard
- Pastikan policy "Allow all operations for anon users" sudah dibuat

### Error: "Invalid supabaseUrl"
- Pastikan URL di `config.js` sudah benar
- Pastikan URL tidak ada spasi atau karakter tambahan
- Format URL harus: `https://xxxxx.supabase.co`

### Data tidak tersimpan
- Cek console browser untuk error
- Cek Network tab di Developer Tools
- Pastikan anon key sudah benar di `config.js`

## Catatan Penting

1. **Keamanan**: Policy yang dibuat di script SQL adalah untuk development. Untuk production, pastikan untuk mengatur RLS policy yang lebih ketat.

2. **Naming Convention**: 
   - Database menggunakan `snake_case` (nama_pegawai)
   - JavaScript menggunakan `camelCase` (namaPegawai)
   - Script sudah menangani konversi otomatis

3. **Backup**: Selalu backup database sebelum melakukan perubahan besar.
