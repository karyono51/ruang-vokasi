#!/usr/bin/env node
/* Uji lapisan repository Akademik (js/akademik-repo.js): node tools/uji-akademik-repo.mjs
   1. Perilaku simpan (buat/ubah dengan cadangan 409 dan 404), hapus, dan daftar dengan filter waktu.
   2. Penjaga arsitektur: js/akademik.js tidak boleh memanggil database langsung; semua lewat akademik-repo.js. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let lulus = 0, gagal = 0;
const T = (n, c, x) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function dunia(perilaku) {
  const log = [];
  const db = {
    async createDocument(d, c, id, data) { log.push(['buat', d, c, id]); if (perilaku.buat) throw perilaku.buat; return {}; },
    async updateDocument(d, c, id, data) { log.push(['ubah', d, c, id]); if (perilaku.ubah) throw perilaku.ubah; return {}; },
  };
  const ctx = {
    CFG: { DB: 'tbsm' }, Promise, Error,
    Appwrite: { Query: { greaterThan: (a, v) => ({ m: 'gt', a, v }) } },
    Cloud: { db, async list(c, q) { log.push(['daftar', c, q]); return []; }, async remove(c, id) { log.push(['hapus', c, id]); return true; } },
  };
  vm.createContext(ctx);
  vm.runInContext(baca('js/akademik-repo.js') + '\n;this.R={AKC:AKC,simpan:akRepoSimpan,hapus:akRepoHapus,daftar:akRepoDaftar}', ctx);
  return { R: ctx.R, log };
}
const galat = (code) => Object.assign(new Error('x'), { code });

console.log('1. Peta koleksi');
{
  const { R } = dunia({});
  T('tahun, kelas, mapel, tugas di koleksi akademik', ['tahun', 'kelas', 'mapel', 'tugas'].every((k) => R.AKC[k] === 'akademik'));
  T('guru di koleksi akademik_sdm', R.AKC.guru === 'akademik_sdm');
}

console.log('2. Simpan');
{
  let w = dunia({});
  await w.R.simpan('akademik', 'a1', {}, false);
  T('dokumen baru: hanya buat', JSON.stringify(w.log.map((l) => l[0])) === '["buat"]', w.log);
  w = dunia({});
  await w.R.simpan('akademik', 'a1', {}, true);
  T('dokumen sudah ada di server: hanya ubah', JSON.stringify(w.log.map((l) => l[0])) === '["ubah"]', w.log);
  w = dunia({ buat: galat(409) });
  await w.R.simpan('akademik', 'a1', {}, false);
  T('buat 409 (sudah ada): lalu ubah', JSON.stringify(w.log.map((l) => l[0])) === '["buat","ubah"]', w.log);
  w = dunia({ ubah: galat(404) });
  await w.R.simpan('akademik', 'a1', {}, true);
  T('ubah 404 (belum ada): lalu buat', JSON.stringify(w.log.map((l) => l[0])) === '["ubah","buat"]', w.log);
  w = dunia({ buat: galat(401) });
  let e1 = null; try { await w.R.simpan('akademik', 'a1', {}, false); } catch (e) { e1 = e; }
  T('galat 401 diteruskan ke pemanggil (tanpa cadangan ubah)', e1 && e1.code === 401 && w.log.length === 1, w.log);
  w = dunia({ ubah: galat(500) });
  let e2 = null; try { await w.R.simpan('akademik', 'a1', {}, true); } catch (e) { e2 = e; }
  T('galat 500 diteruskan (tanpa cadangan buat)', e2 && e2.code === 500 && w.log.length === 1, w.log);
  w = dunia({ buat: galat(409), ubah: galat(403) });
  let e3 = null; try { await w.R.simpan('akademik', 'a1', {}, false); } catch (e) { e3 = e; }
  T('cadangan ubah yang gagal juga diteruskan', e3 && e3.code === 403, e3 && e3.code);
}

console.log('3. Hapus dan daftar');
{
  let w = dunia({});
  T('hapus mengembalikan hasil Cloud.remove', await w.R.hapus('akademik', 'a1') === true && w.log[0][0] === 'hapus');
  w = dunia({});
  await w.R.daftar('akademik');
  T('daftar penuh: tanpa kueri tambahan', w.log[0][0] === 'daftar' && w.log[0][2] === undefined, w.log);
  w = dunia({});
  await w.R.daftar('akademik_sdm', '2026-12-19T00:00:00.000Z');
  T('daftar bertahap: kueri $updatedAt lebih besar dari waktu', JSON.stringify(w.log[0][2]) === '[{"m":"gt","a":"$updatedAt","v":"2026-12-19T00:00:00.000Z"}]', w.log);
}

console.log('4. Penjaga arsitektur');
{
  const ak = baca('js/akademik.js');
  T('akademik.js tidak memanggil Cloud.db', !/Cloud\.db\b/.test(ak));
  T('akademik.js tidak memanggil Cloud.list atau Cloud.remove', !/Cloud\.(list|remove)\b/.test(ak));
  T('akademik.js tidak membentuk Appwrite.Query', !/Appwrite\.Query/.test(ak));
  T('akademik.js tidak memanggil createDocument, updateDocument, deleteDocument', !/(create|update|delete)Document/.test(ak));
  T('akademik.js tidak memakai CFG.DB', !/CFG\.DB/.test(ak));
  T('AKC hanya didefinisikan di akademik-repo.js', !/var AKC\s*=/.test(ak) && /var AKC\s*=/.test(baca('js/akademik-repo.js')));
  const sym = (f) => { const m = new Set(); for (const r of baca(f).matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^(?:var|let|const)\s+([A-Za-z_$][\w$]*)/gm)) m.add(r[1] || r[2]); return m; };
  const milik = ['akademik.js', 'akademik-data.js', 'akademik-repo.js'], semua = {};
  fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js')).forEach((f) => sym('js/' + f).forEach((n) => { (semua[n] = semua[n] || []).push(f); }));
  const ganda = []; milik.forEach((f) => sym('js/' + f).forEach((n) => { if (semua[n].length > 1) ganda.push(n + ': ' + semua[n].join(', ')); }));
  T('tidak ada simbol global Akademik yang juga didefinisikan di berkas lain (mis. AKD dulu bentrok dengan absen-selfie.js)', ganda.length === 0, ganda);
  const idx = baca('index.html');
  const iR = idx.indexOf('js/akademik-repo.js'), iA = idx.indexOf('js/akademik.js');
  T('index.html memuat akademik-repo.js sebelum akademik.js', iR > -1 && iA > -1 && iR < iA);
}
console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
