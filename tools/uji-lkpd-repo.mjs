#!/usr/bin/env node
/* Uji lapisan repository LKPD (js/lkpd-repo.js): node tools/uji-lkpd-repo.mjs
   1. Peta koleksi dan perilaku tiap fungsi (daftar bukti, hapus dokumen, hapus modul, sinkron).
   2. Penjaga arsitektur: berkas lkpd*.js lain tidak boleh memanggil database langsung; semua lewat lkpd-repo.js.
   3. Kebersihan: lkListView hanya satu definisi (lkpd-mode.js); simbol repository tidak bentrok dengan berkas lain. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let lulus = 0, gagal = 0;
const T = (n, c, x) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function dunia({ on = true, galatHapus = null, hasilHapus = true } = {}) {
  const log = [];
  const ctx = {
    CFG: { DB: 'tbsm' }, Promise, Error,
    Appwrite: { Query: { equal: (a, v) => ({ m: 'eq', a, v }) } },
    Cloud: {
      on, db: { async deleteDocument(d, c, id) { log.push(['dok', d, c, id]); if (galatHapus) throw galatHapus; return {}; } },
      async list(c, q) { log.push(['daftar', c, q]); return [{ $id: 'b1' }]; },
      async remove(c, id) { log.push(['modul', c, id]); return hasilHapus; },
      flush() { log.push(['flush']); },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(baca('js/lkpd-repo.js') + '\n;this.R={K:LKKOL,bukti:lkRepoBukti,dok:lkRepoHapusDok,modul:lkRepoHapusModul,sinkron:lkRepoSinkron}', ctx);
  return { R: ctx.R, log };
}

console.log('1. Peta koleksi dan perilaku');
{
  let w = dunia();
  T('koleksi: lkpd, lkpd_modules, lkpd_bukti', w.R.K.lkpd === 'lkpd' && w.R.K.modul === 'lkpd_modules' && w.R.K.bukti === 'lkpd_bukti', w.R.K);
  const d = await w.R.bukti('L-9');
  T('bukti: daftar koleksi lkpd_bukti dengan filter lkpdId', JSON.stringify(w.log[0]) === '["daftar","lkpd_bukti",[{"m":"eq","a":"lkpdId","v":["L-9"]}]]', w.log);
  T('bukti: mengembalikan dokumen mentah dari server', d.length === 1 && d[0].$id === 'b1');
  w = dunia(); await w.R.dok('lkpd_bukti', 'b7');
  T('hapus dokumen: deleteDocument(database, koleksi, id)', JSON.stringify(w.log) === '[["dok","tbsm","lkpd_bukti","b7"]]', w.log);
  const e404 = Object.assign(new Error('Document could not be found'), { code: 404 });
  w = dunia({ galatHapus: e404 }); let g = null; try { await w.R.dok('lkpd', 'z'); } catch (e) { g = e; }
  T('hapus dokumen: galat server diteruskan ke pemanggil (404 ditangani lkpd-hapus.js)', g === e404);
  w = dunia(); const ok = await w.R.modul('X-1');
  T('hapus modul: Cloud.remove(lkpd_modules, id) dan hasil true diteruskan', ok === true && JSON.stringify(w.log) === '[["modul","lkpd_modules","X-1"]]', w.log);
  w = dunia({ hasilHapus: false }); T('hapus modul: hasil false diteruskan (modul lokal tidak dihapus)', (await w.R.modul('X-1')) === false);
  w = dunia({ on: true }); w.R.sinkron(); T('sinkron: awan aktif, flush dipanggil', JSON.stringify(w.log) === '[["flush"]]', w.log);
  w = dunia({ on: false }); w.R.sinkron(); T('sinkron: awan mati, tidak ada panggilan', w.log.length === 0, w.log);
}

console.log('2. Penjaga arsitektur');
{
  const berkas = fs.readdirSync(path.join(root, 'js')).filter((f) => /^lkpd.*\.js$/.test(f) && f !== 'lkpd-repo.js');
  T('ada berkas lkpd*.js yang diperiksa', berkas.length > 30, berkas.length);
  const larangan = [['Cloud.db', /Cloud\.db\b/], ['Cloud.list/remove/flush', /Cloud\.(list|remove|flush)\b/], ['Appwrite.Query', /Appwrite\.Query/], ['create/update/deleteDocument', /(create|update|delete)Document/], ['CFG.DB', /CFG\.DB/]];
  for (const [nama, re] of larangan) {
    const pelanggar = berkas.filter((f) => re.test(baca('js/' + f)));
    T('tidak ada lkpd*.js yang memakai ' + nama + ' langsung', pelanggar.length === 0, pelanggar);
  }
  const pakai = { 'lkpd.js': 3, 'lkpd-kunci.js': 4, 'lkpd-hapus.js': 1, 'lkpd-samakan.js': 1, 'lkpd-mode.js': 2, 'lkpd-io.js': 1 };
  for (const [f, n] of Object.entries(pakai)) {
    const c = (baca('js/' + f).match(/lkRepo[A-Za-z]+\(/g) || []).length;
    T(f + ' memakai repository di ' + n + ' tempat', c === n, c);
  }
  const idx = baca('index.html');
  const iR = idx.indexOf('js/lkpd-repo.js'), iL = idx.indexOf('js/lkpd.js');
  T('index.html memuat lkpd-repo.js sebelum lkpd.js', iR > -1 && iL > -1 && iR < iL);
}

console.log('3. Kebersihan');
{
  const semua = fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js') && !/-react\.js$/.test(f));
  const def = (nama) => semua.filter((f) => new RegExp('^\\s*(?:async\\s+)?function\\s+' + nama + '\\s*\\(|^\\s*(?:var|let|const)\\s+' + nama + '\\s*=', 'm').test(baca('js/' + f)));
  T('lkListView didefinisikan satu kali (lkpd-mode.js); lainnya hanya membungkus', JSON.stringify(def('lkListView')) === '["lkpd-mode.js"]', def('lkListView'));
  for (const n of ['LKKOL', 'lkRepoBukti', 'lkRepoHapusDok', 'lkRepoHapusModul', 'lkRepoSinkron'])
    T(n + ' hanya didefinisikan di lkpd-repo.js', JSON.stringify(def(n)) === '["lkpd-repo.js"]', def(n));
  T('lkpd-kelas.js tidak lagi memuat salinan tampilan daftar lama', !/function lkListView/.test(baca('js/lkpd-kelas.js')) && /lkListView\(\)/.test(baca('js/lkpd-kelas.js')));
}
console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
