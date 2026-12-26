# Struktur target (acuan pengembangan)

Susunan tujuan setelah migrasi React-TS. Ini bukan kondisi repo saat ini.
Urutan dan gerbang migrasi tetap mengikuti [`docs-RENCANA-MIGRASI.md`](docs-RENCANA-MIGRASI.md) (ACUAN UTAMA); bila berbeda, rencana itu yang berlaku.

```
tbsm/
├── index.html
├── public/
│   ├── assets/
│   ├── manifest.json
│   └── icons/
├── react/
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx
│   │   │   ├── router/
│   │   │   ├── providers/
│   │   │   ├── bootstrap/
│   │   │   └── guards/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   ├── modal/
│   │   │   ├── feedback/
│   │   │   └── navigation/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── akademik/
│   │   │   ├── alumni/
│   │   │   ├── pkl/
│   │   │   ├── absensi/
│   │   │   ├── lkpd/
│   │   │   ├── observasi/
│   │   │   ├── ukk/
│   │   │   ├── bank-soal/
│   │   │   ├── cbt/
│   │   │   ├── nilai/
│   │   │   ├── modul-ajar/
│   │   │   ├── administrasi/
│   │   │   └── publik/
│   │   ├── services/
│   │   │   ├── appwrite/
│   │   │   ├── neon/
│   │   │   ├── google-drive/
│   │   │   └── api/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── types/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── constants/
│   │   └── styles/
│   └── tests/
├── functions/
│   ├── akun-admin/
│   ├── cbt/
│   └── foto-drive/
├── tools/
├── docs/
└── .github/
```

## Cara memakai
- Buat folder saat modulnya benar-benar dimigrasi; jangan membuat folder kosong.
- Selama transisi, `js/`, `css/`, `templates/`, `service-worker.js`, `appwrite.json`, dan `up.sh` tetap dipertahankan.

## Pintu masuk mitra sekolah
- `smk-medina/` dan `smk-darul-fatwa/` tetap di tingkat atas, tanpa folder induk, agar tautan yang sudah dibagikan tidak rusak.
- Halamannya dibuat oleh `tools/bangun-seo.mjs`; jangan diedit langsung.

## Sudah diterapkan
- Halaman publik ada di `public/`. `tools/bangun-dist.mjs` menerbitkannya di tingkat atas, jadi alamatnya tetap.
- Berkas SQL ada di `tools/sql/`.
- `assets/` dan `manifest*.json` ada di `public/` (ikon tetap di `public/assets/` agar alamatnya tidak berubah).
