// Sumber TypeScript PKL (beranda, io) sebagai skrip biasa untuk uji di node, tanpa dependensi.
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const simpan = {};
export default function sumber(nama) {
  if (simpan[nama]) return simpan[nama];
  const s = fs.readFileSync(new URL('../react/src/features/pkl/app/' + nama + '.ts', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
  const P = 'pasang' + nama[0].toUpperCase() + nama.slice(1);
  return simpan[nama] = stripTypeScriptTypes(s).replace(/^export /gm, '') + '\nif (typeof document !== "undefined") ' + P + '();\n';
}
// Isi js/pkl.js ditambah fungsi yang sudah pindah ke siswaAlat.ts, untuk uji yang mengambil fungsi dari sumbernya.
export function pklSemua() {
  const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  const s = baca('../react/src/features/pkl/app/siswaAlat.ts').replace(/^import .*$/gm, '').replace(/: Dok\b/g, '');
  const pindah = stripTypeScriptTypes(s).replace(/^export /gm, '').replace(/^const /gm, 'var ').replace(/^\/\* Pengaturan.*$/m, '');
  const ingat = stripTypeScriptTypes(baca('../react/src/features/pkl/app/pengingat.ts').replace(/^import .*$/gm, '')).replace(/^export /gm, '').replace(/^const /gm, 'var ');
  // dataOrang.ts (tahap 3): tipe hanya berbentuk '?: Dok' dan tipe balikan, dibuang agar teksnya kembali seperti JavaScript asal
  const jadiJs = (n) => baca('../react/src/features/pkl/app/' + n + '.ts').replace(/^(import|declare) .*\n|\/\* eslint.*\*\/\n/gm, '').replace(/\?: Dok\b|\): (Dok(\[\])?|Promise<\w+>)(?=\{)| as Promise<boolean>/g, (m) => (m[0] === ')' ? ')' : ''))
    .replace(/: Dok(?==)|(?<=isLihat|guruId|\bk)!(?!=)/g, '')
    .replace(/(?<=function pkListSaya\(k): Dok/, '')
    .replace(/^export /gm, '').replace(/^const /gm, 'var ').replace(/function (pkList|pkById|pkDel)Asli\(/g, 'function $1(');
  const data = jadiJs('dataOrang'), cetak = jadiJs('cetakPkl'), layar = jadiJs('layarData');
  return baca('../js/pkl.js').replace('/* ---------- Tampilan utama', () => cetak + '\n/* ---------- Tampilan utama').replace('/* ---------- Saringan', () => data + '\n' + layar + '\n/* ---------- Saringan').replace('/* Pengingat, koreksi, dan foto absen:', () => ingat + '\n/* Pengingat, koreksi, dan foto absen:').replace('/* ---------- Tampilan siswa', () => pindah + '\n/* ---------- Tampilan siswa');
}
// Satu fungsi utuh (ditutup "}" di kolom 0) dari gabungan sumber, untuk uji yang hanya memuat fungsi tertentu.
export function fungsiPkl(src, nama) {
  const a = src.search(new RegExp('^(async )?function ' + nama + '\\(', 'm'));
  if (a < 0) throw new Error('tidak ada ' + nama);
  return src.slice(a, src.indexOf('\n}\n', a) + 3);
}
