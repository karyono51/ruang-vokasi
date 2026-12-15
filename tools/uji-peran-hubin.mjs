#!/usr/bin/env node
/* Uji peran Wakasek Hubin (js/peran-hubin.js), pengenalan peran di impor Excel, dan pemetaan label login. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let ok = 0, gagal = 0;
const T = (n, c) => { if (c) ok++; else { gagal++; console.log('  GAGAL', n); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
function boot(peran) {
  const ctx = { S: { user: { id: 'u1', peran }, act: peran.split(',')[0] }, console };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(baca('js/core.js').split('\n').filter((l) => /^(var PERAN|var PERM|var URUT|function (roleList|hasRole|actRole|can|isLihat|peranLabel)\b)/.test(l)).join('\n'), ctx);
  vm.runInContext(baca('js/kepsek.js').split('\n').filter((l) => /^ (PERAN\.kepsek|PERM\.kepsek|URUT=)/.test(l)).join('\n'), ctx);
  vm.runInContext(baca('js/peran-ukk.js').split('\n').filter((l) => /^ (PERAN\.|PERM\.|URUT=|var (k|g|gi)=URUT)/.test(l)).join('\n'), ctx);
  vm.runInContext(baca('js/peran-hubin.js'), ctx);
  return ctx;
}
let x = boot('hubin');
T('label peran', x.PERAN.hubin === 'Wakasek Hubin');
T('peran dikenali dan masuk daftar urutan', x.URUT.includes('hubin') && x.roleList({ peran: 'hubin' })[0] === 'hubin');
T('hubin tepat sesudah guru', x.URUT.indexOf('hubin') === x.URUT.indexOf('guru') + 1);
T('akun guru + hubin tetap masuk sebagai guru', x.roleList({ peran: 'hubin,guru' }).join() === 'guru,hubin');
T('hak: nilai, tanpa akun, hapus, dan observasi', x.can('nilai') && !x.can('akun') && !x.can('hapus') && !x.can('observasi') && !x.can('akademik'));
T('bukan hanya-lihat', x.isLihat() === false);
T('label peran ganda', x.peranLabel('guru,hubin') === 'Guru + Wakasek Hubin');
x = boot('guru');
T('guru tidak berubah: observasi tetap', x.can('observasi') && x.can('nilai'));
T('peran lain tetap ada', ['admin', 'kepsek', 'pengawassek', 'penguji', 'pengujiin', 'siswa'].every((r) => x.URUT.includes(r)));
/* impor Excel */
const ex = { };
vm.createContext(ex);
vm.runInContext(baca('js/export.js').split('\n').filter((l) => /^function normPeran/.test(l)).join('\n'), ex);
T('impor: kata hubin dan hubungan industri', ex.normPeran('Wakasek Hubin') === 'hubin' && ex.normPeran('Hubungan Industri') === 'hubin');
T('impor: guru + hubin', ex.normPeran('guru, hubin') === 'hubin,guru');
T('impor: peran lain tidak berubah', ex.normPeran('guru') === 'guru' && ex.normPeran('kepala sekolah') === 'kepsek' && ex.normPeran('') === 'siswa');
/* menu: PKL dan Alumni di daftar hubin */
const v = baca('js/views.js');
T('menu: hubin mendapat PKL dan Alumni', v.includes("actRole()==='admin'||actRole()==='hubin')tl.push(['pkl'") && v.includes("hubin:[['pkl','PKL'],['alumni','Alumni']"));
T('index.html memuat peran-hubin.js sesudah peran-ukk.js', baca('index.html').indexOf('js/peran-hubin.js') > baca('index.html').indexOf('js/peran-ukk.js'));
T('alat label-sekolah mengenal hubin', baca('tools/label-sekolah.mjs').includes("'hubin'"));
console.log(`Uji peran hubin: ${ok} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
