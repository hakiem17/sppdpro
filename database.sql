-- ============================================================
-- SQL Script untuk Membuat Tabel Pegawai di Supabase
-- ============================================================
-- 
-- CARA MENGGUNAKAN:
-- 1. Buka Supabase Dashboard: https://app.supabase.com
-- 2. Pilih project Anda
-- 3. Buka menu "SQL Editor" di sidebar kiri
-- 4. Klik "New Query"
-- 5. Copy seluruh script ini dan paste ke editor
-- 6. Klik tombol "Run" atau tekan Ctrl+Enter
-- 7. Pastikan tidak ada error yang muncul
--
-- ============================================================

-- Hapus tabel jika sudah ada (HATI-HATI: ini akan menghapus semua data!)
-- Uncomment baris di bawah jika ingin reset tabel
-- DROP TABLE IF EXISTS public.pegawai CASCADE;

-- ============================================================
-- 1. BUAT TABEL PEGAWAI
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pegawai (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nama_pegawai TEXT NOT NULL,
    jenis_pegawai TEXT NOT NULL,
    nip TEXT NOT NULL,
    pangkat_golongan TEXT NOT NULL,
    jabatan_dinas TEXT NOT NULL,
    jabatan_keuangan TEXT NOT NULL,
    bidang TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 1.1. TAMBAHKAN KOLOM jenis_kelamin (jika belum ada)
-- ============================================================
-- Kolom ini ditambahkan terpisah untuk kompatibilitas dengan tabel yang sudah ada
ALTER TABLE public.pegawai 
ADD COLUMN IF NOT EXISTS jenis_kelamin TEXT;

-- Tambahkan komentar untuk dokumentasi tabel
COMMENT ON TABLE public.pegawai IS 'Tabel untuk menyimpan data master pegawai';
COMMENT ON COLUMN public.pegawai.id IS 'Primary key, auto-generated UUID';
COMMENT ON COLUMN public.pegawai.nama_pegawai IS 'Nama lengkap pegawai';
COMMENT ON COLUMN public.pegawai.jenis_pegawai IS 'Jenis pegawai: PNS, PPPK, PPPK - Paruh Waktu, atau Outsourching';
COMMENT ON COLUMN public.pegawai.nip IS 'Nomor Induk Pegawai';
COMMENT ON COLUMN public.pegawai.jenis_kelamin IS 'Jenis kelamin: Laki-Laki atau Perempuan';
COMMENT ON COLUMN public.pegawai.pangkat_golongan IS 'Pangkat dan golongan pegawai (contoh: Pembina (IV/a))';
COMMENT ON COLUMN public.pegawai.jabatan_dinas IS 'Jabatan di dinas';
COMMENT ON COLUMN public.pegawai.jabatan_keuangan IS 'Jabatan keuangan: PA, KPA, PPTK, BENDAHARA, atau Non-Jabatan';
COMMENT ON COLUMN public.pegawai.bidang IS 'Bidang: Data dan Statistik, Komunikasi dan Informasi Publik, atau Informatika dan Persandian';
COMMENT ON COLUMN public.pegawai.created_at IS 'Timestamp saat data dibuat';
COMMENT ON COLUMN public.pegawai.updated_at IS 'Timestamp saat data terakhir diupdate';

-- ============================================================
-- 2. BUAT INDEX UNTUK PERFORMA YANG LEBIH BAIK
-- ============================================================
-- Index untuk pencarian berdasarkan NIP (sering digunakan untuk lookup)
CREATE INDEX IF NOT EXISTS idx_pegawai_nip ON public.pegawai(nip);

-- Index untuk pencarian berdasarkan nama (untuk search/filter)
CREATE INDEX IF NOT EXISTS idx_pegawai_nama ON public.pegawai(nama_pegawai);

-- Index untuk filter berdasarkan jenis pegawai
CREATE INDEX IF NOT EXISTS idx_pegawai_jenis ON public.pegawai(jenis_pegawai);

-- Index untuk filter berdasarkan bidang
CREATE INDEX IF NOT EXISTS idx_pegawai_bidang ON public.pegawai(bidang);

-- Index untuk filter berdasarkan jenis kelamin
CREATE INDEX IF NOT EXISTS idx_pegawai_jenis_kelamin ON public.pegawai(jenis_kelamin);

-- Index untuk sorting berdasarkan created_at
CREATE INDEX IF NOT EXISTS idx_pegawai_created_at ON public.pegawai(created_at DESC);

-- ============================================================
-- 3. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE public.pegawai ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. BUAT RLS POLICY
-- ============================================================
-- Hapus policy lama jika ada (untuk menghindari duplikasi)
DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON public.pegawai;
DROP POLICY IF EXISTS "Allow all operations for anon users" ON public.pegawai;

-- Policy untuk authenticated users (user yang sudah login)
CREATE POLICY "Allow all operations for authenticated users" 
ON public.pegawai
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Policy untuk anon users (untuk development/testing)
-- HATI-HATI: Policy ini memungkinkan semua orang (termasuk yang tidak login) 
-- untuk membaca, menambah, mengubah, dan menghapus data!
-- UNCOMMENT baris di bawah untuk development, COMMENT untuk production
CREATE POLICY "Allow all operations for anon users" 
ON public.pegawai
FOR ALL
TO anon
USING (true)
WITH CHECK (true);

-- ============================================================
-- ALTERNATIF: Policy yang lebih aman untuk production
-- ============================================================
-- Uncomment policy di bawah ini untuk production (lebih aman)
-- Dan comment policy "Allow all operations for anon users" di atas

-- CREATE POLICY "Allow read for anon users" 
-- ON public.pegawai
-- FOR SELECT
-- TO anon
-- USING (true);

-- CREATE POLICY "Allow insert for anon users" 
-- ON public.pegawai
-- FOR INSERT
-- TO anon
-- WITH CHECK (true);

-- CREATE POLICY "Allow update for anon users" 
-- ON public.pegawai
-- FOR UPDATE
-- TO anon
-- USING (true)
-- WITH CHECK (true);

-- CREATE POLICY "Allow delete for anon users" 
-- ON public.pegawai
-- FOR DELETE
-- TO anon
-- USING (true);

-- ============================================================
-- 5. BUAT FUNCTION UNTUK AUTO UPDATE updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ============================================================
-- 6. BUAT TRIGGER UNTUK AUTO UPDATE updated_at
-- ============================================================
-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS update_pegawai_updated_at ON public.pegawai;

-- Buat trigger baru
CREATE TRIGGER update_pegawai_updated_at 
    BEFORE UPDATE ON public.pegawai
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 7. SET KOLOM jenis_kelamin SEBAGAI NOT NULL (OPSIONAL)
-- ============================================================
-- HATI-HATI: Uncomment baris di bawah HANYA jika semua data
-- sudah memiliki nilai jenis_kelamin, atau jika tabel masih kosong
-- 
-- ALTER TABLE public.pegawai 
-- ALTER COLUMN jenis_kelamin SET NOT NULL;

-- ============================================================
-- 8. VERIFIKASI
-- ============================================================
-- Setelah menjalankan script, verifikasi dengan query berikut:
-- SELECT * FROM public.pegawai LIMIT 1;

-- Untuk melihat struktur tabel lengkap:
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'pegawai' 
-- ORDER BY ordinal_position;

-- ============================================================
-- CATATAN PENTING:
-- ============================================================
-- 1. Field di database menggunakan snake_case (nama_pegawai)
--    sedangkan di JavaScript menggunakan camelCase (namaPegawai)
--    Script JavaScript sudah menangani konversi otomatis
--
-- 2. Untuk production, pastikan untuk:
--    - Comment policy "Allow all operations for anon users"
--    - Uncomment policy yang lebih aman di bagian 4
--    - Atau buat policy custom sesuai kebutuhan bisnis
--
-- 3. Untuk testing, Anda bisa insert data dummy:
--    INSERT INTO public.pegawai (
--        nama_pegawai, jenis_pegawai, nip, jenis_kelamin, pangkat_golongan,
--        jabatan_dinas, jabatan_keuangan, bidang
--    ) VALUES (
--        'Test Pegawai', 'PNS', '123456789', 'Laki-Laki', 'Pembina (IV/a)',
--        'Kepala Seksi', 'PA', 'Data dan Statistik'
--    );
--
-- 4. Untuk melihat struktur tabel:
--    \d public.pegawai
--
-- 5. Untuk melihat semua policy:
--    SELECT * FROM pg_policies WHERE tablename = 'pegawai';
--
-- ============================================================
-- SELESAI - Script siap digunakan!
-- ============================================================

-- ============================================================
-- 9. BUAT TABEL MASTER NAMA DINAS (KOP SURAT)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.nama_dinas (
    id uuid primary key default gen_random_uuid(),
    instansi text not null,
    perangkat_daerah text not null,
    alamat text not null,
    kota text,
    provinsi text,
    kode_pos text,
    telepon text,
    faksimile text,
    laman text,
    email text,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Auto update updated_at
create or replace function public.set_updated_at_nama_dinas()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tr_set_updated_at_nama_dinas on public.nama_dinas;
create trigger tr_set_updated_at_nama_dinas
before update on public.nama_dinas
for each row execute function public.set_updated_at_nama_dinas();

-- Enable RLS (sesuaikan policy untuk production)
alter table public.nama_dinas enable row level security;

-- Development policy (allow all)
drop policy if exists "Allow all on nama_dinas for anon" on public.nama_dinas;
create policy "Allow all on nama_dinas for anon"
on public.nama_dinas
for all
to anon
using (true)
with check (true);

-- ============================================================
-- 10. BUAT TABEL SPD (SURAT PERINTAH DINAS)
-- ============================================================
create table if not exists public.spd (
    id uuid primary key default gen_random_uuid(),
    lembar_ke integer default 1,
    kode_no text,
    nomor_spd text not null,
    nomor_urut_spd integer,
    pejabat_pembuat_komitmen_id uuid,
    pegawai_id uuid,
    pangkat_golongan text,
    jabatan_instansi text,
    tingkat_biaya text,
    maksud_perjalanan_dinas text,
    alat_angkut text,
    tempat_berangkat text,
    tempat_tujuan text,
    lamanya_perjalanan integer default 1,
    tanggal_berangkat date,
    tanggal_kembali date,
    pengikut jsonb default '[]'::jsonb,
    pembebanan_instansi text,
    pembebanan_akun text,
    dikeluarkan_di text,
    tanggal_dikeluarkan date,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Auto update updated_at
create or replace function public.set_updated_at_spd()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tr_set_updated_at_spd on public.spd;
create trigger tr_set_updated_at_spd
before update on public.spd
for each row execute function public.set_updated_at_spd();

-- Enable RLS (sesuaikan policy untuk production)
alter table public.spd enable row level security;

-- Development policy (allow all)
drop policy if exists "Allow all on spd for anon" on public.spd;
create policy "Allow all on spd for anon"
on public.spd
for all
to anon
using (true)
with check (true);

-- ============================================================
-- 11. BUAT TABEL RINCIAN BIAYA PERJALANAN DINAS
-- ============================================================
create table if not exists public.rincian_biaya (
    id uuid primary key default gen_random_uuid(),
    spd_id uuid,
    spd_nomor text,
    tanggal text,
    nama_pegawai text,
    nip_pegawai text,
    tujuan_tanggal text,
    items jsonb default '[]'::jsonb,
    payment jsonb default '{}'::jsonb,
    summary jsonb default '{}'::jsonb,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Auto update updated_at
create or replace function public.set_updated_at_rincian_biaya()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tr_set_updated_at_rincian_biaya on public.rincian_biaya;
create trigger tr_set_updated_at_rincian_biaya
before update on public.rincian_biaya
for each row execute function public.set_updated_at_rincian_biaya();

-- Enable RLS (sesuaikan policy untuk production)
alter table public.rincian_biaya enable row level security;

-- Development policy (allow all)
drop policy if exists "Allow all on rincian_biaya for anon" on public.rincian_biaya;
create policy "Allow all on rincian_biaya for anon"
on public.rincian_biaya
for all
to anon
using (true)
with check (true);

-- ============================================================
-- 12. BUAT TABEL PENGELUARAN RIIL
-- ============================================================
create table if not exists public.pengeluaran_riil (
    id uuid primary key default gen_random_uuid(),
    header jsonb default '{}'::jsonb,
    items jsonb default '[]'::jsonb,
    payment jsonb default '{}'::jsonb,
    summary jsonb default '{}'::jsonb,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Auto update updated_at
create or replace function public.set_updated_at_pengeluaran_riil()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tr_set_updated_at_pengeluaran_riil on public.pengeluaran_riil;
create trigger tr_set_updated_at_pengeluaran_riil
before update on public.pengeluaran_riil
for each row execute function public.set_updated_at_pengeluaran_riil();

-- Indexes
create index if not exists idx_pengeluaran_riil_created_at on public.pengeluaran_riil(created_at desc);
create index if not exists idx_pengeluaran_riil_spd_id on public.pengeluaran_riil((header->>'spdId'));

-- Enable RLS (sesuaikan policy untuk production)
alter table public.pengeluaran_riil enable row level security;

-- Development policy (allow all)
drop policy if exists "Allow all on pengeluaran_riil for anon" on public.pengeluaran_riil;
create policy "Allow all on pengeluaran_riil for anon"
on public.pengeluaran_riil
for all
to anon
using (true)
with check (true);

-- ============================================================
-- 13. BUAT TABEL LAPORAN PERJALANAN DINAS
-- ============================================================
create table if not exists public.laporan_perjalanan (
    id uuid primary key default gen_random_uuid(),
    header jsonb default '{}'::jsonb,
    pembuat jsonb default '[]'::jsonb,
    mengetahui jsonb default '{}'::jsonb,
    dokumentasi jsonb default '[]'::jsonb,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Auto update updated_at
create or replace function public.set_updated_at_laporan_perjalanan()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tr_set_updated_at_laporan_perjalanan on public.laporan_perjalanan;
create trigger tr_set_updated_at_laporan_perjalanan
before update on public.laporan_perjalanan
for each row execute function public.set_updated_at_laporan_perjalanan();

-- Indexes
create index if not exists idx_laporan_perjalanan_created_at on public.laporan_perjalanan(created_at desc);

-- Enable RLS (sesuaikan policy untuk production)
alter table public.laporan_perjalanan enable row level security;

-- Development policy (allow all)
drop policy if exists "Allow all on laporan_perjalanan for anon" on public.laporan_perjalanan;
create policy "Allow all on laporan_perjalanan for anon"
on public.laporan_perjalanan
for all
to anon
using (true)
with check (true);
