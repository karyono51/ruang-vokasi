/* Setiap tombol aks-* yang digambar harus punya penangan (mencegah tombol mati). */
import fs from 'node:fs';
const B=(f)=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const gambar=['react/src/features/absen-selfie/app/index.ts','react/src/features/absensi/Selfie.tsx','react/src/features/absensi/SelfieBingkai.tsx','react/src/features/absensi/SelfieKartu.tsx','react/src/features/absensi/SelfieSiswa.tsx','react/src/features/absen-selfie/siswa.ts'].map(B).join('\n');
const tangani=['react/src/features/absen-selfie/app/index.ts','js/absensi.js','react/src/features/absen-selfie/guruAksi.ts','react/src/features/absen-selfie/peristiwa.ts','react/src/features/absen-selfie/siswa.ts'].map(B).join('\n');
const acts=new Set([...gambar.matchAll(/data-act=["'{ ]*(aks-[a-z-]+)|tombol\('(aks-[a-z-]+)'/g)].map(m=>m[1]||m[2]));
const mati=[...acts].filter(a=>!new RegExp("case '"+a+"'|a===?'"+a+"'|'"+a+"':").test(tangani));
console.log(acts.size+' tombol diperiksa; tanpa penangan: '+(mati.join(', ')||'tidak ada'));process.exit(mati.length?1:0);
