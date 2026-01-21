const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const sql = `
CREATE TABLE IF NOT EXISTS pegawai (
  id SERIAL PRIMARY KEY,
  nip VARCHAR(18) UNIQUE NOT NULL,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  pangkat_golongan VARCHAR(50),
  jabatan VARCHAR(100),
  unit_kerja VARCHAR(100),
  atasan_langsung_id INTEGER REFERENCES pegawai(id),
  is_ppk BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  tanggal_mulai_kerja DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kuota_cuti (
  id SERIAL PRIMARY KEY,
  pegawai_id INTEGER NOT NULL REFERENCES pegawai(id),
  tahun INTEGER NOT NULL,
  hak_cuti_tahunan INTEGER DEFAULT 12,
  terpakai_cuti_tahunan INTEGER DEFAULT 0,
  sisa_n1 INTEGER DEFAULT 0,
  sisa_n2 INTEGER DEFAULT 0,
  hak_cuti_besar BOOLEAN DEFAULT FALSE,
  tanggal_cuti_besar_terakhir DATE,
  ditangguhkan BOOLEAN DEFAULT FALSE,
  alasan_penangguhan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(pegawai_id, tahun)
);

CREATE TABLE IF NOT EXISTS pengajuan_cuti (
  id SERIAL PRIMARY KEY,
  kode_pengajuan VARCHAR(20) UNIQUE NOT NULL,
  pegawai_id INTEGER NOT NULL REFERENCES pegawai(id),
  jenis_cuti VARCHAR(50) NOT NULL,
  tanggal_mulai DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  lama_hari INTEGER NOT NULL,
  alasan TEXT NOT NULL,
  alamat_selama_cuti TEXT,
  telepon_selama_cuti VARCHAR(20),
  dokumen_pendukung JSONB DEFAULT '[]',
  status VARCHAR(20) DEFAULT 'DRAFT',
  disetujui_atasan_id INTEGER REFERENCES pegawai(id),
  disetujui_ppk_id INTEGER REFERENCES pegawai(id),
  tanggal_persetujuan_atasan TIMESTAMP,
  tanggal_persetujuan_ppk TIMESTAMP,
  catatan_penolakan TEXT,
  surat_dokter_path VARCHAR(255),
  tanggal_surat_dokter DATE,
  persetujuan_bkn_nomor VARCHAR(100),
  persetujuan_bkn_tanggal DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

async function setup() {
  try {
    await pool.query(sql);
    console.log('✅ Database tables created');
    
    // Insert admin user
    await pool.query(`
      INSERT INTO pegawai (nip, nama, email, password_hash, jabatan, unit_kerja, is_admin, tanggal_mulai_kerja)
      VALUES ('admin001', 'Admin Sistem', 'admin@ecuti.go.id', '$2b$10$hash', 'Admin', 'IT', true, '2020-01-01')
      ON CONFLICT (nip) DO NOTHING;
    `);
    console.log('✅ Admin user created');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

setup();