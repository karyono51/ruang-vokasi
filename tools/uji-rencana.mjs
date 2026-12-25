#!/usr/bin/env node
/* Jaga rencana migrasi sebagai acuan utama: dokumen = data menu, dan urutan gelombang tidak dilompati. */
import fs from 'node:fs';
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, '');
const data = baca('react/src/features/migrasi/data.ts'), dok = baca('docs/docs-RENCANA-MIGRASI.md');
const gagal = [];
const blok = (nama) => data.split('export const ' + nama)[1].split('\n];')[0];
const gel = [...blok('GELOMBANG').matchAll(/\{ fokus: '([^']+)'.*?keluar: '([^']+)'.*?\}/g)];
if (gel.length !== 7) gagal.push('GELOMBANG harus 7, terbaca ' + gel.length);
gel.forEach((g, i) => { if (!dok.includes('### ' + i + '. ' + g[1]) || !dok.includes(g[2])) gagal.push('Dokumen tidak sama dengan menu: gelombang ' + i + ' ' + g[1]); });
for (const g of blok('GERBANG').matchAll(/^  '([^']+)',$/gm)) if (!dok.includes(g[1])) gagal.push('Gerbang belum ada di dokumen: ' + g[1]);
/* Gelombang 5 terkunci sampai 0, 1, 2 berstatus Selesai. */
const siap = gel.slice(0, 3).every((g) => g[0].includes("status: 'Selesai'"));
const ukur = JSON.parse(/UKURAN = (\[.*\]);/.exec(baca('react/src/features/migrasi/ukuran.ts'))[1]);
for (const u of ukur) if (!siap && ['Bank soal', 'CBT', 'Absen selfie'].includes(u.nama) && u.ts > 0) gagal.push(u.nama + ' sudah dimigrasi padahal gelombang 0 sampai 2 belum Selesai.');
for (const f of ['tools/migration-safety-gate.mjs']) if (!fs.existsSync(new URL('../' + f, import.meta.url))) gagal.push('Hilang: ' + f);
if (gagal.length) { console.error('GAGAL rencana migrasi:\n - ' + gagal.join('\n - ')); process.exit(1); }
console.log('uji-rencana: dokumen dan menu sama, urutan gelombang dipatuhi.');
