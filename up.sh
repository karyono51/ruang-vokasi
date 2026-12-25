#!/bin/sh
# Pasang pembaruan dari zip terbaru di Downloads, periksa, lalu kirim ke GitHub.
# Pakai (dari folder ~/tbsm):  sh up.sh "pesan commit"
set -e
cd "$(dirname "$0")"
if [ "$(basename "$PWD")" != "tbsm" ]; then echo "Folder proyek harus bernama tbsm."; exit 1; fi
Z=$(ls -t "$HOME"/storage/downloads/tbsm*.zip 2>/dev/null | head -n 1)
if [ -z "$Z" ]; then echo "Tidak ada tbsm*.zip di Downloads."; exit 1; fi
# Nama praktik-tbsm kini milik repo pengalih. Push ke sana menimpa pengalihan, jadi hentikan dulu (PUSH_LAMA=1 sh up.sh "..." untuk memaksa).
case "$(git remote get-url origin 2>/dev/null)" in
  *praktik-tbsm*) if [ -z "$PUSH_LAMA" ]; then echo "origin masih praktik-tbsm. Jalankan: git remote set-url origin https://github.com/karyono51/ruang-vokasi.git (urutan lengkap: docs/docs-PINDAH-REPO.md)"; exit 1; fi;;
esac
# Samakan dulu dengan GitHub: workflow "Bangun bundel React" membuat commit sendiri di main, sehingga HP tertinggal dan push ditolak.
# Hanya berkas hasil build yang boleh ditimpa zip. Perubahan lain di GitHub menghentikan skrip sebelum apa pun dipasang.
git fetch -q || { echo "Tidak bisa mengambil dari GitHub. Periksa internet, lalu jalankan lagi."; exit 1; }
U=$(git rev-parse --abbrev-ref '@{u}' 2>/dev/null) || U=origin/main
HASIL='^(index\.html|service-worker\.js|js/pkl-inti\.js|js/[a-z0-9-]+-react\.js)$'
if [ -n "$(git rev-list "HEAD..$U")" ]; then
  BEDA=$(git diff --name-only --no-renames "HEAD...$U")
  LAIN=$(printf '%s\n' "$BEDA" | grep -Ev "$HASIL" || true)
  if [ -n "$LAIN" ]; then
    echo "GitHub punya perubahan yang belum ada di HP, di luar berkas hasil build:"
    echo "$LAIN"
    echo "Belum ada yang dipasang atau dikirim. Kirim tulisan ini ke Claude."
    exit 1
  fi
  if [ -z "$(git rev-list "$U..HEAD")" ]; then
    # HP hanya tertinggal. Sisa pemasangan gagal pada berkas hasil build dibuang (zip menimpanya lagi).
    for f in $BEDA; do git checkout -q -- "$f" 2>/dev/null || rm -f "$f"; done
    git merge -q --ff-only "$U"
  else
    # HP dan GitHub sama-sama punya commit: isi HP dipakai, commit GitHub tetap tercatat di riwayat.
    git merge -q -s ours "$U" -m "Selaraskan dengan GitHub (berkas hasil build memakai versi HP)"
  fi
  echo "Sudah diselaraskan dengan GitHub."
fi
echo "Memasang: $Z"
# Jaga CBT_DB (CBT_DB_PAKSA=1 sh up.sh untuk memakai nilai dari zip): ambil nilainya dari js/config.js di repo SEBELUM zip dipasang, pulihkan sesudahnya.
DB_LAMA=$(sed -n "s/.*CBT_DB:'\([a-z]*\)'.*/\1/p" js/config.js | head -n 1)
unzip -oq "$Z" -d "$(dirname "$PWD")"
# Repo ada di ~/tbsm. Folder ~/tbsm/tbsm adalah hasil ekstrak yang salah tempat: hentikan agar diperiksa dulu.
if [ -e tbsm/index.html ]; then echo "Ada folder tbsm/tbsm (salah ekstrak). Periksa, hapus dengan: rm -rf tbsm , lalu jalankan lagi."; exit 1; fi
# Berkas mati yang sudah dibuang dari proyek (zip tidak bisa menghapus): tidak dimuat index.html dan tidak dirujuk berkas lain.
rm -f js/lkpd-v2-banner.js js/lkpd-v2-x07.js tools/uji-lkpd-banner.mjs assets/logo.jpg assets/og-pakar1501.jpg js/pindai.js tools/uji-pindai.mjs docs-PINDAI.md js/pkl.js js/pkl-repo.js js/pkl-pdf.js js/pkl-mingguan.js js/pkl-xls.js js/ukk-tunjuk.js tools/uji-ukk-tunjuk.mjs docs-UKK-DITUNJUK.md js/form-draft.js
rm -f docs-*.md
if [ -n "$DB_LAMA" ] && [ -z "$CBT_DB_PAKSA" ]; then
  DB_BARU=$(sed -n "s/.*CBT_DB:'\([a-z]*\)'.*/\1/p" js/config.js | head -n 1)
  if [ "$DB_BARU" != "$DB_LAMA" ]; then
    sed -i "s/CBT_DB:'[a-z]*'/CBT_DB:'$DB_LAMA'/" js/config.js
    echo "CBT_DB dipertahankan: $DB_LAMA (zip memuat $DB_BARU)."
  fi
fi
node tools/rilis.mjs --senyap
node tools/periksa.mjs
node tools/audit-izin.mjs
git add -A
# Commit yang gagal terkirim sebelumnya ikut dikirim, walau zip ini tidak membawa perubahan baru.
if ! git diff --cached --quiet; then git commit -m "${1:-Pembaruan}"
elif [ -z "$(git rev-list "$U..HEAD")" ]; then echo "Tidak ada perubahan untuk dikirim."; exit 0; fi
git push
echo "Selesai. Tunggu deploy hijau di tab Actions, lalu ketuk Perbarui aplikasi."
