#!/usr/bin/env node
/* Uji putar balik semua unit UKK bawaan: data bawaan -> editor -> simpan -> lembar siswa harus sama (nama, standar, wajib, foto, aturan, pratinjau mini).  node tools/uji-ukk-putar-balik.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const kel = rd('js/ukk-kelola.js');
const ambil = (awal, akhir) => { const a = kel.indexOf(awal), b = kel.indexOf(akhir, a + awal.length); if (a < 0 || b < 0) throw new Error('potongan tidak ada: ' + awal); return kel.slice(a, b); };
const store = {};
const ctx = { console, calc() {}, ASPEK: { R: 1 }, schNama: () => '', schEf: () => ({}), schNorm: (x) => String(x || '').toUpperCase(), schKode: () => 'DF', document: { addEventListener() {} },
  esc: (s) => String(s), FORM_UKK: {}, KELAS: { XII: { fase: 'F', judul: 'XII' } }, uoNorm: (o) => o || { mode: 'tanpa', lembar: '' }, uoCek: () => '', UKK_MAXITEM: 60,
  can: () => true, S: { kelas: 'XII', user: { username: 'admin' } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, ukkIdTaken: () => false };
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/ukk-aturan.js'), ctx);
vm.runInContext('function ukkIdBaru(){return "UKK-BARU"}var UKS={id:null,ed:null};function ukkDocOf(){return null}function ukkJobBy(id){return JOBS.filter(function(j){return j.id===id})[0]||null}', ctx);
vm.runInContext(ambil('var UKK_KID_RE', 'function ukkRebuild') + ambil('function ukkDocFromJob', '/* ---------- ').split('function ukkValidateDoc')[0], ctx);
vm.runInContext(ambil('function ukkValidateDoc', '\n}\n') + '\n}\n', ctx);
vm.runInContext('function ukkT(s){var t=s?new Date(s).getTime():0;return isNaN(t)?0:t}function ukkFmt(s){return "tgl"}function ukeT(v){return String(v==null?"":v).trim()}function ukeNum(v){var s=ukeT(v).replace(",",".");return s===""?NaN:Number(s)}function ukeBlank(i){return !ukeT(i.t)&&!ukeT(i.std)}' +
  'var UKE={DKEY:"k",timer:null,TABS:[]};' + ambil('function ukeNew', 'function ukeDirty') + ambil('function ukeKids', 'function ukeSave') + ambil('/* ---------- Aturan penilaian otomatis per butir', '/* Pratinjau mini per butir'), ctx);
const R = (s) => vm.runInContext(s, ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const cp = (x) => JSON.parse(JSON.stringify(x));

vm.runInContext(ambil('/* Pratinjau mini per butir','if(typeof document'),ctx);
const kan = (o) => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v);
for (const b of ctx.JOBS.filter((j) => j.ukk)) {
  const doc = R('ukkDocFromJob')(b); R('ukeNew')(cp(doc), 'edit'); const d = R('UKS').ed;
  const j2 = R('ukkMakeJob')(R('ukeBuild')(d), b);
  T(b.id + ': jumlah butir sama', j2.items.length === b.items.length);
  b.items.forEach((x, k) => { const y = j2.items[k] || {};
    T(x.id + ': id, nama, standar, wajib, foto sama', x.id === y.id && x.t === y.t && x.std === y.std && !!x.k === !!y.k && !!x.f === !!y.f);
    T(x.id + ': aturan angka sama', kan(ctx.ukkAr(x)) === kan(ctx.ukkAr(y)));
    T(x.id + ': pratinjau mini memuat standar', !x.std || R('ukePv')(b.id, k, d.S.items[k]).includes(x.std.replace(/&/g, '&amp;')));
  });
  T(b.id + ': ID butir tidak ganda', new Set(j2.items.map((i) => i.id)).size === j2.items.length);
}
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);
