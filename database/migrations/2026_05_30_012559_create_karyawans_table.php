<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('karyawans', function (Blueprint $table) {
            $table->id();

            // Data Inti
            $table->string('nik', 30)->unique()->comment('NIK karyawan internal');
            $table->string('fingerprint_pin', 20)->nullable()->unique()
                ->comment('User ID / PIN di mesin fingerprint Solution X100-C');
            $table->string('nama_lengkap');
            $table->string('foto')->nullable();

            // Data Pribadi
            $table->string('nik_ktp', 20)->nullable();
            $table->string('tempat_lahir')->nullable();
            $table->date('tanggal_lahir')->nullable();
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->string('agama')->nullable();
            $table->enum('status_pernikahan', ['Lajang', 'Menikah', 'Cerai'])->nullable();
            $table->string('no_hp', 20)->nullable();
            $table->string('email')->nullable()->unique();
            $table->text('alamat')->nullable();

            // Data Kepegawaian
            $table->foreignId('departemen_id')->nullable()->constrained('departemens')->nullOnDelete();
            $table->foreignId('jabatan_id')->nullable()->constrained('jabatans')->nullOnDelete();
            $table->date('tanggal_masuk')->nullable();
            $table->enum('status_karyawan', ['Tetap', 'Kontrak', 'Probation', 'Magang'])->default('Probation');
            $table->string('cabang')->nullable();

            // Data Payroll (untuk modul berikutnya)
            $table->string('npwp', 30)->nullable();
            $table->string('bank')->nullable();
            $table->string('no_rekening', 50)->nullable();
            $table->string('bpjs_kesehatan', 30)->nullable();
            $table->string('bpjs_ketenagakerjaan', 30)->nullable();

            // Status
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index('nama_lengkap');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('karyawans');
    }
};
