// Sumber Beranda PKL (TypeScript) sebagai skrip biasa untuk uji di node.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(new URL('../react/package.json', import.meta.url))('typescript');
let simpan;
export default function beranda() {
  if (simpan) return simpan;
  const s = fs.readFileSync(new URL('../react/src/features/pkl/app/beranda.ts', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
  return simpan = ts.transpileModule(s, { compilerOptions: { target: ts.ScriptTarget.ES2019 } }).outputText.replace(/^export \{\};?$/gm, '').replace(/^export /gm, '') + '\npasangBeranda();\n';
}
