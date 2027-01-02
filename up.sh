#!/bin/sh
# Pasang pembaruan dari zip terbaru di Downloads, periksa, lalu kirim ke GitHub.
# Pakai (dari folder ~/tbsm):
#   sh up.sh "pesan commit"             pasang zip tbsm*.zip terbaru (pesan boleh dikosongkan)
#   sh up.sh "pesan" /lokasi/berkas.zip pasang zip tertentu
#   sh up.sh --cek                      lihat zip dan versi yang akan dipasang, tanpa mengubah apa pun
# Sengaja memakai versi lama: TURUN=1 sh up.sh "kembali ke vNNN" /lokasi/berkas.zip
#
# Seluruh isi dibungkus fungsi utama() agar terbaca habis sebelum dijalankan: zip ikut mengganti up.sh ini.

HASIL='^(index\.html|service-worker\.js|js/pkl-inti\.js|js/[a-z0-9-]+-react\.js|js/kunci-absen\.js|js/arsip-absen\.js|js/absen-selfie\.js|js/absensi\.js|js/lkpd-siswa\.js|js/lkpd-gambar\.js|js/lkpd-bantu\.js|js/lkpd-skala-gambar\.js|js/lkpd-elemen\.js|js/lkpd-v2-soal\.js|js/lkpd-pemilik\.js|js/observasi-rekap\.js|js/lkpd-sinkron\.js|js/observasi-lkpd\.js|functions/foto-drive/src/aturan-hadir\.js)$'
DATA_VERSI=react/src/features/migrasi/data.ts
SEMENTARA=''
FOTO=''

berhenti() { echo "$*" >&2; exit 1; }
versi_dari() { sed -n 's/^export const VERSI = \([0-9][0-9]*\);.*/\1/p' | head -n 1; }

# Potret seluruh isi folder (termasuk berkas baru yang belum di-commit) memakai indeks sementara.
potret() {
  cp -p "$(git rev-parse --git-path index)" "$SEMENTARA/indeks" &&
  GIT_INDEX_FILE="$SEMENTARA/indeks" git add -A &&
  GIT_INDEX_FILE="$SEMENTARA/indeks" git write-tree
}

# Dipanggil saat skrip keluar. Bila pemasangan gagal di tengah jalan, isi folder dikembalikan seperti sebelum zip dipasang.
selesai() {
  kode=$?
  trap - EXIT
  if [ -n "$FOTO" ]; then
    echo "Pemasangan gagal. Mengembalikan isi folder seperti semula..." >&2
    if kini=$(potret) &&
       git diff --name-only --no-renames -z --diff-filter=A "$FOTO" "$kini" | xargs -0 rm -f -- &&
       GIT_INDEX_FILE="$SEMENTARA/indeks" git read-tree "$FOTO" &&
       git diff --name-only --no-renames -z --diff-filter=MDT "$FOTO" "$kini" | GIT_INDEX_FILE="$SEMENTARA/indeks" git checkout-index -f -z --stdin; then
      git reset -q
      echo "Sudah dikembalikan. Tidak ada yang dikirim. Kirim tulisan di atas ke Claude." >&2
    else
      echo "Gagal mengembalikan. Jangan jalankan apa pun, kirim tulisan di atas ke Claude." >&2
    fi
  fi
  if [ -n "$SEMENTARA" ]; then rm -rf "$SEMENTARA"; fi
  exit "$kode"
}

# Samakan dengan GitHub. Workflow "Bangun bundel React" membuat commit sendiri di main, sehingga HP tertinggal.
# Hanya berkas hasil build yang boleh berbeda. Perubahan lain di GitHub menghentikan skrip.
selaraskan() {
  git fetch -q || berhenti "Tidak bisa mengambil dari GitHub. Periksa internet, lalu jalankan lagi."
  if [ -z "$(git rev-list "HEAD..$U")" ]; then return 0; fi
  BEDA=$(git diff --name-only --no-renames "HEAD...$U")
  LAIN=$(printf '%s\n' "$BEDA" | grep -Ev "$HASIL" || true)
  if [ -n "$LAIN" ]; then
    echo "GitHub punya perubahan yang belum ada di HP, di luar berkas hasil build:"
    echo "$LAIN"
    echo "Belum ada yang dikirim. Kirim tulisan ini ke Claude."
    exit 1
  fi
  if [ -z "$(git rev-list "$U..HEAD")" ]; then
    # HP hanya tertinggal. Sisa pemasangan gagal pada berkas hasil build dibuang (zip menimpanya lagi).
    for f in $BEDA; do git checkout -q -- "$f" 2>/dev/null || rm -f "$f"; done
    git merge -q --ff-only "$U"
  else
    # HP dan GitHub sama-sama punya commit. Berkas yang hanya diubah GitHub (bundel baru) diambil dari GitHub,
    # sedangkan yang juga diubah di HP memakai isi HP.
    DASAR=$(git merge-base HEAD "$U")
    AMBIL=''
    for f in $BEDA; do if git diff --quiet "$DASAR" HEAD -- "$f"; then AMBIL="$AMBIL $f"; fi; done
    git merge -q --no-commit -s ours "$U"
    for f in $AMBIL; do
      if git cat-file -e "$U:$f" 2>/dev/null; then git checkout -q "$U" -- "$f"; else git rm -q --ignore-unmatch -- "$f"; fi
    done
    git commit -q -m "Selaraskan dengan GitHub (berkas hasil build)"
  fi
  echo "Sudah diselaraskan dengan GitHub."
}

# Tolak zip yang rusak, salah susunan, atau lebih lama daripada yang terpasang. Dijalankan sebelum apa pun diubah.
periksa_zip() {
  unzip -tqq "$Z" >/dev/null 2>&1 || berhenti "Zip rusak atau belum selesai diunduh: $Z
Unduh ulang, lalu jalankan lagi."
  unzip -p "$Z" tbsm/index.html >/dev/null 2>&1 || berhenti "Zip ini bukan zip aplikasi (tidak ada tbsm/index.html): $Z"
  if DAFTAR=$(unzip -Z1 "$Z" 2>/dev/null); then
    SALAH=$(printf '%s\n' "$DAFTAR" | grep -E '^/|(^|/)\.\.(/|$)|^tbsm/tbsm/|^tbsm/\.git/|^([^t]|t[^b]|tb[^s]|tbs[^m]|tbsm[^/])' | head -n 5 || true)
    [ -z "$SALAH" ] || berhenti "Susunan zip salah, tidak dipasang. Contoh isi yang ditolak:
$SALAH"
  fi
  V_ZIP=$(unzip -p "$Z" "tbsm/$DATA_VERSI" 2>/dev/null | versi_dari)
  V_HP=''
  if [ -f "$DATA_VERSI" ]; then V_HP=$(versi_dari < "$DATA_VERSI"); fi
}

utama() {
  set -e
  cd "$(dirname "$0")"
  [ "$(basename "$PWD")" = "tbsm" ] || berhenti "Folder proyek harus bernama tbsm."
  CEK=''
  if [ "${1:-}" = "--cek" ]; then CEK=1; shift; fi
  PESAN=${1:-}
  Z=${2:-}
  if [ -z "$Z" ]; then Z=$(ls -t "$HOME"/storage/downloads/tbsm*.zip 2>/dev/null | head -n 1); fi
  [ -n "$Z" ] || berhenti "Tidak ada tbsm*.zip di Downloads."
  [ -f "$Z" ] || berhenti "Berkas tidak ditemukan: $Z"
  # Nama praktik-tbsm kini milik repo pengalih. Push ke sana menimpa pengalihan, jadi hentikan dulu (PUSH_LAMA=1 sh up.sh "..." untuk memaksa).
  case "$(git remote get-url origin 2>/dev/null)" in
    *praktik-tbsm*) [ -n "${PUSH_LAMA:-}" ] || berhenti "origin masih praktik-tbsm. Jalankan: git remote set-url origin https://github.com/karyono51/ruang-vokasi.git (urutan lengkap: docs/docs-PINDAH-REPO.md)";;
  esac
  [ ! -e "$(git rev-parse --git-path MERGE_HEAD)" ] || berhenti "Ada penggabungan git yang belum selesai. Jalankan: git merge --abort , lalu ulangi."
  U=$(git rev-parse --abbrev-ref '@{u}' 2>/dev/null) || U=origin/main

  periksa_zip
  echo "Zip      : $(basename "$Z")"
  echo "Versi    : terpasang v${V_HP:-?}, zip v${V_ZIP:-?}"
  if [ -n "$V_ZIP" ] && [ -n "$V_HP" ] && [ "$V_ZIP" -lt "$V_HP" ] && [ -z "${TURUN:-}" ]; then
    berhenti "Zip ini LEBIH LAMA daripada yang terpasang, jadi tidak dipasang.
Unduh ulang zip terbaru. Kalau memang ingin kembali ke versi lama: TURUN=1 sh up.sh \"pesan\""
  fi
  if [ -n "$CEK" ]; then echo "Hanya cek: tidak ada yang diubah."; exit 0; fi

  SEMENTARA=$(mktemp -d)
  trap selesai EXIT
  trap 'exit 130' INT TERM HUP

  selaraskan
  FOTO=$(potret)
  # Jaga CBT_DB (CBT_DB_PAKSA=1 sh up.sh untuk memakai nilai dari zip): ambil nilainya SEBELUM zip dipasang, pulihkan sesudahnya.
  DB_LAMA=$(sed -n "s/.*CBT_DB:'\([a-z]*\)'.*/\1/p" js/config.js | head -n 1)
  unzip -oq "$Z" -d "$(dirname "$PWD")"
  # Berkas mati yang sudah dibuang dari proyek (zip tidak bisa menghapus): tidak dimuat index.html dan tidak dirujuk berkas lain.
  rm -f js/lkpd-v2-banner.js js/lkpd-v2-x07.js tools/uji-lkpd-banner.mjs assets/logo.jpg assets/og-pakar1501.jpg js/pindai.js tools/uji-pindai.mjs docs-PINDAI.md js/pkl.js js/pkl-repo.js js/pkl-pdf.js js/pkl-mingguan.js js/pkl-xls.js js/ukk-tunjuk.js tools/uji-ukk-tunjuk.mjs docs-UKK-DITUNJUK.md js/form-draft.js tools/_ts-beranda.mjs react/src/features/lkpd/__mutan_panel_19107.tsx react/src/features/lkpd-mandiri/Editor.tsx react/src/features/lkpd-mandiri/Editor.test.tsx
  rm -f docs-*.md
  if [ -n "$DB_LAMA" ] && [ -z "${CBT_DB_PAKSA:-}" ]; then
    DB_BARU=$(sed -n "s/.*CBT_DB:'\([a-z]*\)'.*/\1/p" js/config.js | head -n 1)
    if [ "$DB_BARU" != "$DB_LAMA" ]; then
      sed -i "s/CBT_DB:'[a-z]*'/CBT_DB:'$DB_LAMA'/" js/config.js
      echo "CBT_DB dipertahankan: $DB_LAMA (zip memuat $DB_BARU)."
    fi
  fi
  node tools/rilis.mjs --senyap
  node tools/periksa.mjs
  node tools/audit-izin.mjs

  if [ -z "$PESAN" ]; then
    JUDUL=$(sed -n 's/^## .*(v[0-9][0-9]*[^)]*): *//p' CHANGELOG.md 2>/dev/null | head -n 1)
    PESAN="v${V_ZIP:-?} ${JUDUL:-pembaruan}"
  fi
  git add -A
  if ! git diff --cached --quiet; then git commit -q -m "$PESAN"; echo "Commit   : $PESAN"; fi
  FOTO=''   # sudah tersimpan sebagai commit: tidak perlu dikembalikan lagi

  # Commit yang gagal terkirim sebelumnya ikut dikirim, walau zip ini tidak membawa perubahan baru.
  if [ -z "$(git rev-list "$U..HEAD")" ]; then echo "Tidak ada perubahan untuk dikirim."; exit 0; fi
  SEBELUM=$(git rev-parse "$U")
  coba=1
  until git push -q; do
    [ "$coba" -lt 3 ] || berhenti "Push gagal 3 kali. Commit tersimpan di HP: periksa internet/token, lalu jalankan sh up.sh lagi."
    coba=$((coba + 1))
    echo "Push gagal. Menyamakan dengan GitHub, lalu mencoba lagi ($coba/3)..."
    sleep "${JEDA:-5}"
    selaraskan
  done

  echo "TERKIRIM : v${V_ZIP:-?}"
  ALAMAT=$(git remote get-url origin | sed -n 's#.*github\.com[:/]\(.*\)$#\1#p' | sed 's/\.git$//')
  if git diff --name-only "$SEBELUM" HEAD | grep -qE '^react/(src/|vite[^/]*\.ts$|package[^/]*\.json$)'; then
    echo "Sumber React berubah. Deploy pertama selesai cepat (tahapnya dilewati), itu wajar."
    echo "Tunggu 'Bangun bundel React' hijau, LALU deploy sesudahnya hijau."
  else
    echo "Tunggu 'Deploy ke GitHub Pages' hijau."
  fi
  if [ -n "$ALAMAT" ]; then echo "Pantau   : https://github.com/$ALAMAT/actions"; fi
  echo "Setelah hijau, ketuk Perbarui aplikasi."
}

utama "$@"; exit
