# Troubleshooting - Master Pegawai

## Masalah: Data tidak masuk ke database saat tambah pegawai

### Langkah 1: Cek Console Browser
1. Buka browser Developer Tools (F12)
2. Buka tab **Console**
3. Cari pesan error atau warning

**Pesan yang harus muncul jika berhasil:**
- `✓ Supabase client initialized successfully`
- `Saving to Supabase...`
- `✓ Insert successful:`

**Pesan error yang mungkin muncul:**
- `⚠ Supabase config not found or not configured` → Cek file `config.js`
- `✗ Supabase initialization failed` → Cek URL dan anon key
- `Supabase insert error` → Cek error details di console

### Langkah 2: Verifikasi Konfigurasi Supabase

1. **Buka file `config.js`**
2. **Pastikan URL benar:**
   ```javascript
   url: 'https://znxmafmcwqklaoxjqbth.supabase.co'
   ```

3. **Pastikan anon key benar:**
   - Buka Supabase Dashboard: https://app.supabase.com
   - Pilih project Anda
   - Buka **Settings** > **API**
   - Copy **anon/public key** (bukan service_role key!)
   - Anon key biasanya dimulai dengan `eyJ...` (JWT token)
   - Jika menggunakan format `sb_secret_...`, itu mungkin service_role key yang salah

4. **Update `config.js`:**
   ```javascript
   const supabaseConfig = {
       url: 'https://znxmafmcwqklaoxjqbth.supabase.co',
       anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' // Ganti dengan anon key yang benar
   };
   ```

### Langkah 3: Verifikasi Database

1. **Pastikan tabel `pegawai` sudah dibuat:**
   - Buka Supabase Dashboard > **SQL Editor**
   - Jalankan script `database.sql`
   - Verifikasi dengan query:
     ```sql
     SELECT * FROM public.pegawai LIMIT 1;
     ```

2. **Pastikan kolom `jenis_kelamin` sudah ada:**
   - Buka Supabase Dashboard > **Table Editor** > **pegawai**
   - Cek apakah kolom `jenis_kelamin` ada
   - Jika tidak ada, jalankan script `database.sql` bagian 1.1

3. **Cek Row Level Security (RLS) Policy:**
   - Buka Supabase Dashboard > **Authentication** > **Policies**
   - Pastikan ada policy untuk tabel `pegawai`:
     - Policy untuk `anon` users (untuk development)
     - Policy untuk `authenticated` users

### Langkah 4: Cek Error di Console

**Error: "relation 'pegawai' does not exist"**
- **Solusi:** Jalankan script `database.sql` di Supabase SQL Editor

**Error: "new row violates row-level security policy"**
- **Solusi:** 
  1. Buka Supabase Dashboard > **Authentication** > **Policies**
  2. Buat policy baru untuk tabel `pegawai`:
     ```sql
     CREATE POLICY "Allow all operations for anon users" 
     ON public.pegawai
     FOR ALL
     TO anon
     USING (true)
     WITH CHECK (true);
     ```

**Error: "invalid input syntax for type uuid"**
- **Solusi:** Pastikan kolom `id` menggunakan UUID, bukan string

**Error: "null value in column 'jenis_kelamin' violates not-null constraint"**
- **Solusi:** 
  1. Pastikan form input jenis kelamin sudah diisi
  2. Atau ubah kolom menjadi nullable:
     ```sql
     ALTER TABLE public.pegawai 
     ALTER COLUMN jenis_kelamin DROP NOT NULL;
     ```

### Langkah 5: Test Koneksi Supabase

Buka Console browser dan jalankan:
```javascript
// Test koneksi
if (supabaseClient) {
    console.log('Supabase client OK');
    // Test query
    supabaseClient.from('pegawai').select('*').limit(1)
        .then(({ data, error }) => {
            if (error) {
                console.error('Query error:', error);
            } else {
                console.log('Query success:', data);
            }
        });
} else {
    console.error('Supabase client not initialized');
}
```

### Langkah 6: Fallback ke LocalStorage

Jika Supabase tidak tersedia, data akan otomatis disimpan di localStorage:
- Buka Console browser
- Jalankan: `localStorage.getItem('pegawaiData')`
- Data akan muncul dalam format JSON

### Langkah 7: Cek Network Tab

1. Buka Developer Tools > **Network** tab
2. Coba tambah pegawai baru
3. Cari request ke Supabase (URL mengandung `supabase.co`)
4. Cek:
   - **Status Code:** Harus 200 atau 201 (success)
   - **Request Payload:** Data yang dikirim
   - **Response:** Data yang diterima atau error message

**Status Code yang mungkin:**
- `200` atau `201`: Success
- `400`: Bad Request (cek data yang dikirim)
- `401`: Unauthorized (cek anon key)
- `404`: Not Found (cek nama tabel)
- `500`: Server Error (cek Supabase dashboard)

## Checklist

- [ ] Console tidak ada error
- [ ] Supabase client terinisialisasi (`✓ Supabase client initialized successfully`)
- [ ] URL dan anon key benar di `config.js`
- [ ] Tabel `pegawai` sudah dibuat di Supabase
- [ ] Kolom `jenis_kelamin` sudah ada di tabel
- [ ] RLS Policy sudah dibuat untuk tabel `pegawai`
- [ ] Network request ke Supabase berhasil (status 200/201)
- [ ] Data muncul di Supabase Table Editor setelah save

## Bantuan Lebih Lanjut

Jika masih bermasalah:
1. Screenshot error di console
2. Screenshot Network tab (request dan response)
3. Cek Supabase Dashboard > **Logs** untuk melihat error di server side
