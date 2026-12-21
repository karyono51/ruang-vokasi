// Dua `function nama()` tingkat atas dalam satu berkas: yang kedua diam-diam menimpa yang pertama.
// Kasus nyata: obuKet (teks skala) tertimpa obuKet (PDF) sehingga formulir Observasi UKK gagal dibuka.
import { readFileSync, readdirSync } from 'node:fs';
const dir = new URL('../js/', import.meta.url);
let gagal = 0;
for (const f of readdirSync(dir).filter((n) => /^(observasi|ukk)[\w-]*\.js$/.test(n) && !n.endsWith('-react.js'))) {
  const hitung = {};
  for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/^(?:async )?function\s+([A-Za-z_$][\w$]*)/gm)) hitung[m[1]] = (hitung[m[1]] || 0) + 1;
  for (const [nama, n] of Object.entries(hitung)) if (n > 1) { gagal++; console.log(`GAGAL ${f}: function ${nama} dideklarasikan ${n} kali`); }
}
console.log(gagal ? `${gagal} nama ganda` : 'Tidak ada fungsi ganda di berkas Observasi dan UKK');
process.exit(gagal ? 1 : 0);
