# Phase 1: audit sumber dan blueprint migrasi React-TS

> Untuk urutan dan syarat migrasi, acuan utama adalah `docs-RENCANA-MIGRASI.md`.

> Dilengkapi 19 Des 2026 oleh `docs-AUDIT-ARSITEKTUR.md` (peta dependensi, database, API, autentikasi, hak akses, modul, performa, keamanan; angka diperbarui). Angka di dokumen ini adalah keadaan 15 Des.

Mengikuti `docs-ACUAN-RUANG-VOKASI.md`. Audit dilakukan pada zip `tbsm-terbaru.zip` (15 Des 2026) dengan membaca kode dan menjalankan uji. Angka di bawah hasil hitungan langsung, bukan perkiraan.

## Yang belum diaudit
- Izin dan data di server Appwrite asli (butuh Console atau API key); yang dipakai di sini hanya `appwrite.json` dan laporan Console yang sudah pernah dikirim.
- Neon, Google Drive, dan fungsi yang sudah terpasang: dibaca dari kodenya, belum dicoba.
- Performa nyata di HP (waktu muat, memori): belum diukur.
- Uji end-to-end berperamban untuk React: belum ada.

## Inventaris
| Hal | Temuan |
|---|---|
| Halaman HTML | 24 (aplikasi utama `index.html` memuat 147 tag `<script>` berurutan) |
| JS aplikasi | 144 berkas di `js/`, sekitar 3,0 MB; dua di antaranya hasil build React (`pkl-peta-react.js` 390 KB, `pkl-siswa-react.js` 200 KB) |
| Berkas terbesar (tulisan tangan) | `pkl.js` 126 KB, `banksoal.js` 112 KB, `observasi-ukk.js` 96 KB, `publik.js` 81 KB, `akademik.js` 76 KB, `absen-selfie.js` 72 KB |
| TypeScript | 25 berkas di `react/src` (sekitar 47 KB), `strict: true`, tanpa `any` dan tanpa `@ts-ignore` |
| Sudah React-TS | Peta PKL, Kehadiran bulanan, Penempatan cepat, Ringkasan, Pengaturan, Koreksi absen |
| Dependensi React | react 19.2.0, react-dom, leaflet 1.9.4, react-leaflet 5.0.0; dev: vite 7.3.8, vitest 3.2.7, eslint 9, typescript 5.9.3 |
| Dependensi luar di halaman | SDK Appwrite 16.0.2 dari jsDelivr (dengan SRI dan CSP) |
| Backend | Appwrite (19 koleksi), 3 Function: `akun-admin`, `cbt`, `foto-drive`; Neon lewat fungsi `cbt` |
| Variabel lingkungan fungsi | `NEON_URL`, `NEON_POOL`, `DRIVE_FOLDER_ID`, `DB_ID`, `ADMIN_EMAIL`, `WAJIB_VERIF`, `CBT_*`, `SEB_*`, dan lainnya (semua di server, tidak ada di frontend) |
| Uji | 111 berkas `tools/uji-*.mjs` + 4 berkas Playwright `*.py`; `uji-semua.mjs`: **110 dari 110 lolos**; React: satu berkas uji (`hitung.test.ts`) |
| CI | `pages.yml`: lint, uji, build React, cek hasil build sama dengan sumber, lalu periksa, rilis, audit izin, uji semua, bangun `dist/` |

Koleksi Appwrite (tanda * = document security aktif di `appwrite.json`): akun, hasil*, lkpd*, lkpd_modules*, lkpd_bukti*, observasi*, banksoal, soal_sesi, soal_hasil*, uid_map, soal_run*, soal_kunci, audit, akademik, akademik_sdm, alumni, pkl, pkl_catat*, pkl_nilai. Catatan: `pkl_nilai` di berkas masih tanpa tanda; status di server dibahas di langkah izin PKL.

## Temuan arsitektur
1. **Dua dunia berdampingan.** Aplikasi utama memakai skrip global berurutan; React hanya "pulau" untuk PKL yang dipasang lewat build ke `js/`. Tidak ada router, shell, atau lapisan data bersama di sisi React.
2. **Akses database tersebar.** 19 berkas di `js/` memanggil API database langsung (a.l. `core.js`, `akademik.js`, `banksoal.js`, `pkl.js`, `alumni.js`, `kepsek.js`, `ujian-server.js`, `neon-db.js`). Belum ada lapisan repository tunggal; `core.js` dan `data.js` adalah kandidat titik pusatnya.
3. **Ketergantungan global.** Sekitar 170 penugasan `window.*` di 55 berkas; urutan tag `<script>` menentukan keberhasilan.
4. **Penyimpanan lokal.** 45 berkas memakai `localStorage`; IndexedDB hanya di `soal-gambar.js`. Antrean offline ada di `pwa.js`; belum dipetakan konfliknya.
5. **Keamanan tampilan.** 98 pemakaian `innerHTML` di `js/` (perlu peninjauan pelolosan teks per berkas). CSP aktif dan tanpa atribut `onclick` di `index.html`; 2 berkas di `js/` masih memuat teks `onclick=` dan perlu dicek apakah itu string yang dirender atau hanya komentar.
6. **Izin.** Risiko yang diterima di `tools/audit-izin.baseline.json`: `BACA-USERS:pkl`. Pembatasan data PKL per pembimbing sedang dikerjakan terpisah.
7. **TypeScript baru berlaku di `react/`.** Seluruh `js/` tetap JavaScript; tidak ada validasi skema pada data dari Appwrite (tipe di `react/src/types/tipe.ts` ditulis manual).

## Risiko dan mitigasi
- **Regresi di HP guru/siswa**: migrasi per modul, perilaku lama dipertahankan, uji `uji-semua` wajib hijau, rollback = pasang zip sebelumnya lewat `up.sh`.
- **Ukuran bundle**: dua bundle React sudah 590 KB gabungan (Leaflet dan React di masing-masing). Pulau baru sebaiknya berbagi pustaka (chunk bersama) atau dimuat malas (`muat-malas`).
- **Bocor antarsekolah**: tiap repository baru wajib memakai kunci sekolah dan diuji izinnya (`tools/izin-sekolah.mjs`, `audit-izin.mjs`).
- **Beban kerja dari HP**: tiap tahap harus selesai dengan satu perintah `up.sh`; tidak menambah langkah build manual di Termux (build tetap di CI).
- **Dependensi berlebih**: tambah satu per satu dengan alasan tertulis.

## Blueprint urutan (usulan, menunggu persetujuan)
Prinsip: pulau React tumbuh dari PKL, bukan tulis ulang. Router baru dipasang saat ada lebih dari satu layar React berdiri sendiri.

1. **Tahap A: fondasi di `react/src`** (tanpa dependensi baru): pindah ke `app/`, `features/pkl/`, `services/`, `types/`, `utils/`; tambah `ErrorBoundary`; satu klien Appwrite bertipe untuk PKL (repository) agar komponen tidak memanggil database. Hasil: perilaku PKL tidak berubah, uji lama tetap lolos.
2. **Tahap B: validasi data luar**: Zod untuk dokumen `pkl*` (hanya dependensi baru: `zod`), lalu uji bahwa data lama yang ada tetap lolos skema.
3. **Tahap C: komponen bersama**: Button, Modal, Toast, EmptyState, ErrorState, ConfirmDialog dengan token CSS yang sudah ada; dipakai ulang oleh PKL.
4. **Tahap D: modul berikutnya**, berurutan dari yang kecil dan terisolasi: Alumni (32 KB), lalu Akademik (114 KB); LKPD, Observasi, Bank soal, CBT paling akhir karena besar dan terkait ujian.
5. **Evaluasi belakangan, hanya bila ada kebutuhan nyata**: TanStack Query (cache dan sinkron), React Hook Form (form besar seperti editor LKPD), TanStack Table (rekap besar), Playwright untuk React, Prettier, Workbox. Zustand dan Tailwind belum diperlukan.

Keputusan yang perlu persetujuan sebelum tahap A: (1) boleh memindah struktur folder `react/src`; (2) boleh menambah `zod`; (3) modul setelah PKL: Alumni dulu atau yang lain.
