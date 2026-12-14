# Backup data

Menu **Sistem dan acuan > Backup** (khusus admin yang tidak terikat satu sekolah).

## Memasang
1. Deploy ulang fungsi **foto-drive** dari `foto-drive.tar.gz`, build command `npm install`.
2. Variables foto-drive: `NEON_URL` (sama dengan akun-admin). Tanpa ini Neon tidak ikut dicadangkan.
3. Schedule (CRON): `0 18 * * 0` (Senin 01.00 WIB). Timeout: 300 detik. Scopes: `users.read`, `documents.read`.
4. Matikan cadangan otomatis: `CADANGAN_OTOMATIS=0`.

## Batasan
- Belum ada tombol pulihkan; berkas JSON dipakai untuk pemulihan manual.
- Foto bukti tidak disalin (sudah di Drive). Akun login Appwrite (Auth) tidak ikut.
- Cadangan lama tidak dihapus otomatis. Setiap cadangan memakai kuota Database Reads.
