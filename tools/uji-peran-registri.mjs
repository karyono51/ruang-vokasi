#!/usr/bin/env node
/* Uji perbandingan: daftar peran bertipe (react/src/types/peran.ts) harus sama dengan JavaScript lama
   (PERAN, PERM, URUT, roleList, can, isStaff, isLihat) setelah core.js, kepsek.js, pengawas.js, peran-ukk.js,
   peran-hubin.js dimuat, dan pemetaan label login (js/label-proktor.js) harus memberi label yang dibutuhkan tiap peran.
   Node 22 membaca berkas .ts langsung (type stripping), tanpa langkah build. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { dunia, root } from './_dunia-offline.mjs';

const R = await import('../react/src/types/peran.ts');
let lulus = 0, gagal = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const j = (x) => JSON.stringify(x);

const w = dunia(), c = w.ctx;
const garis = (f, re) => vm.runInContext(baca(f).split('\n').filter((l) => re.test(l)).join('\n'), c, { filename: f });
garis('js/kepsek.js', /^\s*(PERAN\.\w+=|PERM\.\w+=|URUT=)/);
garis('js/pengawas.js', /^\s*(PERAN\.\w+=|PERM\.\w+=|URUT=)/);
garis('js/peran-ukk.js', /^\s*(PERAN\.\w+=|PERM\.\w+=|URUT=|var (k|g|gi)=URUT)/);
vm.runInContext(baca('js/peran-hubin.js'), c, { filename: 'js/peran-hubin.js' });

console.log('1. Daftar peran bertipe sama dengan klien lama');
cek('urutan peran sama dengan URUT', j(R.URUTAN_PERAN) === j(c.URUT), j(c.URUT));
cek('jumlah peran sama', Object.keys(c.PERAN).length === R.URUTAN_PERAN.length && Object.keys(R.PERAN).length === R.URUTAN_PERAN.length);
for (const p of R.URUTAN_PERAN) {
  cek(p + ': label sama', R.PERAN[p].label === c.PERAN[p], c.PERAN[p]);
  cek(p + ': daftar izin sama', j(R.PERAN[p].izin) === j(c.PERM[p]), j(c.PERM[p]));
}
const semuaIzin = [...new Set(Object.values(c.PERM).flat())].sort();
cek('daftar izin sama dengan yang dipakai klien', j([...R.DAFTAR_IZIN].sort()) === j(semuaIzin), j(semuaIzin));

console.log('2. Perilaku can, isStaff, isLihat, roleList, peranLabel');
for (const p of R.URUTAN_PERAN) {
  c.S.user = { id: 'u_' + p, nama: p, peran: p }; c.S.act = p; c.S.role = p;
  cek(p + ': can() sama untuk semua izin', R.DAFTAR_IZIN.every((i) => c.can(i) === R.bisa(p, i)), R.DAFTAR_IZIN.filter((i) => c.can(i) !== R.bisa(p, i)).join(','));
  cek(p + ': isStaff sama', c.isStaff() === R.PERAN[p].staf);
  cek(p + ': isLihat sama dengan hanyaLihat', c.isLihat() === R.PERAN[p].hanyaLihat);
}
const KOMBINASI = ['', 'guru', 'siswa', 'guru,siswa', 'siswa guru', 'admin,guru', 'kepsek,guru', 'hubin,guru', 'penguji,pengujiin,guru', 'proktor,siswa', 'pengawassek,kepsek', 'admin-palsu', 'ADMIN', 'guru,,hubin'];
for (const k of KOMBINASI) {
  cek('roleList sama: "' + k + '"', j(R.uraiPeran(k)) === j(c.roleList({ peran: k })), j(c.roleList({ peran: k })));
  cek('peranLabel sama: "' + k + '"', R.labelPeran(k) === c.peranLabel(k), c.peranLabel(k));
}

console.log('3. Label login Appwrite: tiap peran mendapat label yang dibutuhkan (js/label-proktor.js)');
{
  const w2 = dunia(), c2 = w2.ctx;
  c2.document = { addEventListener() {} };
  vm.runInContext(baca('js/label-proktor.js'), c2, { filename: 'js/label-proktor.js' });
  const kelola = c2.window.labelProktor.kelola;
  for (const p of R.URUTAN_PERAN) {
    const harus = R.labelServerUntuk([p]);
    cek(p + ': pemetaan label sama dengan daftar bertipe', j(kelola([p])) === j(harus), 'dapat ' + j(kelola([p])) + ', seharusnya ' + j(harus));
  }
  cek('peran ganda admin+kepsek: label admin dan guru', j(kelola(['admin', 'kepsek'])) === j(['admin', 'guru']), j(kelola(['admin', 'kepsek'])));
  cek('peran string dengan pemisah koma dan spasi', j(kelola('penguji, pengujiin')) === j(['guru']), j(kelola('penguji, pengujiin')));
  /* label yang dibutuhkan tidak boleh keluar dari yang dikelola server (setlabel hanya mengubah admin, guru, proktor) */
  cek('semua labelServer termasuk label yang dikelola server', R.URUTAN_PERAN.every((p) => R.PERAN[p].labelServer.every((l) => R.LABEL_KELOLA.includes(l))));
  const srv = baca('functions/akun-admin/src/main.js');
  cek('server mengelola label yang sama (KELOLA di setlabel)', /const KELOLA = \['admin', 'guru', 'proktor'\]/.test(srv));
}

console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
