/* Progres PKL di menu React-TS wajib sesuai sumber. */
import fs from 'node:fs';
import { isi } from './ukur-migrasi.mjs';
const catat = fs.readFileSync(new URL('../react/src/features/migrasi/ukuran.ts', import.meta.url), 'utf8').replace(/\r/g, '');
const pkl = s => [/"nama":"PKL"[^}]*/.exec(s)?.[0], /TAHAP_PKL = .*/.exec(s)?.[0]].join();
if (pkl(catat) !== pkl(isi)) { console.error('GAGAL: progres PKL basi. Jalankan: node tools/ukur-migrasi.mjs, lalu bangun bundel React.'); process.exit(1); }
console.log('Progres PKL di menu React-TS sesuai sumber.');
