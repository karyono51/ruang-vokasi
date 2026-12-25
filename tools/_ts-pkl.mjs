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
