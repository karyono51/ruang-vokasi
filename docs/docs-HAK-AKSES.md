# Hak akses Siswa, Guru, Admin

Diperbarui 19 Des 2026. Tabel dibangkitkan dari `appwrite.json` (profil aman CBT, sesuai `CBT_AMAN:true`) oleh `node tools/uji-hak-akses.mjs --matriks`. Bangkitkan ulang tabel ini setiap `appwrite.json` berubah; `node tools/uji-hak-akses.mjs` (37 pemeriksaan) menjaga aturan di bawahnya.
Huruf: **B** baca, **T** tambah, **U** ubah, **H** hapus. Siswa = pengguna login tanpa label. Guru dan Admin = izin label ditambah izin pengguna login. "Dokumen per pemilik" = document security aktif: izin juga dipasang pada tiap dokumen.

Batas: ini izin di `appwrite.json`, bukan izin di server Appwrite yang sebenarnya. Untuk membandingkannya: `node tools/audit-izin.mjs --server` (butuh API key baca).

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

## Cara data sampai ke pengguna
- **Nilai dan LKPD siswa** (`hasil`, `lkpd`): siswa tidak menulis langsung. Klien memanggil fungsi `akun-admin` aksi `nilaiSimpan` (`js/hasil-izin.js`). Server mengambil identitas dari akun login (bukan dari kiriman), membatasi bidang yang boleh diisi, menolak skor di luar 0 sampai 100, lalu membuat dokumen dengan izin baca untuk siswa itu dan izin baca/ubah untuk label sekolahnya (`medina` atau `darulfatwa`). Karena itu Guru di tabel hanya T pada koleksi; bacanya lewat izin dokumen.
- **Catatan PKL** (`pkl_catat`): siswa menulis lewat fungsi server (aksi `catat`); staf menulis langsung dengan izin dokumen per sekolah (lihat `docs-IZIN-PKL.md`).
- **Soal dan CBT**: siswa tidak membaca `banksoal` dan `soal_kunci`; soal diambil lewat aksi `soalBaca`, dan sesi ujian ditulis fungsi `cbt` (`soal_run`, `soal_hasil`).
- **Akun**: siswa mengambil profilnya lewat aksi `profil`; hanya guru dan admin membaca `akun`, hanya admin membuat dan menghapus.
- **Akademik**: `akademik` dibaca guru dan admin, ditulis admin; `akademik_sdm` (NIP, NUPTK) hanya admin. Akses dari aplikasi lewat `js/akademik-repo.js`.

## Aturan yang dijaga `tools/uji-hak-akses.mjs`
- Tidak ada koleksi berizin `any`.
- Siswa tidak pernah mengubah atau menghapus dokumen. Siswa hanya menambah di `lkpd_bukti`.
- Siswa hanya membaca `pkl`, `pkl_tugas`, `soal_sesi`. Kunci jawaban (`soal_kunci`) dan `banksoal` tidak terbaca siswa.
- Profil aman CBT: siswa tidak membuat `soal_run` dan `soal_hasil`.
- `audit` dan `akademik_sdm` hanya Admin. Guru tidak menulis `akademik`, `akademik_sdm`, `audit`.
- Penghapusan akun dan nilai hanya Admin; Guru tidak mengubah atau menghapus akun.
- Koleksi yang diisi siswa memakai izin per dokumen. `observasi`: siswa tidak menulis dan tidak membaca. `lkpd_modules` hanya untuk label `lkpdeditor`.
- Di klien, izin mengikuti **peran aktif** (peran ganda tidak menggabung izin), peran tidak dikenal dianggap siswa. Menyembunyikan tombol bukan pengamanan; yang menentukan adalah izin koleksi dan pemeriksaan fungsi server.
- Batas atribut Appwrite (validasi server): semua integer punya min dan max, nilai 0 sampai 100, semua teks punya ukuran maksimum.

## Risiko yang sudah diterima (baseline `tools/audit-izin.baseline.json`)
1. `pkl` dan `pkl_tugas` terbaca semua pengguna login. Penyempitan per pembimbing dan per sekolah dirancang di `docs-IZIN-PKL.md`; tahap penguncian koleksi belum dijalankan (menunggu uji di Appwrite).
2. Skor di `hasil` dan `lkpd` masih dihitung di perangkat siswa; server hanya membatasinya 0 sampai 100 dan guru dapat mengoreksi. Nilai CBT tidak terkena karena dihitung fungsi server.
