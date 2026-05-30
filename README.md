# HR Management

Aplikasi HR Management berbasis web untuk perusahaan skala kecil (~144 karyawan).
Dibangun dengan **Laravel 13** + **Filament 5** sebagai panel admin internal (HR/Admin).

Modul yang sudah tersedia saat ini berfokus pada **Data Karyawan**, dengan persiapan
field untuk integrasi mesin fingerprint **Solution X100-C** (berbasis protokol ZKTeco).

## Tech Stack

| Komponen | Teknologi |
|----------|-----------|
| Backend | Laravel 13 (PHP 8.4) |
| Admin Panel | Filament 5 |
| Database | SQLite (dev) / MySQL (produksi) |
| Integrasi absensi | Mesin fingerprint Solution X100-C (protokol ZKTeco) — *rencana modul berikutnya* |

## Fitur Saat Ini

- **Data Karyawan (CRUD)** — data inti, pribadi, kepegawaian, dan payroll
  - Field `fingerprint_pin` untuk memetakan karyawan ke User ID di mesin X100-C
  - Upload foto, dropdown relasi Departemen & Jabatan, filter, dan pencarian
- **Master Departemen** (kode, nama, keterangan)
- **Master Jabatan** (nama, keterangan)
- Grup navigasi: *Kepegawaian* & *Master Data*

## Struktur Utama

```
app/
├── Models/                  # Karyawan, Departemen, Jabatan, User
└── Filament/Resources/      # Resource Filament (Form, Table, Pages) per modul
database/
├── migrations/              # Skema tabel karyawans, departemens, jabatans
└── seeders/                 # Data master + contoh karyawan + admin user
```

## Cara Menjalankan (Lokal)

```bash
# 1. Install dependency
composer install

# 2. Siapkan environment
cp .env.example .env
php artisan key:generate

# 3. Siapkan database (default SQLite)
touch database/database.sqlite
php artisan migrate --seed

# 4. Symlink storage (untuk foto karyawan)
php artisan storage:link

# 5. Jalankan
php artisan serve
```

Panel admin tersedia di `/admin`.

**Akun admin default (hasil seeder):**

- Email: `admin@hr.test`
- Password: `password`

> Ganti kredensial default ini sebelum dipakai di lingkungan nyata.

## Roadmap

- [ ] Integrasi tarik data absensi dari mesin Solution X100-C (pull mode / ADMS)
- [ ] Modul Absensi & Kehadiran
- [ ] Modul Cuti & Izin
- [ ] Modul Penggajian (Payroll)
