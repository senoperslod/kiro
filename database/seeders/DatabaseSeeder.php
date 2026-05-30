<?php

namespace Database\Seeders;

use App\Models\Departemen;
use App\Models\Jabatan;
use App\Models\Karyawan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin user untuk login ke panel Filament
        User::updateOrCreate(
            ['email' => 'admin@hr.test'],
            [
                'name' => 'Admin HR',
                'password' => Hash::make('password'),
            ]
        );

        // Master Departemen
        $departemens = [
            ['kode' => 'HRD', 'nama' => 'Human Resources'],
            ['kode' => 'IT', 'nama' => 'Teknologi Informasi'],
            ['kode' => 'FIN', 'nama' => 'Keuangan'],
            ['kode' => 'OPS', 'nama' => 'Operasional'],
            ['kode' => 'MKT', 'nama' => 'Pemasaran'],
            ['kode' => 'PROD', 'nama' => 'Produksi'],
        ];
        foreach ($departemens as $d) {
            Departemen::updateOrCreate(['kode' => $d['kode']], $d);
        }

        // Master Jabatan
        $jabatans = [
            'Direktur', 'Manajer', 'Supervisor', 'Staff', 'Admin', 'Operator',
        ];
        foreach ($jabatans as $j) {
            Jabatan::firstOrCreate(['nama' => $j]);
        }

        // Contoh data karyawan
        $hrd = Departemen::where('kode', 'HRD')->first();
        $it = Departemen::where('kode', 'IT')->first();
        $manajer = Jabatan::where('nama', 'Manajer')->first();
        $staff = Jabatan::where('nama', 'Staff')->first();

        $samples = [
            [
                'nik' => 'EMP-0001',
                'fingerprint_pin' => '1',
                'nama_lengkap' => 'Budi Santoso',
                'email' => 'budi@hr.test',
                'jenis_kelamin' => 'L',
                'departemen_id' => $hrd?->id,
                'jabatan_id' => $manajer?->id,
                'status_karyawan' => 'Tetap',
                'tanggal_masuk' => '2020-01-15',
                'cabang' => 'Kantor Pusat',
            ],
            [
                'nik' => 'EMP-0002',
                'fingerprint_pin' => '2',
                'nama_lengkap' => 'Siti Aminah',
                'email' => 'siti@hr.test',
                'jenis_kelamin' => 'P',
                'departemen_id' => $it?->id,
                'jabatan_id' => $staff?->id,
                'status_karyawan' => 'Kontrak',
                'tanggal_masuk' => '2022-06-01',
                'cabang' => 'Kantor Pusat',
            ],
        ];
        foreach ($samples as $s) {
            Karyawan::updateOrCreate(['nik' => $s['nik']], $s);
        }
    }
}
