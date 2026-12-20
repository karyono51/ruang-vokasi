# Acuan pengembangan Ruang Vokasi (React + TypeScript)

Naskah lengkap: `docs/acuan/Acuan_Pengembangan_Ruang_Vokasi.txt` (Master Prompt Final, "Transformasi Total Arsitektur Ruang Vokasi"). Berkas itu disimpan apa adanya sebagai pegangan arah; catatan ini merangkum isinya dan membandingkannya dengan kondisi repo. Folder `docs/` tidak ikut terbit ke `dist/`.

## Tujuan acuan
Mengembangkan Ruang Vokasi menjadi aplikasi React + TypeScript (strict) yang modular, aman, dan siap produksi, lewat **migrasi bertahap**, bukan tulis ulang total. Fitur, data, dan ID database lama dipertahankan.

## Isi pokok
- **Teknologi sasaran**: React 19, TypeScript strict, Vite, React Router, Error Boundary dan Suspense; state: Context, Zustand, TanStack Query (server state dipisah dari client, form, dan auth state); form: React Hook Form + Zod; UI: komponen bersama, design token CSS, Tailwind bila cocok dengan CSS lama; tabel: TanStack Table; uji: Vitest, React Testing Library, Playwright; mutu: ESLint, Prettier.
- **Struktur**: `src/app`, `components`, `features/<modul>` (components, hooks, services, types, schemas, tests), `services` (appwrite, neon, google-drive, api), `stores`, `schemas`, `types`, `utils`, `styles`, `tests`. Tidak semua modul harus identik.
- **Cakupan modul** (daftar pemeriksaan, bukan jaminan semua ada): dashboard, auth, akun, sekolah, guru, siswa, akademik, LKPD dan Editor Guru, observasi, asesmen, bank soal, CBT, nilai, PKL, absensi, jurnal, alumni, tracer, administrasi, alat otomotif, pengaturan, log audit.
- **Backend**: Appwrite (auth, database, storage, functions), Neon PostgreSQL untuk CBT lewat backend (bukan dari browser), Google Drive untuk foto bukti. Pertahankan database ID, collection ID, document ID, atribut, relasi, dan UID. Pola Repository; komponen tampilan tidak memanggil database.
- **Keamanan**: RBAC dan izin per fitur, otorisasi di server, isolasi data antarsekolah, validasi input, audit trail, unggah berkas aman. Menyembunyikan tombol bukan pengamanan. Tidak ada rahasia di frontend.
- **Tahap**: 1 audit sumber, 2 validasi teknologi, 3 inti arsitektur, 4 migrasi fitur, 5 integrasi database (data nyata, bukan mock), 6 keamanan dan performa, 7 pengujian, 8 produksi dan rollback.
- **Strategi aman**: tiap modul melewati audit, pemetaan dependensi, implementasi React-TS, integrasi DB, uji, perbandingan regresi, validasi otorisasi, deploy, dan persiapan rollback. Kode lama baru dihapus setelah pengganti terbukti.
- **CI/CD**: GitHub Actions (install, tsc, ESLint, uji, build, deploy) yang menghentikan deploy bila pemeriksaan gagal; lingkungan dev, staging, produksi terpisah.
- **Larangan**: mengarang hasil audit, mengklaim selesai tanpa uji, menghapus fitur atau mengganti database tanpa persetujuan, mematikan strict, memakai mock sebagai bukti integrasi, menambah dependensi berlebihan.

## Kondisi repo saat ini (dari `react/`, `pages.yml`, README)
Sudah sejalan:
- Folder `react/` dengan React 19.2.0, TypeScript `strict: true`, Vite 7, Vitest, ESLint; CI mengerjakan lint, uji, dan build React sebelum deploy, dan batal bila hasil build di `js/` tidak sama dengan sumber.
- Modul yang sudah React-TS: Peta PKL, Kehadiran bulanan, Penempatan cepat, ringkasan PKL, Pengaturan PKL, Koreksi absen (`react/src`, hasil build `js/pkl-peta-react.js` dan `js/pkl-siswa-react.js`).
- Prinsip yang sudah dijalankan: ID database dipertahankan, migrasi bertahap, isolasi sekolah lewat label dan izin, Neon lewat fungsi server.

Belum ada (di `react/package.json` tidak terpasang): React Router, Zustand, TanStack Query/Table, React Hook Form, Zod, Tailwind, Playwright untuk React, Prettier, Workbox. Sejak tahap A struktur `react/src` berupa `app/`, `features/pkl/`, `types/`, `styles/`. Komponen React hanya menerima data lewat props dari `js/pkl.js`; akses database masih di JavaScript lama, jadi lapisan repository baru bermakna setelah akses itu dipindah. Aplikasi utama masih HTML, CSS, dan JS biasa tanpa bundler (README).

## Hal yang perlu dijaga saat menerapkan
- Pekerjaan dan pemasangan berjalan dari HP (`up.sh`, Termux, GitHub Pages). Tahap yang menambah dependensi atau mengubah alur build harus tetap bisa dipasang dengan satu perintah dan lolos CI.
- CSP (`tools/csp.mjs`, `docs-CSP-DIST.md`): sumber luar baru wajib didaftarkan; tanpa atribut `onclick`.
- Service worker dan cache offline diaudit dulu (`docs-OFFLINE.md`) sebelum diubah; pembaruan tidak boleh merusak data lokal atau sesi.
- Setiap modul yang dimigrasi mempertahankan perilaku lama dan lolos `tools/uji-semua.mjs` serta `tools/audit-izin.mjs`.
- Acuan menyebut dependensi sebagai "evaluasi sesuai kebutuhan"; tambahkan hanya yang memberi manfaat nyata (aturan "jangan instal berlebihan").

## Cara memakai acuan ini
Saat meminta tahap pengembangan baru, tulis "sesuai acuan Ruang Vokasi" lalu sebut tahap atau modulnya (misalnya Phase 1 audit, atau migrasi modul tertentu). Hasil tiap tahap dicatat di `CHANGELOG.md`; fitur yang sudah dan belum dimigrasi dicatat di dokumen ini agar daftar hasil akhir acuan (poin Q) terpenuhi bertahap.

## Daftar migrasi (diperbarui tiap tahap)
- Sudah React-TS: Peta PKL, Kehadiran bulanan, Penempatan cepat, Ringkasan PKL, Pengaturan PKL, Koreksi absen.
- Tahap A selesai: struktur folder dan ErrorBoundary (lihat CHANGELOG).
- Keamanan: penempatan PKL dikunci di server (koleksi `pkl_tugas`).
- Belum: modul lain di luar PKL; akses database PKL: sudah di `js/pkl-repo.js`. Judul, menu tab, pengingat jurnal, alat lokasi dan PKS sudah React; logika masih JavaScript
- Tahap B selesai: skema Zod dokumen PKL (laporan saja); uji Vitest 8 dari 8 dan build lolos di Termux (16 Des 2026); lint bersih setelah perbaikan efek kamera Peta.
- Tahap C selesai (lingkungan terpisah; uji di Termux menyusul): `react/src/components/ui/` berisi TombolAksi, Pill, KeadaanKosong, PesanStatus, KeadaanGalat, dipakai fitur PKL. Modal, Toast, ConfirmDialog menunggu konsumen pertama.
- Tahap D1 selesai (lingkungan terpisah): inti, komponen Daftar/Dasbor, dan skema Zod Alumni di `react/src/features/alumni/`, terbukti sama dengan `js/alumni.js` lewat uji perbandingan; belum dipasang ke layar.
- Berikutnya (usulan): D2 pasang Daftar dan Dasbor Alumni lewat bundel malas `js/alumni-react.js` (daftar di `muat-malas`, pages.yml, vite config baru; React ikut di bundel ini, sekitar 200 KB, dimuat hanya saat menu Alumni dibuka), lalu formulir tracer; setelah itu Akademik.
- Fitur baru langsung React-TS (16-17 Des 2026): `Beranda.tsx` (Beranda PKL, memakai komponen bersama TombolAksi/Pill/KeadaanKosong, uji `beranda.test.tsx`). Data dan pesan masih JavaScript (`js/pkl-beranda.js`) karena bergantung pada `pkl.js`; cetak jurnal mingguan (`js/pkl-mingguan.js`) juga JavaScript (jsPDF global), diuji dengan `tools/uji-pkl-mingguan.mjs`.
- Tahap D2 selesai (lingkungan terpisah; uji di HP menyusul): Daftar dan Dasbor Alumni dipasang lewat `js/alumni-react.js` (lihat CHANGELOG 17 Des). D3 selesai (lingkungan terpisah): isian formulir tracer lewat `Formulir.tsx`; simpan, impor/ekspor tetap di JS. Berikutnya (usulan): uji di HP, lalu modul Akademik.
- Penyelarasan UI PKL (18 Des 2026): fitur PKL memakai komponen bersama `Kartu`, `BarisDaftar`, `KelompokTombol`, `TombolAksi`, `Pill`, `KeadaanKosong` dan token CSS beranda (tanpa hex tetap, tanpa gaya inline untuk garis dan jarak); optimasi render di Rekap, Beranda, dan layar Siswa; Menu PKL mengikuti pola tablist. Rinci di CHANGELOG 18 Des (5). Aturan untuk kode React baru: tombol lewat `TombolAksi`, kartu lewat `Kartu`, butir daftar lewat `BarisDaftar`, warna hanya token; `memo` pada butir daftar wajib memakai `samaProps` bila datanya datang dari `js/pkl.js`.
- Phase 1 (audit sumber) dilengkapi 19 Des 2026: `docs-AUDIT-ARSITEKTUR.md` memuat peta dependensi, database, API, autentikasi, hak akses, modul React, JavaScript lama, performa, keamanan, dan risiko; melengkapi `docs-AUDIT-REACT-TS.md` (inventaris dan blueprint 15 Des). Temuan yang perlu tindak lanjut: `docs-HAK-AKSES.md` usang, 26 simbol global ganda, 82 penugasan `innerHTML` yang perlu ditinjau per berkas. Berikutnya (usulan): persiapan dan E1 modul Akademik.
- Persiapan Akademik selesai (19 Des 2026 (5)): `docs-HAK-AKSES.md` diperbarui; akses database Akademik dipindah ke `js/akademik-repo.js` (pola Repository, tanpa perubahan perilaku) dengan uji `tools/uji-akademik-repo.mjs` yang menjaga `akademik.js` tidak memanggil database langsung; simbol global `AKD` yang bentrok dengan `absen-selfie.js` diperbaiki (diganti `AKG` di sana). - E1 selesai (19 Des 2026 (6), lingkungan terpisah; uji di Termux menyusul): `react/src/features/akademik/` berisi `inti.ts` (logika murni: urai/kemas payload, pembacaan bertahap, kelompok dan urutan mapel, kelas, tugas berlaku, JP guru, peta anggota, pencocokan kata), `skema.ts` (Zod untuk koleksi `akademik` dan `akademik_sdm`), `lama.ts` (menjalankan `js/akademik.js` lama) dan uji perbandingan `inti.test.ts`, `skema.test.ts`. Belum dipasang ke layar dan belum ada bundel baru. Berikutnya: E2 (daftar dan dasbor lewat bundel malas), lalu E3 (isian formulir).
- E2 selesai (19 Des 2026 (8); uji sungguhan di lingkungan terpisah dengan `npm ci`: tsc, lint, Vitest 100/100, build; uji di HP menyusul): daftar dan dasbor tab Guru dan Kelas Akademik digambar `js/akademik-react.js` (muat malas), dibuktikan sama dengan HTML lama lewat `tampil.test.tsx`. Berikutnya: E3 (isian formulir Akademik); simpan, impor, dan ekspor tetap JavaScript.
- E3 selesai (19 Des 2026 (10); uji sungguhan di lingkungan terpisah dengan `npm ci`: tsc, lint, Vitest 110/110, build; uji di HP menyusul): isian formulir Rombel dan Profil guru serta panel Tugas mengajar digambar `js/akademik-react.js` (`react/src/features/akademik/Formulir.tsx`), dibuktikan sama dengan HTML lama lewat `formulir.test.tsx`. Judul, Simpan, validasi, dan simpan ke database tetap JavaScript; formulir Mapel dan Tahun ajaran belum dipindah. Berikutnya (usulan): uji di HP, lalu tinjau `innerHTML` dan simbol global ganda sebelum LKPD dan editor.
- Persiapan LKPD selesai (19 Des 2026 (13)): akses database LKPD lewat `js/lkpd-repo.js` (dijaga `tools/uji-lkpd-repo.mjs`), `lkListView` lama dihapus; simbol global ganda diperiksa (`tools/uji-simbol-ganda.mjs`) dan Impor nilai yang rusak karena `HN` ganda diperbaiki. Belum dicoba di HP. Berikutnya (usulan): E1 LKPD (inti dan skema Zod, belum dipasang ke layar).
