/* Pembanding unggah foto PKL: repo.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import { layar } from './_layar.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "async function pkUploadFoto(o){\n if(!Cloud.on||PKD.off||typeof ldCall!=='function'||typeof o.foto!=='string'||o.foto.indexOf('data:')!==0)return;\n var u=pkUser(o.sid)||S.user||{},nama=[o.rb?'ABSEN':'PKL',pkSlug(o.kelas||u.kelas,8),pkSlug(o.nama||u.nama,30),o.tipe||'jurnal',String(o.tanggal||'').replace(/-/g,'')+'-'+String(o.jam||pkJam(o.ts)).replace(':',''),pkSlug(String(o.id).slice(-4),4)].filter(Boolean).join('_');\n try{\n  var r=await pkRepoDrive({action:'upload',data:o.foto,nama:nama});\n  PKD.cache[r.fileId]=o.foto;o.foto='drive:'+r.fileId;\n }catch(e){\n  if(e&&(e.code===404||/could not be found|not found/i.test(e.message||''))&&!e.status){PKD.off=true;return}\n  throw e;\n }\n}\n";
const slug = baca('../js/pkl-inti.js') + '\n' + pklSemua().match(/function pkSlug.*/)[0] + '\nfunction pkRepoDrive(p){return ldCall(p)}';
const repo = layar(), inti = baca('../js/pkl-inti.js');
async function jalan(kode, o, k) {
  const log = [];
  const c = { CFG: { DB: 'd' }, Cloud: { on: k.on }, PKD: { off: k.off, cache: {} }, S: { user: { kelas: 'XI TSM 1', nama: 'Cadangan' } },
    ldCall: async (p) => { log.push(p); if (k.galat) throw k.galat; return { fileId: 'F1' }; },
    pkUser: () => k.user, pkJam: () => '07:05' };
  const contoh = { ...c }; vm.createContext(c); vm.runInContext(slug + '\n' + kode, c); Object.assign(c, contoh);
  const d = { ...o }; let g = null;
  try { await c.pkUploadFoto(d); } catch (e) { g = e.message; }
  return JSON.stringify([d, log, c.PKD, g]);
}
let n = 0;
for (const on of [true, false]) for (const off of [true, false])
for (const user of [null, { kelas: 'XII', nama: 'Aé Bé' }])
for (const galat of [null, { code: 404, message: 'x' }, { message: 'File not found' }, { status: 500, message: 'not found' }, { message: 'putus' }])
for (const foto of ['data:image/jpeg;base64,AA', 'drive:abc', '', 7])
for (const o of [{ sid: 's', id: 'abc12345', tanggal: '2026-12-23', tipe: 'masuk', rb: 1, jam: '06:59' }, { sid: 's', id: 'z', ts: 1, kelas: 'X', nama: '  Nama --- Panjang Sekali Untuk Dipotong Di Sini ' }]) {
  const k = { on, off, user, galat }, x = { ...o, foto };
  assert.strictEqual(await jalan(inti + '\n' + repo, x, k), await jalan(LAMA, x, k)); n++;
}
console.log('OK', n, 'keadaan unggah foto sama');
