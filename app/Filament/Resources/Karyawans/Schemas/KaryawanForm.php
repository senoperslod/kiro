<?php

namespace App\Filament\Resources\Karyawans\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class KaryawanForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Data Inti')
                    ->description('Identitas utama karyawan dan PIN mesin fingerprint.')
                    ->icon('heroicon-o-identification')
                    ->columns(2)
                    ->schema([
                        TextInput::make('nik')
                            ->label('NIK Karyawan')
                            ->helperText('Nomor induk karyawan internal (unik).')
                            ->required()
                            ->maxLength(30)
                            ->unique(ignoreRecord: true),
                        TextInput::make('fingerprint_pin')
                            ->label('PIN Fingerprint (X100-C)')
                            ->helperText('User ID / PIN karyawan di mesin Solution X100-C. Wajib agar absensi ter-mapping.')
                            ->numeric()
                            ->maxLength(20)
                            ->unique(ignoreRecord: true),
                        TextInput::make('nama_lengkap')
                            ->label('Nama Lengkap')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),
                        FileUpload::make('foto')
                            ->label('Foto Karyawan')
                            ->image()
                            ->avatar()
                            ->imageEditor()
                            ->directory('karyawan-foto')
                            ->maxSize(2048)
                            ->columnSpanFull(),
                    ]),

                Section::make('Data Pribadi')
                    ->icon('heroicon-o-user')
                    ->columns(2)
                    ->collapsible()
                    ->schema([
                        TextInput::make('nik_ktp')
                            ->label('NIK KTP')
                            ->numeric()
                            ->maxLength(20),
                        TextInput::make('tempat_lahir')
                            ->label('Tempat Lahir')
                            ->maxLength(255),
                        DatePicker::make('tanggal_lahir')
                            ->label('Tanggal Lahir')
                            ->native(false)
                            ->displayFormat('d M Y'),
                        Select::make('jenis_kelamin')
                            ->label('Jenis Kelamin')
                            ->options([
                                'L' => 'Laki-laki',
                                'P' => 'Perempuan',
                            ])
                            ->native(false),
                        Select::make('agama')
                            ->label('Agama')
                            ->options([
                                'Islam' => 'Islam',
                                'Kristen' => 'Kristen',
                                'Katolik' => 'Katolik',
                                'Hindu' => 'Hindu',
                                'Buddha' => 'Buddha',
                                'Konghucu' => 'Konghucu',
                            ])
                            ->native(false),
                        Select::make('status_pernikahan')
                            ->label('Status Pernikahan')
                            ->options([
                                'Lajang' => 'Lajang',
                                'Menikah' => 'Menikah',
                                'Cerai' => 'Cerai',
                            ])
                            ->native(false),
                        TextInput::make('no_hp')
                            ->label('No. HP')
                            ->tel()
                            ->maxLength(20),
                        TextInput::make('email')
                            ->label('Email')
                            ->email()
                            ->maxLength(255)
                            ->unique(ignoreRecord: true),
                        Textarea::make('alamat')
                            ->label('Alamat')
                            ->rows(3)
                            ->columnSpanFull(),
                    ]),

                Section::make('Data Kepegawaian')
                    ->icon('heroicon-o-briefcase')
                    ->columns(2)
                    ->schema([
                        Select::make('departemen_id')
                            ->label('Departemen')
                            ->relationship('departemen', 'nama')
                            ->searchable()
                            ->preload()
                            ->createOptionForm([
                                TextInput::make('kode')->label('Kode')->required()->maxLength(20),
                                TextInput::make('nama')->label('Nama')->required(),
                            ]),
                        Select::make('jabatan_id')
                            ->label('Jabatan')
                            ->relationship('jabatan', 'nama')
                            ->searchable()
                            ->preload()
                            ->createOptionForm([
                                TextInput::make('nama')->label('Nama Jabatan')->required(),
                            ]),
                        DatePicker::make('tanggal_masuk')
                            ->label('Tanggal Masuk')
                            ->native(false)
                            ->displayFormat('d M Y'),
                        Select::make('status_karyawan')
                            ->label('Status Karyawan')
                            ->options([
                                'Tetap' => 'Tetap',
                                'Kontrak' => 'Kontrak',
                                'Probation' => 'Probation',
                                'Magang' => 'Magang',
                            ])
                            ->default('Probation')
                            ->native(false)
                            ->required(),
                        TextInput::make('cabang')
                            ->label('Cabang / Lokasi')
                            ->maxLength(255),
                        Toggle::make('is_active')
                            ->label('Karyawan Aktif')
                            ->default(true)
                            ->inline(false),
                    ]),

                Section::make('Data Payroll')
                    ->description('Opsional, digunakan untuk modul penggajian nanti.')
                    ->icon('heroicon-o-banknotes')
                    ->columns(2)
                    ->collapsed()
                    ->schema([
                        TextInput::make('npwp')
                            ->label('NPWP')
                            ->maxLength(30),
                        TextInput::make('bank')
                            ->label('Nama Bank')
                            ->maxLength(255),
                        TextInput::make('no_rekening')
                            ->label('No. Rekening')
                            ->maxLength(50),
                        TextInput::make('bpjs_kesehatan')
                            ->label('BPJS Kesehatan')
                            ->maxLength(30),
                        TextInput::make('bpjs_ketenagakerjaan')
                            ->label('BPJS Ketenagakerjaan')
                            ->maxLength(30),
                    ]),
            ]);
    }
}
