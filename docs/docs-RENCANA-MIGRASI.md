# Rencana migrasi React-TS (ACUAN UTAMA)

Ditetapkan 25 Des 2026. Dokumen ini dan tab **Rencana** di menu React-TS adalah acuan utama migrasi. Bila catatan lain (termasuk acuan dan audit lama) berbeda, ikuti dokumen ini.

## Aturan
1. Setiap pekerjaan migrasi disebut gelombangnya di CHANGELOG.
2. Modul belum React (gelombang 5) baru dimulai setelah gelombang 0, 1, dan 2 berstatus Selesai. PKL yang sedang berjalan boleh dituntaskan.
3. Gelombang ditandai Selesai hanya bila syarat lulusnya terbukti, dengan persetujuan pemilik aplikasi.
4. Rencana diubah lewat `react/src/features/migrasi/data.ts` dan dokumen ini sekaligus, dengan persetujuan pemilik aplikasi.

## Gelombang

### 0. Baseline dan kontrak
- Prioritas: P0
- Lulus bila: Sambungan global, data, dan peran terdata; tes awal lulus.

### 1. Fondasi aplikasi
- Prioritas: P0
- Lulus bila: Lint, tes, dan build lulus. Komponen bersama dan router React-TS ada.

### 2. Batas server dan data
- Prioritas: P0
- Lulus bila: Izin per peran dan kontrak fungsi teruji; cadangan teruji.

### 3. Modul yang sebagian React
- Prioritas: P1
- Lulus bila: Fitur dan data sama seperti sebelumnya.

### 4. PKL
- Prioritas: P1
- Lulus bila: Peta, absensi, jurnal, nilai, dan rekap lulus per peran.

### 5. Modul belum React
- Prioritas: P1
- Lulus bila: Alur penting diuji per peran dan per sekolah.

### 6. Pembersihan dan rilis
- Prioritas: P2
- Lulus bila: Kode lama dihapus setelah tak ada pemanggil; rollback siap.

## Gerbang sebelum rilis
- Sambungan lama (window) tidak dihapus sebelum pemanggilnya diganti.
- npm run lint, test, dan build lulus; periksa, audit izin, dan uji-semua lulus.
- Pendengar ketukan, pewaktu, dan pengamat dibersihkan saat layar ditutup.
- Kunci dan bentuk data di perangkat tetap terbaca versi baru.
- Versi bundel dan cache bisa dikembalikan bila bermasalah.

## Pemeriksaan
- `node tools/uji-rencana.mjs` (ikut dalam periksa.mjs dan uji-semua.mjs): dokumen sama dengan menu dan urutan dipatuhi.
- `node tools/migration-safety-gate.mjs --full`: sebelum menandai gelombang Selesai.

Yang tidak bisa dicek otomatis (izin per peran, uji di HP, rollback) tetap diperiksa manual.
