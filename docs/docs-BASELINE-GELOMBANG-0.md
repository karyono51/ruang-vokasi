# Baseline gelombang 0: sambungan global dan penyimpanan perangkat

Dibuat 2026-12-26 dari pembacaan kode (parser JavaScript). Acuan urutan tetap [`docs-RENCANA-MIGRASI.md`](docs-RENCANA-MIGRASI.md). Status gelombang tidak diubah oleh dokumen ini.

## Ringkasan
- Sambungan `window`/`globalThis`/`self`: 134 nama, 46 di antaranya tidak ditemukan pemakai di berkas lain.
- Kunci penyimpanan terbaca: 37. Panggilan dengan kunci dinamis: 85 (polanya ditelusuri di bagian "Pola kunci dinamis").
- IndexedDB dibuka di: `soal-gambar.js`.

## Cakupan dan batas
- Dibaca: `js/` (tanpa `vendor/` dan bundel hasil build) serta skrip inline `index.html`, `laporan.html`, `public/*.html`.
- Fungsi dan variabel global tanpa `window.` tidak masuk tabel ini; ringkasannya ada di [`docs-AUDIT-ARSITEKTUR.md`](docs-AUDIT-ARSITEKTUR.md).
- Pemakai dicocokkan berdasarkan nama, jadi nama yang umum bisa terhitung lebih. Pemakaian lewat teks (mis. `window[nama]`) tidak terbaca. "-" bukan bukti aman dihapus.
- Tanda `*` pada kunci berarti bagian belakangnya dibentuk saat berjalan.

## Sambungan global
| Nama | Dipasang di | Dipakai di berkas lain |
|---|---|---|
| `__pengawas` | `pengawas.js` | - |
| `_qw` | `pwa.js` | - |
| `_ujiPantau` | `cbt-staf.js` | - |
| `AKSX` | `absen-selfie.js` | `absensi.js` |
| `APP_CONFIG` | `config.js` | `cbt.js`, `core.js`, `pantau-db.js` dan 2 lainnya |
| `bsBertingkatHtml` | `bank-bertingkat.js` | - |
| `bsCbtRingkas` | `neon-admin.js` | `banksoal.js` |
| `BSCP` | `bank-cp.js` | `bank-bertingkat.js`, `capaian-cp.js` |
| `bsMapelChipsHtml` | `bank-kelompok.js` | `banksoal.js` |
| `bsMapelGrup` | `bank-kelompok.js` | `bank-bertingkat.js`, `bank-pilihan.js` |
| `bsMapelHitung` | `bank-kelompok.js` | `banksoal.js` |
| `bsMapelOptHtml` | `bank-kelompok.js` | `banksoal.js` |
| `bsMulaiUjian` | `cbt.js`, `pra-unduh.js`, `ujian-server.js` | `banksoal.js` |
| `bsPushNow` | `ujian-server.js` | `cbt.js` |
| `bsRunDone` | `ujian-server.js` | `banksoal.js` |
| `bsRunId` | `ujian-server.js` | `banksoal.js` |
| `bsRunLain` | `ujian-server.js` | `cbt.js` |
| `bsRunRestore` | `ujian-server.js` | `banksoal.js` |
| `bsViewAnalisis` | `cbt-staf.js` | `banksoal.js` |
| `bsViewPantau` | `cbt-staf.js` | `banksoal.js` |
| `bsViewResult` | `capaian-cp.js` | `banksoal.js`, `cbt.js` |
| `bsViewUraian` | `uraian.js` | `banksoal.js` |
| `bttHtml` | `bank-tata.js` | - |
| `bttMasalah` | `bank-tata.js` | - |
| `bttRingkas` | `bank-tata.js` | - |
| `cbtApply` | `cbt.js` | `ujian-server.js` |
| `cbtDenyutMs` | `cbt.js` | `ujian-server.js` |
| `cbtFn` | `cbt.js` | `banksoal.js`, `cbt-staf.js`, `cetak-siswa.js` dan 7 lainnya |
| `cbtIsExambro` | `cbt.js` | - |
| `cbtIsSeb` | `cbt.js` | - |
| `cbtMasukLayar` | `cbt.js` | - |
| `cbtReliabilitas` | `cbt-staf.js` | - |
| `cbtSebKeluarUrl` | `cbt.js` | - |
| `cbtSimpanMs` | `cbt.js` | `ujian-server.js` |
| `cbtStaf` | `cbt-staf.js` | `cetak-siswa.js` |
| `cbtSvInfo` | `cbt.js` | - |
| `CP_PETA` | `cp-peta.js` | `bank-cp.js` |
| `CP_UNIT` | `cp-peta.js` | - |
| `cpNote` | `bank-cp.js` | `banksoal.js` |
| `csCetakSatu` | `cetak-siswa.js` | `banksoal.js` |
| `csCetakSesi` | `cetak-siswa.js` | - |
| `csHalaman` | `cetak-siswa.js` | - |
| `finishExam` | `uji-waktu.js` | `actions.js`, `ukk-foto.js` |
| `hasilBeriIzin` | `hasil-izin.js` | - |
| `Jam` | `jam.js` | `banksoal.js`, `cbt-staf.js`, `cbt.js` dan 3 lainnya |
| `jenisTampil` | `ukk-gerbang.js` | `export.js`, `ui.js`, `ukk-butir.js` dan 2 lainnya |
| `kpTulisEl` | `kepsek.js` | - |
| `labelProktor` | `label-proktor.js` | - |
| `LAPX` | `laporan.html` | - |
| `lihatTandai` | `kepsek.js` | `observasi-ukk.js`, `observasi.js` |
| `LKC` | `lkpd-cetak.js` | `lkpd-format.js` |
| `lkfAdaKunci` | `lkpd-format.js` | - |
| `lkfBangun` | `lkpd-format.js` | `lkpd-cetak.js` |
| `lkfKunci` | `lkpd-format.js` | - |
| `LKPD_EXTRA_MODULES` | `lkpd-v2-x06.js`, `lkpd-v2-x12.js`, `lkpd-v2-x18.js` dan 2 lainnya | `lkpd-modul.js`, `lkpd.js` |
| `lkRefreshModules` | `lkpd-kode.js`, `observasi-editor.js`, `ukk-kelola.js` | `beranda-tugas.js`, `lkpd-gambar.js`, `lkpd-io.js` dan 6 lainnya |
| `MA` | `modul-ajar.js` | - |
| `obsBoleh` | `peran-ukk.js` | `observasi-ukk.js`, `observasi-v2.js`, `observasi.js` |
| `PD` | `pra-unduh.js` | - |
| `pdBaris` | `pra-unduh.js` | `banksoal.js` |
| `pdKandidat` | `pra-unduh.js` | - |
| `pdSiapkan` | `pra-unduh.js` | - |
| `pkMenu` | `cadangan.js`, `pengawas.js` | `menu-dasbor.js` |
| `PNref` | `cbt-staf.js` | `pengawas.js`, `tebak-token.js` |
| `pubJudul` | `publik.js` | `rute.js` |
| `Pustaka` | `pustaka.js` | `akademik.js`, `banksoal.js`, `cbt-staf.js`, `export.js` |
| `rcBuild` | `cetak-riwayat.js` | - |
| `render` | `uji-waktu.js` | `absen-selfie.js`, `absensi.js`, `actions.js` dan 74 lainnya |
| `rgBagi` | `ruang.js` | - |
| `rgBeku` | `ruang.js` | `cbt-staf.js` |
| `rgBelum` | `ruang.js` | `banksoal.js` |
| `rgCek` | `ruang.js` | `banksoal.js` |
| `rgDariRombel` | `ruang.js` | - |
| `rgDinamis` | `ruang.js` | - |
| `rgForm` | `ruang.js` | `banksoal.js` |
| `rgGantiTingkat` | `ruang.js` | `banksoal.js` |
| `rgGrup` | `ruang.js` | `cbt-staf.js` |
| `rgJadwal` | `ruang.js` | `cbt-staf.js` |
| `rgKomp` | `ruang.js` | - |
| `rgLabel` | `ruang.js` | `cbt-staf.js`, `cetak-siswa.js` |
| `rgList` | `ruang.js` | `cbt-staf.js`, `cetak-siswa.js` |
| `rgNomor` | `ruang.js` | `cbt-staf.js`, `cetak-siswa.js` |
| `rgOf` | `ruang.js` | `cbt-staf.js`, `cetak-siswa.js` |
| `rgPak` | `ruang.js` | `banksoal.js` |
| `rgPeta` | `ruang.js` | - |
| `rgPetaReset` | `ruang.js` | - |
| `rgPilih` | `ruang.js` | `cbt-staf.js` |
| `rgPkNama` | `ruang.js` | `cbt-staf.js`, `cetak-siswa.js` |
| `rgRombel` | `ruang.js` | `banksoal.js` |
| `rgRombelList` | `ruang.js` | - |
| `rgRoster` | `ruang.js` | `cbt-staf.js` |
| `rgSaring` | `ruang.js` | `cbt-staf.js` |
| `rgSinkronRombel` | `ruang.js` | - |
| `rgUrut` | `ruang.js` | - |
| `riwayatMenu` | `menu-dasbor.js` | `ux.js` |
| `saveAkun` | `label-proktor.js` | `ui.js` |
| `SC` | `sinkron-cepat.js` | - |
| `SOAL_TKA` | `soal-lkpd/x1.js`, `soal-lkpd/x2.js`, `soal-lkpd/x3.js` dan 19 lainnya | `banksoal.js`, `lkpd-soal.js` |
| `startExam` | `uji-waktu.js`, `ukk-gerbang.js` | `actions.js`, `ukk-foto.js` |
| `startTimer` | `uji-waktu.js` | `actions.js`, `ukk-foto.js`, `util.js`, `views.js` |
| `stopTimer` | `uji-waktu.js` | `actions.js`, `ui.js`, `util.js` |
| `TBSM_CAPAIAN` | `capaian-cp.js` | - |
| `TBSM_GALAT` | `bahasa-awam.js` | - |
| `TBSM_PENUH` | `nav.js` | - |
| `TBSM_RAMAH` | `bahasa-awam.js` | - |
| `TBSM_SARAN` | `bahasa-awam.js` | `cbt.js` |
| `TBSM_TEKNIS` | `bahasa-awam.js` | `cbt.js` |
| `TBSM_TUGAS` | `beranda-tugas.js` | - |
| `tebakToken` | `tebak-token.js` | - |
| `toast` | `bahasa-awam.js`, `ux.js` | `absen-selfie.js`, `absensi.js`, `actions.js` dan 78 lainnya |
| `uiConfirm` | `dialog.js` | `absensi.js`, `akademik.js`, `akses-latihan.js` dan 29 lainnya |
| `uiInfo` | `dialog.js` | - |
| `uiOk` | `dialog.js` | `absen-selfie.js`, `actions.js`, `arsip-absen.js` dan 10 lainnya |
| `uiPrompt` | `dialog.js` | `akun-sandi.js`, `banksoal.js`, `cbt.js`, `riwayat-hapus.js` |
| `ujiDraftDel` | `uji-waktu.js` | - |
| `ujiDraftGet` | `uji-waktu.js` | `ukk-gerbang.js` |
| `ujiDraftSimpan` | `uji-waktu.js` | `ukk-foto.js` |
| `ujiSisaDraft` | `uji-waktu.js` | `ukk-kelola.js` |
| `ujiSyarat` | `uji-waktu.js` | - |
| `ukgTutup` | `ukk-gerbang-editor.js` | `ukk-gerbang.js` |
| `ukkCardAction` | `ukk-gerbang.js`, `ukk-kelola.js` | `views.js` |
| `ukkCardInfo` | `ukk-kelola.js` | `views.js` |
| `ukkHub` | `ukk-gerbang-editor.js` | `ukk-kelola.js` |
| `ukkMakeJob` | `ukk-gerbang-editor.js` | `ukk-kelola.js` |
| `ukkPanel` | `ukk-kelola.js` | `views.js` |
| `ukkSimpanDoc` | `ukk-gerbang-editor.js` | `ukk-kelola.js` |
| `ukkSimpanRincian` | `ukk-gerbang.js` | `actions.js`, `ukk-pdf.js` |
| `ukkTopBar` | `ukk-kelola.js` | `views.js` |
| `ukkValidateDoc` | `ukk-gerbang-editor.js` | `ukk-io.js`, `ukk-kelola.js` |
| `uoTabEditor` | `observasi-editor.js` | `ukk-kelola.js`, `ukk-observasi.js` |
| `UR` | `uraian.js` | `back.js` |
| `urPending` | `uraian.js` | `banksoal.js` |
| `viewAkun` | `absensi.js`, `label-proktor.js` | `ui.js` |
| `viewObservasiUkk` | `observasi-editor.js` | `observasi-ukk.js` |

## Kunci penyimpanan perangkat
| Kunci | Jenis | Berkas |
|---|---|---|
| `tbsm_aka_status` | localStorage | `absen-selfie.js` |
| `tbsm_dev` | localStorage | `cbt.js` |
| `tbsm_refleksi_*` | localStorage | `capaian-cp.js` |
| `tbsm_tampilan` | localStorage | `tampilan.js`, `index.html` |
| `tbsm-act-*` | localStorage | `core.js` |
| `tbsm-akd` | localStorage | `akademik.js` |
| `tbsm-akd-queue` | localStorage | `akademik.js` |
| `tbsm-alumni` | localStorage | `alumni.js` |
| `tbsm-antrean-yatim` | localStorage | `pwa.js` |
| `tbsm-auth` | localStorage | `core.js`, `hasil-izin.js`, `pwa.js` |
| `tbsm-bs-kunci` | localStorage | `banksoal.js` |
| `tbsm-bs-queue` | localStorage | `banksoal.js` |
| `tbsm-bs-run-*` | localStorage | `banksoal.js` |
| `tbsm-contoh-peta` | localStorage | `akun-contoh.js` |
| `tbsm-contoh-tampil` | localStorage | `akun-contoh.js` |
| `tbsm-hapus-ts` | localStorage | `core.js` |
| `tbsm-izin` | localStorage | `hasil-izin.js` |
| `tbsm-kkm` | localStorage | `core.js` |
| `tbsm-lkpd-bukti` | localStorage | `hapus-nilai.js`, `lkpd-hapus.js`, `lkpd-kunci.js` dan 2 lainnya |
| `tbsm-lkpd-modules` | localStorage | `core.js`, `lkpd.js`, `pwa.js` |
| `tbsm-lkpd-records` | localStorage | `core.js`, `hapus-nilai.js`, `lkpd-v2.js`, `lkpd.js` |
| `tbsm-nav` | localStorage | `nav.js` |
| `tbsm-observasi` | localStorage | `core.js` |
| `tbsm-queue` | localStorage | `pwa.js` |
| `tbsm-sch` | localStorage | `sekolah.js` |
| `tbsm-sesi` | localStorage | `core.js`, `ui.js` |
| `tbsm-snap` | localStorage | `core.js`, `pwa.js` |
| `tbsm-uji-v2` | localStorage | `core.js` |
| `tbsm-ukk-bobot` | localStorage | `ukk-akhir.js` |
| `tbsm-ur-anon` | localStorage | `uraian.js` |
| `tbsm.cbt.fs` | localStorage | `cbt.js` |
| `tbsm.menu.*` | localStorage | `menu-dasbor.js` |
| `tbsm.menu.recent.*` | localStorage | `ux.js` |
| `tbsm.modulajar.v1` | localStorage | `modul-ajar.js` |
| `tbsm-go` | sessionStorage | `nav.js` |
| `tbsm-rute` | sessionStorage | `rute.js` |
| `tbsm-sesi` | sessionStorage | `nav.js` |

## Pola kunci dinamis
Ditelusuri dari fungsi pembentuk kuncinya (dibaca dari kode, belum dicek di perangkat).

| Pola | Berkas | Pembentuk |
|---|---|---|
| `tbsm-bs-soal, -sesi, -hasil, -lat` | banksoal.js | BSK[k] |
| `tbsm-bs-run-<uid>` | banksoal.js, cbt.js, ujian-server.js | bsRunKey() |
| `tbsm.inc.<jenis>.<uid>` | banksoal.js | penanda muat bertahap |
| `tbsm.inc.ak.<koleksi>.<uid>` | akademik.js | penanda muat bertahap |
| `tbsm-cad-<sesi>` | cbt-staf.js | cadKey |
| `tbsm-cbt-kirim-<uid>` | cbt.js | pendKey |
| `tbsm-claim-<id>` | hasil-izin.js | ck |
| `tbsm-lkpd-draft-<uid>-<modul>` | lkpd*.js | lkKey |
| `tbsm-lkpd-draft-<uid>-<modul>-foto` | lkpd.js | lkKey |
| `tbsm-kunci-<uid>-<modul>` | lkpd-kunci.js | lkkMirKey |
| `tbsm-lkpd-timer-<kunci>` | lkpd-timer.js | lktStore |
| `tbsm-lkpd-timer-<uid>\|<modul>` | lkpd-timer.js | sk |
| `tbsm-lkpd-ct-<uid>\|<modul>\|<butir>` | lkpd-timer.js | lkcSk |
| `tbsm-lkpd-ed-draft` | lkpd-editor.js, lkpd-samakan.js, lkpd-v2-*.js | LKE.DKEY |
| `tbsm-obs-editor-draft:<k>` | observasi-editor.js | obeDraftKey |
| `tbsm-obu-draf:<uid>` | observasi-ukk.js | obuDrafKey |
| `tbsm-dbuse` | pantau-db.js | PDB.KEY |
| `tbsm-pra-<uid>` | pra-unduh.js | kunci |
| `tbsm-ttd-<uid>` | ttd-ukk.js | ttdKey |
| `tbsm-ujiw-<uid>\|<id>` | uji-waktu.js | key |
| `tbsm-ukk-gerbang-draft` | ukk-gerbang-editor.js | UGE.DKEY |
| `tbsm-ukk-gerbang-v1` | ukk-gerbang.js | UKG.KEY |
| `tbsm-ukk-ed-draft` | ukk-kelola.js | UKE.DKEY |
| `tbsm_rn_<uid>` | absensi.js | nama rombel |
| `lap.<16 huruf token>.<k> (sessionStorage)` | laporan.html | SSK |

## Lokasi panggilan dengan kunci dinamis
Rujukan silang untuk tabel di atas.

| Berkas | Ekspresi kunci | Baris |
|---|---|---|
| `absensi.js` | `k` | 64 |
| `akademik.js` | `k` | 28 |
| `akademik.js` | `key` | 83, 88, 93 |
| `banksoal.js` | `BSK[k]` | 35, 36, 39 |
| `banksoal.js` | `k` | 40 |
| `banksoal.js` | `key` | 125, 130, 135, 167, 183 |
| `banksoal.js` | `bsRunKey()` | 409, 458, 468 |
| `cbt-staf.js` | `cadKey(s.id)` | 136, 143 |
| `cbt.js` | `pendKey()` | 305, 306, 307 |
| `cbt.js` | `bsRunKey()` | 322, 357 |
| `hasil-izin.js` | `ck` | 20, 26, 35 |
| `lkpd-cetak.js` | `lkKey()` | 179 |
| `lkpd-editor.js` | `LKE.DKEY` | 63, 79, 82 |
| `lkpd-kunci.js` | `lkkMirKey(m)` | 26, 27 |
| `lkpd-kunci.js` | `lkKey()` | 138 |
| `lkpd-samakan.js` | `LKE.DKEY` | 107 |
| `lkpd-soal.js` | `lkKey()` | 169 |
| `lkpd-timer.js` | `lktStore()` | 9, 35, 42, 45 |
| `lkpd-timer.js` | `sk` | 70 |
| `lkpd-timer.js` | `k` | 99, 149 |
| `lkpd-timer.js` | `lkcSk(m,key)` | 101 |
| `lkpd-v2-editor.js` | `LKE.DKEY` | 223 |
| `lkpd-v2-struktur.js` | `LKE.DKEY` | 523 |
| `lkpd-v2.js` | `lkKey()` | 703 |
| `lkpd.js` | `lkKey()` | 58, 75, 76, 78 |
| `lkpd.js` | `lkKey()+'-foto'` | 85, 86, 89 |
| `observasi-editor.js` | `obeDraftKey(st.k)` | 156 |
| `observasi-editor.js` | `obeDraftKey(k)` | 158, 159 |
| `observasi-ukk.js` | `k` | 973, 974 |
| `observasi-ukk.js` | `obuDrafKey()` | 986, 987, 993 |
| `pantau-db.js` | `PDB.KEY` | 10, 12 |
| `pra-unduh.js` | `kunci()` | 16, 17 |
| `ttd-ukk.js` | `ttdKey()` | 14, 21 |
| `uji-waktu.js` | `key(id)` | 13, 14 |
| `uji-waktu.js` | `key(V.job.id)` | 17 |
| `ujian-server.js` | `bsRunKey()` | 133 |
| `ukk-gerbang-editor.js` | `UGE.DKEY` | 101, 104, 109 |
| `ukk-gerbang.js` | `UKG.KEY` | 103, 115 |
| `ukk-kelola.js` | `UKE.DKEY` | 336, 346, 349 |
| `laporan.html` | `SSK+k` | - |
