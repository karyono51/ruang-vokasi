/* Uji pembanding akses database PKL: repo.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. node tools/uji-pkl-repo.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const LAMA = baca('./_pkl-repo-lama.js'), BARU = baca('../js/pkl-inti.js') + '\n' + baca('../js/pkl-layar-react.js');
async function jalan(kode, s, op, col) {
  const log = [], catat = (...a) => { log.push(JSON.parse(JSON.stringify(a))); };
  const galat = (g) => Object.assign(new Error(g.message || 'x'), g);
  let n = 0;
  const c = {
    Date, CFG: { DB: 'db' }, isStaff: () => s.staf, schNorm: (x) => x,
    Appwrite: {
      Query: { greaterThan: (a, v) => a + '>' + v, equal: (a, v) => a + '=' + v },
      Permission: { read: (r) => 'r:' + r, update: (r) => 'u:' + r, delete: (r) => 'd:' + r },
      Role: { label: (l) => 'label:' + l, user: s.adaUser ? (u) => 'user:' + u : undefined },
    },
    Cloud: {
      authId: s.authId,
      db: {
        createDocument: async (...a) => { catat('buat', a.length, ...a); const g = s.buat[n++]; if (g) throw galat(g); return 'dok'; },
        updateDocument: async (...a) => { catat('timpa', ...a); return 'dok'; },
      },
      remove: async (...a) => { catat('hapus', ...a); return 'terhapus'; },
    },
  };
  if (s.server !== 'tiada') c.ldCall = async (p) => { catat('server', p); if (s.server) throw galat(s.server); };
  vm.createContext(c); vm.runInContext(kode, c);
  const data = { sekolah: s.sekolah, sid: 'a' };
  try {
    const h = op === 'pkRepoHapus' ? await c[op](col, 'i') : await c[op](col, 'i', data);
    return { log, h };
  } catch (e) { return { log, galat: [e.message, e.code ?? null, e.status ?? null] }; }
}
const G401 = { code: 401 }, G500 = { code: 500 };
let jumlah = 0;
for (const staf of [true, false]) for (const sekolah of ['MEDINA', 'DF', 'LAIN']) for (const authId of ['g1', ''])
  for (const adaUser of [true, false]) for (const buat of [[], [G401], [G401, G401], [G401, G401, G401], [G500], [G401, G500]])
    for (const server of ['tiada', null, { message: 'Aksi tidak dikenal' }, { status: 409, message: 'ada' }, { message: 'putus' }])
      for (const op of ['pkRepoBaru', 'pkRepoUbah', 'pkRepoHapus']) for (const col of ['pkl', 'pkl_catat', 'pkl_nilai']) {
        const s = { staf, sekolah, authId, adaUser, buat, server };
        assert.deepStrictEqual(await jalan(BARU, s, op, col), await jalan(LAMA, s, op, col), JSON.stringify([s, op, col]));
        jumlah++;
      }
/* kueri muat data */
for (const staf of [true, false]) for (const sejak of [null, {}, { pkl: '2026-12-22T10:00:00.000Z' }]) {
  const q = (kode) => {
    const c = { Date, Appwrite: { Query: { greaterThan: (a, v) => a + '>' + v, equal: (a, v) => a + '=' + v } } };
    vm.createContext(c); vm.runInContext(kode, c); return JSON.stringify(c.pkRepoKueri(staf, 'a', sejak));
  };
  assert.strictEqual(q(BARU), q(LAMA).replace('absen,jurnal"', 'absen,jurnal,koreksi"')); jumlah++; /* v107: siswa ikut memuat koreksinya */
}
console.log('OK akses database PKL: ' + jumlah + ' keadaan sama dengan JS lama');
