# Laporan teknologi (tahap 2 acuan), 22 Des 2026

## Versi yang dipakai
| Paket | Versi | Peran | Lisensi |
|---|---|---|---|
| react, react-dom | 19.2.0 | antarmuka | MIT |
| zod | 4.6.7 (naik dari 3.25.76) | periksa dokumen | MIT |
| leaflet | 1.9.4 | peta | BSD-2-Clause |
| react-leaflet, @react-leaflet/core | 5.0.0 / 3.0.0 | peta di React | Hippocratic-2.1 |
| typescript | 5.9.3 | pemeriksa tipe (alat) | Apache-2.0 |
| vite | 7.3.8 | build (alat) | MIT |
| vitest | 4.1.12 (naik dari 3.2.7) | uji (alat) | MIT |
| eslint, typescript-eslint | 9.39.1, 8.75.0 (naik dari 8.46.4) | lint (alat) | MIT |

`npm audit` sebelum: ada temuan critical (alat uji), high (zod), moderate (alat). Sesudah: 0.
Lockfile dibuat ulang (npm 11, hanya rilis sebelum 8 Des 2026) karena npm 10 gagal memasang vitest 4 di atas lockfile lama. `npm ci` npm 10 berjalan.
Versi mayor lebih baru (TypeScript 7, Vite 8, Vitest 5, ESLint 10) tidak diambil: tidak diperlukan untuk menutup temuan.

## Pustaka dari CDN (dipakai aplikasi utama, di luar npm)
| Pustaka | Versi | Catatan audit |
|---|---|---|
| appwrite | 16.0.2 | tidak ada temuan npm |
| leaflet | 1.9.4 | tidak ada temuan npm |
| xlsx (SheetJS) | 0.18.5 | **high**: prototype pollution dan ReDoS. Aplikasi membaca Excel impor, jadi relevan. Versi perbaikan tidak terbit di npm. |
| jspdf | 2.5.1 | **critical** menurut npm (beberapa advisori; belum diperiksa mana yang tersentuh pemakaian aplikasi) |
| jspdf-autotable | 3.8.2 | ikut temuan jspdf |

## Kompatibilitas dan kebutuhan browser
- Bundel React dibangun dengan target ES2019. Ini hanya sintaks hasil build; browser lama belum diuji, dan JavaScript lama tidak diperiksa.
- Diuji di Chromium saja. Android sungguhan, Safari, dan Firefox belum.
- Zod memakai `jitless` karena CSP melarang eval.

## Tumpang tindih dan ukuran
- Tidak ada dua pustaka npm untuk fungsi yang sama.
- React ikut di **setiap** bundel `js/*-react.js` (sekitar 200 KB, 63 KB gzip per bundel). Layak digabung jadi satu potongan bersama saat tahap 3.
- `pkl-inti.js` (dimuat di awal): 19 KB menjadi 22 KB (gzip 7 KB menjadi 8 KB) sesudah zod naik.

## Keputusan yang menunggu pemilik
1. xlsx: pindah ke 0.20.3 dari cdn.sheetjs.com (perlu ubah CSP dan SRI, uji semua impor/ekspor).
2. jspdf: naik mayor, uji semua cetak PDF.
3. react-leaflet: lisensi Hippocratic-2.1 memuat syarat etika. Terima, atau ganti dengan leaflet langsung.

## Belum dipasang dari daftar acuan
React Router, Zustand, TanStack Query/Table, React Hook Form, Tailwind, Prettier: dipasang hanya bila tahap 3 membutuhkannya.
