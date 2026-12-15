# Izin dokumen PKL per guru pembimbing (PKL bagian 3)

Tujuan: guru hanya bisa MEMBACA dokumen PKL siswa bimbingannya, bukan seluruh sekolah. Wakasek Hubin membaca seluruh sekolahnya. Admin membaca semuanya.

## Tahap
1. **Label hubin per sekolah** (selesai): `hubinmedina`, `hubindarulfatwa` lewat `tools/label-sekolah.mjs`.
2. **Dokumen baru mengikuti pembimbing** (dokumen ini): label pembimbing `pb<ID akun guru>` dan izin dokumen baru.
3. **Dokumen lama dan penguncian koleksi** (belum): `izin-sekolah.mjs --pkl-bimbing`, lalu izin koleksi `read(label:guru)` dicabut. JANGAN mencabut izin koleksi sebelum tahap 3 selesai: guru akan kehilangan akses ke dokumen yang belum diberi izin per dokumen.

## Aturan izin dokumen (functions/foto-drive/src/izin-pkl.js)
| Jenis dokumen | Izin baca/ubah/hapus |
|---|---|
| absen PKL, jurnal, dengan pembimbing | `label:pb<ID guru>` + `label:hubin<sekolah>` |
| absen PKL, jurnal, belum ada pembimbing | `label:<sekolah>` + `label:hubin<sekolah>` |
| absenkelas, refleksi | `label:<sekolah>` (wali kelas membacanya; tidak dibatasi pembimbing) |

Siswa tetap `read(user:<id login>)` pada dokumennya. Admin membaca lewat izin koleksi.

## Batas yang perlu dipahami
- Aplikasi (klien) tidak bisa memberi izin ke label guru lain: Appwrite hanya mengizinkan peran yang dimiliki pembuat. Karena itu dokumen yang dibuat STAF dari aplikasi (nilai, kunjungan, kelengkapan, koreksi) tetap berizin label sekolah sampai tahap 3 menyetel ulang dari server (kunci API).
- Hanya dokumen absen dan jurnal siswa (lewat fungsi `foto-drive`, aksi `catat`) yang sudah mengikuti pembimbing sejak tahap 2.
- Label `pb<ID>` harus ada di akun login guru: jalankan `node tools/label-sekolah.mjs --terapkan` setiap kali ada guru baru. Tanpa label itu, izin per dokumen tidak membuka apa pun bagi guru tersebut (selama izin koleksi belum dicabut, guru tetap membaca lewat izin koleksi).
- Pembimbing diganti: dokumen lama tidak otomatis berpindah. Tahap 3 menyetel ulang izin dokumen dari seluruh riwayat penempatan, jadi pembimbing lama dan baru sama-sama tetap bisa membaca.

## Pasang tahap 2
1. `sh up.sh "pkl bagian 3 tahap 2: izin dokumen mengikuti pembimbing"`
2. Deploy ulang fungsi `foto-drive` (paket `foto-drive.tar.gz`, v1.3.1).
3. `node tools/label-sekolah.mjs` (laporan), lalu `--terapkan`. Pastikan guru dan hubin muncul dengan label baru.
