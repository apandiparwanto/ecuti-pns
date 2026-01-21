const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Login
router.post('/login', async (req, res) => {
  const { nip, password } = req.body;
  const result = await pool.query(
    'SELECT id, nip, nama, is_ppk, is_admin FROM pegawai WHERE nip = $1',
    [nip]
  );
  res.json(result.rows[0] || { error: 'User not found' });
});

// Ajukan cuti
router.post('/pengajuan', async (req, res) => {
  const { pegawai_id, jenis_cuti, tanggal_mulai, tanggal_selesai, alasan } = req.body;
  const kode = 'CUTI-' + Date.now();
  
  // Hitung selisih hari
  const mulai = new Date(tanggal_mulai);
  const selesai = new Date(tanggal_selesai);
  const lamaHari = Math.ceil((selesai - mulai) / (1000 * 60 * 60 * 24)) + 1;
  
  const result = await pool.query(
    `INSERT INTO pengajuan_cuti 
     (kode_pengajuan, pegawai_id, jenis_cuti, tanggal_mulai, tanggal_selesai, lama_hari, alasan, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
     RETURNING *`,
    [kode, pegawai_id, jenis_cuti, tanggal_mulai, tanggal_selesai, lamaHari, alasan]
  );
  res.json(result.rows[0]);
});

// Get pengajuan saya
router.get('/pengajuan/:pegawai_id', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM pengajuan_cuti WHERE pegawai_id = $1 ORDER BY created_at DESC',
    [req.params.pegawai_id]
  );
  res.json(result.rows);
});

module.exports = router;