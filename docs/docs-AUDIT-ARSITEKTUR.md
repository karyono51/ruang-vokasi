# Phase 1: audit sumber, peta arsitektur, dan blueprint (pelengkap)

Mengikuti `docs-ACUAN-RUANG-VOKASI.md`, Phase 1 (FULL SOURCE AUDIT). Dokumen ini melengkapi `docs-AUDIT-REACT-TS.md` (15 Des 2026), yang sudah memuat inventaris, temuan awal, dan urutan tahap A sampai D. Yang sebelumnya belum ada dan ditambahkan di sini: peta dependensi, database, API, autentikasi, hak akses, modul React, dan JavaScript lama, plus angka yang diperbarui. Dasarnya zip `tbsm-terbaru.zip` per 19 Des 2026 (service worker `tbsm-v2612191139`).

## Cara membaca dan batasnya
- Satuan KB dalam dokumen ini adalah KiB (1024 byte).
- Semua angka dihitung dari berkas di zip dengan skrip (bukan perkiraan). Cara hitung disebut di tiap bagian bila bisa memengaruhi arti angka.
- Pemetaan dependensi dan akses database bersifat **leksikal** (pencocokan nama dan pola teks), bukan analisis program penuh. Akses yang memakai nama koleksi lewat variabel tidak selalu terlihat. Angka dalam laporan adalah batas bawah.
- **Belum diaudit** (butuh akses yang tidak ada di sini): izin dan data di server Appwrite asli, isi tabel Neon, isi Google Drive, fungsi yang benar-benar terpasang (versi dan variabel lingkungan), performa nyata di HP. Yang dibaca hanya kodenya.
- Koreksi: pada ringkasan sebelumnya saya menulis Phase 1 "belum ada sebagai dokumen". Itu kurang tepat: `docs-AUDIT-REACT-TS.md` sudah memuat sebagian Phase 1. Yang belum ada adalah peta-peta di bawah ini.

## 1. Inventaris fitur dan source
Area fitur (dihitung dari awalan nama berkas di `js/`; ukuran tulisan tangan tanpa bundel React):

| Area | Berkas utama | Ukuran | Status |
|---|---|---|---|
| PKL (penempatan, absen, jurnal, monitoring, nilai, peta, beranda) | `pkl.js`, `pkl-*.js`, `absen-selfie.js`, `absensi.js` | 212 KB (7 berkas) + 118 KB absen (2 berkas) | sebagian React-TS (peta, siswa, ringkas, beranda, setelan, koreksi); logika dan data tetap JS |
| LKPD dan editor | `lkpd*.js` | 574 KB (35 berkas) | JS |
| UKK dan observasi | `ukk-*.js`, `observasi*.js` | 404 KB (17 berkas) | JS |
| Bank soal dan CBT | `banksoal*.js`, `bank-*.js`, `cbt*.js`, `ujian-server.js`, `pengawas.js`, `soal-*.js`, `uji-waktu.js`, `neon-*.js` | 315 KB (18 berkas) | JS (CBT: server di Neon lewat fungsi) |
| Akademik | `akademik.js`, `akademik-data.js` | 111 KB | JS (target Tahap E) |
| Alumni | `alumni.js` | 33 KB + bundel React 199 KB | React-TS (daftar, dasbor, formulir tracer) |
| Beranda publik, sekolah, tentang | `publik.js`, `sekolah.js`, halaman HTML statis | 89 KB + HTML | JS dan HTML |
| Inti aplikasi (auth, data, tampilan, menu, cetak, ekspor, PWA) | `core.js`, `data.js`, `ui.js`, `views.js`, `menu-*.js`, `pwa.js`, `export.js`, dll. | sisanya | JS |

Inventaris source:

| Hal | Jumlah |
|---|---|
| Berkas JS di `js/` | 150 (3,32 MB): 146 tulisan tangan (2,4 MB) dan 4 hasil build React (`pkl-peta-react.js` 390 KB, `pkl-siswa-react.js` 202 KB, `alumni-react.js` 199 KB, `pkl-inti.js` 17 KB) |
| Berkas HTML | 50 (termasuk folder `smk-darul-fatwa` dan `smk-medina`) |
| CSS | 10 berkas, sekitar 170 KB |
| React-TS (`react/src`) | 52 berkas `.ts/.tsx`, sekitar 2.060 baris, 9 berkas uji |
| Alat dan uji (`tools/`) | 162 berkas; 123 `uji-*.mjs`, 5 skrip Playwright `.py`; `uji-semua.mjs`: 122 dari 122 lolos |
| Fungsi server | 3 folder: `akun-admin`, `cbt`, `foto-drive` |
| Koleksi Appwrite | 20 (bagian 3) |
| Tabel Neon | 4: `soal_run`, `soal_hasil`, `soal_kunci`, `modul_ajar` |

## 2. Peta dependensi (JavaScript lama)
Aplikasi memuat 148 skrip lokal berurutan dari `index.html` (ditambah SDK Appwrite 16.0.2 dari jsDelivr dengan SRI). Berkas saling memakai lewat nama global. Dicari: nama berbentuk pengenal (ada huruf besar, angka, atau garis bawah, minimal 4 huruf) yang didefinisikan di tepat satu berkas dan disebut di berkas lain. Kata umum (mis. `data`, `soal`) dibuang karena menggelembungkan hitungan.

- Simbol global unik: **2550**; simbol yang didefinisikan di lebih dari satu berkas: **26**.
- **Paling banyak dipakai berkas lain** (jumlah berkas pemakai): `core.js` (97), `sekolah.js` (46), `dialog.js` (43), `lkpd.js` (41), `data.js` (33), `banksoal.js` (28), `export.js` (21), `views.js` (19), `akun-contoh.js` (16), `akademik.js` (14).
- **Paling banyak memakai berkas lain**: `banksoal.js` (20), `pkl.js` (20), `ukk-kelola.js` (17), `observasi-ukk.js` (15), `ui.js` (14), `absensi.js` (13), `akademik.js` (13), `cbt-staf.js` (12).
- 15 dari 146 berkas tidak memakai simbol berkas lain.
- Inti yang menjadi titik tumpu: `core.js` (objek `Cloud`, `S`, `actRole`, `can`, `isStaff`), lalu `sekolah.js`, `dialog.js`, `data.js`, `lkpd.js`.

Simbol ganda (urutan `<script>` menentukan versi yang menang). **Sudah diperiksa satu per satu 19 Des 2026 (12), lihat CHANGELOG:** dari 26 simbol ini 20 pembungkus sengaja, 3 bukan bentrokan, 2 penggantian penuh, 1 salinan mati (`lkListView`). Yang rusak sungguhan justru tidak ada di tabel: `HN` (memutus Impor nilai, sudah diperbaiki) dan `PKB` (dirapikan). Dijaga oleh `tools/uji-simbol-ganda.mjs`:

| Simbol | Didefinisikan di |
|---|---|
| `LKPD_EXTRA_MODULES` | `lkpd-modul.js`, `lkpd-v2-x06.js`, `lkpd-v2-x12.js`, `lkpd-v2-x18.js`, `lkpd-v2-xi17.js`, `lkpd-v2-xi18.js` |
| `TBSM_PENUH` | `core.js`, `nav.js` |
| `bsCbtRingkas` | `banksoal.js`, `neon-admin.js` |
| `bsMulaiUjian` | `cbt.js`, `pra-unduh.js`, `ujian-server.js` |
| `bsViewResult` | `banksoal.js`, `capaian-cp.js` |
| `finishExam` | `actions.js`, `uji-waktu.js` |
| `jenisTampil` | `ukk-foto.js`, `ukk-gerbang.js` |
| `lkListView` | `lkpd-kelas.js`, `lkpd-mode.js` |
| `lkRefreshModules` | `lkpd-kode.js`, `lkpd.js`, `observasi-editor.js`, `ukk-kelola.js` |
| `obsBoleh` | `observasi.js`, `peran-ukk.js` |
| `pkMenu` | `cadangan.js`, `pengawas.js` |
| `saveAkun` | `label-proktor.js`, `ui.js` |
| `startExam` | `actions.js`, `uji-waktu.js`, `ukk-gerbang.js` |
| `startTimer` | `uji-waktu.js`, `util.js` |
| `stopTimer` | `uji-waktu.js`, `util.js` |
| `tglPanjang` | `cetak-siswa.js`, `lkpd-cetak.js` |
| `ukgTutup` | `ukk-gerbang-editor.js`, `ukk-gerbang.js` |
| `ukkCardAction` | `ukk-gerbang.js`, `ukk-kelola.js` |
| `ukkHub` | `ukk-gerbang-editor.js`, `ukk-kelola.js` |
| `ukkMakeJob` | `ukk-gerbang-editor.js`, `ukk-kelola.js` |
| `ukkSimpanDoc` | `ukk-gerbang-editor.js`, `ukk-kelola.js` |
| `ukkSimpanRincian` | `ukk-gerbang.js`, `ukk-pdf.js` |
| `ukkValidateDoc` | `ukk-gerbang-editor.js`, `ukk-kelola.js` |
| `uoTabEditor` | `observasi-editor.js`, `ukk-observasi.js` |
| `viewAkun` | `absensi.js`, `label-proktor.js`, `ui.js` |
| `viewObservasiUkk` | `observasi-editor.js`, `observasi-ukk.js` |

Akibat untuk migrasi: modul React tidak boleh mengimpor dari berkas ini. Ia hanya boleh menerima data lewat props (pola `js/pkl.js` ke React) atau lewat lapisan repository, dan simbol ganda harus diselesaikan sebelum modulnya dipindah.

## 3. Peta database
**Appwrite** (`appwrite.json`, database `tbsm`): 20 koleksi. Document security aktif di 8: `hasil`, `lkpd`, `lkpd_modules`, `lkpd_bukti`, `observasi`, `soal_hasil`, `soal_run`, `pkl_catat`. Tidak aktif di 12 lainnya, termasuk `pkl`, `pkl_tugas`, dan `pkl_nilai`.

| Kelompok | Koleksi |
|---|---|
| Akun dan identitas | `akun`, `uid_map`, `audit` |
| Penilaian dan LKPD | `hasil`, `lkpd`, `lkpd_modules`, `lkpd_bukti`, `observasi` |
| Bank soal dan ujian | `banksoal`, `soal_sesi`, `soal_hasil`, `soal_run`, `soal_kunci` |
| Akademik dan alumni | `akademik`, `akademik_sdm`, `alumni` |
| PKL | `pkl`, `pkl_tugas`, `pkl_catat`, `pkl_nilai` |

**Neon (PostgreSQL)**: `soal_run`, `soal_hasil`, `soal_kunci` untuk CBT (`CBT_DB:'neon'` di `js/config.js`, dibaca dan ditulis hanya oleh fungsi server) dan `modul_ajar` (modul ajar guru). Browser tidak terhubung langsung ke Neon.

**Google Drive** (lewat fungsi `foto-drive`): foto bukti, selfie absen, arsip mingguan absen, cadangan mingguan, arsip PKL dan surat PKS.

**Titik akses dari klien**: objek `Cloud` di `core.js` (`init`, `me`, `login`, `register`, `google`, `logout`, `list`, `resolve`, `enter`, `muatData`, `flush`, `remove`) adalah pusatnya. Selain itu, **32 berkas** di `js/` melakukan operasi data (`Cloud.list/remove/flush/enter` atau `listDocuments/getDocument/createDocument/updateDocument/deleteDocument` lewat `Cloud.db`); 57 berkas menyebut `Cloud.` (termasuk sekadar mengecek `Cloud.on`). Pemanggilan operasi yang terdeteksi: `Cloud.list` 32, `createDocument` 24, `updateDocument` 18, `Cloud.flush` 16, `Cloud.remove` 13, `deleteDocument` 13, `listDocuments` 7, `getDocument` 6, `Cloud.enter` 3. Yang paling banyak: `hasil-izin.js`, `banksoal.js`, `cbt-staf.js`, `pwa.js` (antrean offline), `absen-selfie.js`, `core.js`, `ujian-server.js`, `akademik.js`, `pkl-repo.js`.

**Repository yang sudah ada**: hanya PKL (`js/pkl-repo.js`). Komponen React tidak memanggil Appwrite. Modul lain (termasuk Akademik dan Alumni) masih membaca dan menulis langsung dari berkasnya.

## 4. Peta API (fungsi server)
Semua fungsi berjalan di Node.js; konfigurasi rahasia hanya di variabel lingkungan fungsi.

| Fungsi | Aksi | Pemanggil | Variabel lingkungan |
|---|---|---|---|
| `akun-admin` (v1.1.0) | `setlabel`, `hapusLogin`, `claim`, `profil`, `nilaiSimpan`; aksi modul ajar `maSimpan`, `maBaca`, `maDaftar`, `maHapus`; seluruh aksi CBT (20 aksi: `mulai`, `simpan`, `kirim`, `periksa`, `ulasan`, `akhiri`, `akhiriSemua`, `nilaiUlang`, `nilaiUraian`, `rilisToken`, `pantau`, `aksiRun`, `catat`, `tebak`, `bukaTebak`, `sebTolak`, `dok`, `dbUji`, `dbSalin`, `soalBaca`) | wajib login (`x-appwrite-user-id`); aksi admin hanya label admin | `ADMIN_EMAIL`, `DB_ID`, `WAJIB_VERIF`, `NEON_URL` dan `CBT_*`/`SEB_*` untuk bagian CBT |
| `cbt` (v1.1.0) | sumber kode CBT yang sama; salinannya dibuat `tools/gabung-cbt.mjs` ke `akun-admin/src/cbt.js` (paket gratis maksimal 2 fungsi) | wajib login | `NEON_URL`, `CBT_DB`, `CBT_BUDGET_MS`, `CBT_LEGACY`, `SEB_*`, `EXAMBRO_UA`, `PRODI`, `WAJIB_VERIF`, `DB_ID` |
| `foto-drive` (v1.3.1) | `laporan`, `bulan`, `laporan-foto` (tanpa login, dijaga token rahasia di database); `peta`, `catat`, `upload`, `getsoal`, `ping`, `get`, `getpks`, `getpkl`, `absen-saya`, `arsip-absen`, `baca-arsip`, `baca-arsip-selfie`, `baca-arsip-pkl`, `hapus-arsip`, `cadangan-buat/info/data/daftar` (wajib login); pemicu jadwal tanpa pemanggil (arsip dan cadangan otomatis) | campuran, lihat kolom aksi | `DB_ID`, `DRIVE_FOLDER_ID`, `CADANGAN_OTOMATIS` |

Panggilan lain dari klien: `fetch` di 6 berkas (`absen-selfie.js`, `akun-sandi.js`, `banksoal-io.js`, `jam.js`, `lkpd-io.js`, `pkl.js`); pemanggilan fungsi (`functions.*`/`createExecution`) di 8 berkas; sumber luar yang diizinkan CSP aplikasi: Appwrite (`sgp.cloud.appwrite.io`, juga `wss`), `nominatim.openstreetmap.org`, `tessdata.projectnaptha.com`, dan CDN jsDelivr serta cdnjs.

## 5. Peta autentikasi
- **Sesi**: Appwrite Account. Masuk dengan email dan sandi (`Cloud.login`), daftar (`Cloud.register`), atau Google OAuth2 (`Cloud.google`); keluar `Cloud.logout` dan `logoutTuntas`; sesi dibaca `Cloud.me` (`acc.get`). Penghitung generasi sesi mencegah pemuatan data yang terlambat menimpa pengguna yang baru.
- **Profil dan peran**: fungsi `akun-admin` aksi `profil` mengembalikan dokumen `akun` milik pemanggil (email diambil di server dari akun Auth); aksi `claim` mencatat pemetaan ID login ke ID akun di `uid_map`. `WAJIB_VERIF=1` mewajibkan email terverifikasi (bawaan mati).
- **Peran aplikasi**: kolom `akun.peran` (daftar dipisah koma). `PERAN` di `core.js`: admin, guru, siswa; ditambah `kepsek` (`kepsek.js`), `proktor` (`pengawas.js`), `hubin` (`peran-hubin.js`), `penguji`, `pengujiin`, `pengawassek` (`peran-ukk.js`). Peran ganda: yang berlaku adalah peran aktif (`actRole`, tersimpan di `localStorage` kunci `tbsm-act-<id>`); `kepsek` dan `pengawassek` hanya-lihat.
- **Label server**: diatur fungsi `akun-admin` aksi `setlabel` (admin, guru, proktor; hanya admin yang boleh, admin tidak bisa mencabut labelnya sendiri; staf juga diberi label sekolah). Label lain yang tampak di izin koleksi: `lkpdeditor`, `hubinmedina`, `hubindarulfatwa`.
- **Mode lokal**: `CLOUD_ON` bernilai salah bila endpoint, project, atau SDK Appwrite tidak tersedia (mis. CDN gagal dimuat). Aplikasi lalu memakai data di `localStorage` perangkat itu dan membuat akun awal `admin` dengan sandi bawaan (`seed()` di `core.js`). Data server tidak terlibat, tetapi perilaku ini perlu dipastikan memang disengaja (lihat risiko 7).
- Batas sandi: 8 karakter di mode Appwrite, 6 di mode lokal (konsisten dengan kodenya, bukan kesalahan).
- Cek di klien (`can()`, `isStaff()`) hanya pengatur tampilan. Pengamanan sebenarnya ada di izin koleksi dan fungsi server.

## 6. Peta hak akses
Matriks di bawah dibangkitkan ulang dari `appwrite.json` (profil aman CBT) dengan `node tools/uji-hak-akses.mjs --matriks`. B baca, T tambah, U ubah, H hapus; Siswa = pengguna login tanpa label.

| Koleksi | Siswa | Guru | Admin | Dokumen per pemilik |
|---|---|---|---|---|
| `akun` | - | B | BTUH | tidak |
| `hasil` | - | T | BTUH | ya |
| `lkpd` | - | T | BTUH | ya |
| `lkpd_modules` | - | - | - | ya |
| `lkpd_bukti` | T | BTH | BTUH | ya |
| `observasi` | - | T | BTUH | ya |
| `banksoal` | - | BTUH | BTUH | tidak |
| `soal_sesi` | B | BTUH | BTUH | tidak |
| `soal_hasil` | - | BUH | BUH | ya |
| `uid_map` | - | B | BH | tidak |
| `soal_run` | - | BUH | BUH | ya |
| `soal_kunci` | - | BTUH | BTUH | tidak |
| `audit` | - | - | B | tidak |
| `akademik` | - | B | BTUH | tidak |
| `akademik_sdm` | - | - | BTUH | tidak |
| `alumni` | - | BTU | BTUH | tidak |
| `pkl` | B | BTUH | BTUH | tidak |
| `pkl_tugas` | B | B | BTUH | tidak |
| `pkl_catat` | - | BTUH | BTUH | ya |
| `pkl_nilai` | - | BTUH | BTUH | tidak |

**Temuan: `docs-HAK-AKSES.md` sudah usang.** Tabelnya memuat 19 baris dan berbeda dari hasil pembangkit pada 5 baris: `hasil` (Siswa T → -, Guru BTU → T), `lkpd` (sama), `banksoal` (Siswa B → -), `pkl_catat` (Siswa T → -), dan baris `pkl_tugas` belum ada. Teks aturan di bawah tabelnya ("Siswa hanya menambah di `hasil`, `lkpd`, `lkpd_bukti`, `pkl_catat`", dan risiko nilai palsu) juga perlu ditinjau ulang. Nilai siswa kini lewat aksi `nilaiSimpan` di fungsi server. Dokumen itu sudah diperbarui pada 19 Des 2026 (5): tabel dibangkitkan ulang dan teks aturan ditulis ulang.

**Risiko izin yang diterima** (`tools/audit-izin.baseline.json`): `BACA-USERS:pkl` dan `BACA-USERS:pkl_tugas`, artinya semua pengguna login dapat membaca dokumen kedua koleksi itu. Penyempitan per pembimbing dan per sekolah dirancang di `docs-IZIN-PKL.md`; tahap 3-nya (penguncian koleksi) belum dijalankan. Status izin sebenarnya di server tidak bisa saya pastikan dari sini.

## 7. Peta modul React-TS
| Bagian | Berkas | Baris | Uji |
|---|---|---|---|
| `app` (titik masuk, `pasang`, ErrorBoundary) | 5 | 130 | 0 |
| `components/ui` (Kartu, BarisDaftar, KelompokTombol, TombolAksi, Pill, Keadaan) | 9 | 216 | 2 berkas |
| `features/pkl` | 28 | 1.198 | 4 berkas |
| `features/alumni` | 9 | 509 | 3 berkas |
| `types` | 1 | 5 | 0 |

Empat bundel IIFE ke `js/` (konfigurasi `vite*.config.ts`): `pkl-peta-react.js` (titik masuk `main.tsx`), `pkl-siswa-react.js`, `alumni-react.js`, dan `pkl-inti.js` (inti PKL tanpa React). Tiga bundel React dimuat malas lewat `muat-malas.js`. Kualitas tipe: `strict: true`, 0 `@ts-ignore`, 3 `any` (pembungkus uji perbandingan Alumni). `dangerouslySetInnerHTML` dipakai di 10 berkas PKL (12 tempat), untuk ikon SVG dan HTML aksi dari `js/pkl.js`; isinya berasal dari JS lama, jadi pelolosan teksnya masih bergantung pada kode lama. Komponen hanya menerima data lewat props; satu-satunya akses `window` di `react/src` adalah `window.scrollTo` di `Ringkas.tsx`.

## 8. Peta JavaScript lama
- 146 berkas tulisan tangan, 148 tag `<script>` lokal berurutan, tanpa `defer` atau `async`.
- Terbesar: `pkl.js` 127 KB, `banksoal.js` 109 KB, `observasi-ukk.js` 93 KB, `publik.js` 81 KB, `akademik.js` 74 KB, `absen-selfie.js` 70 KB, `ukk-kelola.js` 66 KB.
- 147 penugasan `window.X=` di 52 berkas; `localStorage` dipakai 210 kali di 47 berkas, `sessionStorage` 11 kali di 3 berkas, IndexedDB hanya di `soal-gambar.js`. Antrean offline ada di `pwa.js`.
- `index.html` tidak memuat `onclick=`; tidak ditemukan `eval`, `new Function`, atau `document.write` di `js/`.

## 9. Analisis performa (dari ukuran dan cara muat; belum diukur di HP)
- Aplikasi memuat **148 skrip lokal sekitar 2,4 MB** secara berurutan dan memblokir sebelum layar jalan (tanpa `defer`/`async`), lalu stylesheet 10 berkas dan font Google. Yang sudah dipecah malas hanya tiga bundel React (sekitar 808 KB gabungan).
- `pkl.js` (127 KB), `banksoal.js` (109 KB), dan `observasi-ukk.js` (93 KB) dimuat untuk semua peran, termasuk siswa yang tidak memakainya. Pemisahan lewat `muat-malas` hanya aman untuk modul dengan satu pintu masuk (aturan di `js/muat-malas.js`).
- Tiga bundel React masing-masing membawa React sendiri (200 KB lebih per bundel). Menambah pulau baru tanpa berbagi chunk akan melipatkan biaya ini.
- Service worker meng-cache cangkang aplikasi dan halaman panduan; data Appwrite tidak di-cache.

## 10. Analisis keamanan
Sudah baik: CSP dipasang sebagai `<meta>` di tiap halaman saat build (skrip inline lewat hash sha256, tanpa `unsafe-inline`; halaman panduan tidak boleh memuat skrip luar), SRI untuk SDK Appwrite, tidak ada `onclick=`, rahasia hanya di variabel lingkungan fungsi, pemeriksaan pola rahasia di `tools/periksa.mjs`, audit izin di CI.
Perlu ditinjau:
- **`innerHTML`** (ditinjau 19 Des 2026 (11), lihat CHANGELOG: hampir semua temuan palsu positif, satu nilai `r.kelas` di `js/ui.js` diperbaiki; `esc()` belum melolos kutip tunggal, atribut harus selalu berkutip ganda). Catatan awal: 82 penugasan di `js/` (plus `insertAdjacentHTML` 36). Dalam 73 di antaranya teks yang disisipkan tidak terlihat memakai `esc(` pada baris yang sama; itu hanya tanda untuk ditinjau (templat sering disusun di beberapa baris), bukan bukti celah. Peninjauan per berkas diperlukan, mulai dari berkas yang memuat teks buatan pengguna: `absen-selfie.js`, `absensi.js`, `akademik.js`, `alumni.js`, `banksoal.js`.
- **Izin baca luas** pada `pkl` dan `pkl_tugas` (bagian 6).
- **Tidak ada validasi skema** pada data dari Appwrite di `js/`; Zod baru ada untuk dokumen PKL dan Alumni di `react/`.
- **`localStorage`** memuat banyak data aplikasi di perangkat; belum dipetakan mana yang sensitif.

## 11. Risiko dan mitigasi
| No | Risiko | Mitigasi |
|---|---|---|
| 1 | Regresi di HP guru dan siswa saat modul dipindah | Migrasi per modul, uji perbandingan dengan JS lama, `uji-semua` hijau, rollback dengan memasang zip sebelumnya lewat `up.sh` |
| 2 | Simbol global ganda dan urutan `<script>` | Selesaikan simbol ganda modul yang akan dipindah sebelum migrasi; jangan menambah penimpaan baru |
| 3 | Dokumen hak akses usang | Bangkitkan ulang tabel dan tinjau teks aturan (bagian 6) |
| 4 | Kode CBT ada di dua tempat (`functions/cbt` dan salinan di `akun-admin`) | Pastikan fungsi yang terpasang dan jalankan `tools/gabung-cbt.mjs` setiap perubahan |
| 5 | Ukuran muat awal | Evaluasi pemecahan malas modul besar; bagikan React antarbundel bila pulau bertambah |
| 6 | `pkl` dan `pkl_tugas` terbaca semua pengguna login | Selesaikan tahap izin PKL (`docs-IZIN-PKL.md`) setelah diuji di Appwrite |
| 7 | Mode lokal membuat akun admin bawaan bila SDK gagal dimuat | Pastikan perilaku ini memang diinginkan; bila tidak, nonaktifkan seed di produksi |
| 8 | Pelolosan teks pada `innerHTML` | Tinjau per berkas (bagian 10) sebelum modulnya dipindah ke React |

## 12. Blueprint migrasi (diperbarui)
Tahap A (fondasi), B (Zod), C (komponen bersama), dan D (Alumni D1 sampai D3) sudah selesai; penyelarasan UI PKL selesai 18 Des. Urutan berikutnya tetap bertahap, tanpa tulis ulang:

1. **Persiapan Akademik (tanpa mengubah perilaku)**: `akademik.js` (851 baris, 110 simbol global) memakai `akademik-data.js` secara erat (20 simbol) dan `core.js` (8); ia dipakai 14 berkas lain (`absensi.js` 5, `export.js` 5, `observasi-ukk.js` 3, lainnya 1 sampai 2). Koleksi yang disentuh: `akademik` (guru baca, admin penuh) dan `akademik_sdm` (hanya admin). Operasi yang terdeteksi: `Cloud.list`, `Cloud.remove`, `createDocument`, `updateDocument`; `localStorage` 14 kali.
2. **E1** (selesai 19 Des 2026 (6)): inti dan skema Zod Akademik beserta uji perbandingan dengan JS lama; belum dipasang ke layar.
3. **E2** (selesai): daftar dan dasbor lewat bundel malas. **E3** (selesai 19 Des 2026 (10)): isian formulir Rombel, Profil guru, dan panel Tugas mengajar. Simpan dan impor/ekspor tetap di JS; formulir Mapel dan Tahun ajaran belum dipindah.
4. Sesudahnya, berurutan dari kecil ke besar: LKPD dan editor, Observasi, Bank soal, dan CBT paling akhir. **Persiapan LKPD selesai 19 Des 2026 (13)**: akses database LKPD (12 titik, 6 berkas) dipindah ke `js/lkpd-repo.js`, salinan `lkListView` yang mati dihapus; dijaga `tools/uji-lkpd-repo.mjs`. **E1 LKPD (kode dan skema) selesai 20 Des 2026 (9)**: `react/src/features/lkpd/kode.ts` dan `skema.ts`, dibuktikan sama dengan `lkpd-kode.js` lewat `tools/uji-lkpd-inti.mjs`; belum dipasang ke layar. **E1b LKPD (inti nilai dan gerbang) selesai 20 Des 2026 (10)**: `react/src/features/lkpd/nilai.ts`, dibuktikan sama dengan `lkpd-v2.js`, `lkpd-soal.js`, dan `lkpd-v2-soal.js` lewat `tools/uji-lkpd-nilai.mjs`; belum dipasang ke layar. **E2a LKPD (model daftar per kelas) selesai 20 Des 2026 (11)**: `react/src/features/lkpd/daftar.ts`, dibuktikan sama dengan `lkListView` lewat `tools/uji-lkpd-daftar.mjs`; belum dipasang ke layar. **E2b (kartu daftar digambar React lewat bundel malas) sumbernya selesai 20 Des 2026 (12)**: `DaftarKartu.tsx`, `main-lkpd.tsx`, `vite.lkpd.config.ts`, pemicu aman di `js/lkpd-mode.js`, dan workflow `bangun-bundel.yml` untuk membangun dan mendaftarkan `js/lkpd-react.js` dari HP; uji markup `tools/uji-lkpd-react.mjs` (React = HTML lama). **E3a LKPD (logika panel Pengaturan) selesai 20 Des 2026 (13)**: `react/src/features/lkpd/pengaturan.ts`, dibuktikan sama dengan penangan lama lewat `tools/uji-lkpd-pengaturan.mjs`; belum dipasang ke layar. **E3b LKPD (panel Pengaturan digambar React) selesai 21 Des 2026 (1)**: `PanelPengaturan.tsx`, dibuktikan sama dengan HTML lama lewat `tools/uji-lkpd-panel.mjs` dan `tools/uji-lkpd-panel-peramban.py`; dipasang lewat bundel `js/lkpd-react.js` yang sama dengan kartu daftar, cadangan HTML lama tetap ada. Berikutnya E1 Observasi.
5. Pustaka tambahan hanya bila ada kebutuhan nyata dan satu per satu (aturan acuan).

Keputusan sebelum E1 (diputuskan dan dikerjakan 19 Des 2026 (5)): (1) `docs-HAK-AKSES.md` diperbarui; (2) akses database Akademik dipindah ke repository lebih dulu (`js/akademik-repo.js`), E1 sesudahnya; (3) simbol ganda yang menyentuh Akademik: satu ditemukan (`AKD`, bentrok dengan `absen-selfie.js`) dan sudah diperbaiki.
