#!/bin/sh
# Perbarui halaman depan (repo karyono51.github.io). Jalankan dari ~/tbsm sesudah up.sh.
set -e
R="$HOME/karyono51.github.io"
git -C "$R" pull --ff-only
node tools/bangun-akar.mjs "$R"
rm -rf "$R/assets"
git -C "$R" add -A
git -C "$R" diff --cached --quiet && { echo "Halaman depan sudah terbaru."; exit 0; }
git -C "$R" commit -m "perbarui halaman depan"
git -C "$R" push
