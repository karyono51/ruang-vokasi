#!/usr/bin/env node
/* Uji sinkron aturan angka bawaan (UKK_ATURAN) dengan Standar butir (js/data.js) dan teks standar lembar observasi.  node tools/uji-ukk-std-sinkron.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite,
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {},
  S: {}, KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } }, esc: (s) => String(s), schNama: () => '', schEf: () => ({}) };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/ukk-aturan.js'), ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const jobs = vm.runInContext('JOBS', ctx).filter((j) => j.ukk), A = vm.runInContext('UKK_ATURAN', ctx);
const ids = new Set();
for (const j of jobs) for (const i of j.items) {
  ids.add(i.id); const ar = A[i.id]; if (!ar) continue;
  T('aturan ' + i.id + ' cocok dengan standar: ' + i.std, ctx.ukkArStdCocok(ar, i.std));
}
T('semua aturan bawaan punya butir', Object.keys(A).every((k) => ids.has(k)));
const stds = jobs.flatMap((j) => j.items.map((i) => i.std).filter(Boolean));
for (const m of rd('js/observasi-ukk.js').matchAll(/standar: ([^"]*?)\.?"/g)) T('lembar observasi: standar ada di butir: ' + m[1], stds.some((s) => s === m[1] || m[1].startsWith(s) || s.startsWith(m[1])));
const bat = ctx.JOBS.find((j) => j.id === 'UKK-1').items.findIndex((i) => /tegangan baterai/i.test(i.t));
T('baterai UKK-1 punya aturan angka dan standarnya memuat angkanya', bat >= 0 && !!A['UKK-1-' + bat] && ctx.ukkArStdCocok(A['UKK-1-' + bat], ctx.JOBS.find((j) => j.id === 'UKK-1').items[bat].std));
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);
