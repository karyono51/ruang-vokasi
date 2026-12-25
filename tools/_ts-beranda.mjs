// Sumber Beranda PKL (TypeScript) sebagai skrip biasa untuk uji di node. Tanpa dependensi: job build CI tidak memasang paket React.
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
let simpan;
export default function beranda() {
  if (simpan) return simpan;
  const s = fs.readFileSync(new URL('../react/src/features/pkl/app/beranda.ts', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
  return simpan = stripTypeScriptTypes(s).replace(/^export /gm, '') + '\npasangBeranda();\n';
}
