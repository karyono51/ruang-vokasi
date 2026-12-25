/* Bundel layar PKL (js/pkl-layar-react.js): pengganti berkas js/pkl-*.js tulisan tangan. Fungsinya dipasang sebagai global
   karena js/pkl.js dan berkas lama lain masih memanggilnya langsung. */
import * as repo from './repo';
import * as dataOrang from './dataOrang';
import * as cetakPkl from './cetakPkl';
import * as cetakDaftar from './cetakDaftar';
import * as mingguan from './mingguan';
import * as excel from './excelTempat';
import * as modBeranda from './beranda';
import * as modIo from './io';
import * as modAlat from './siswaAlat';
import * as formulir from './formulir';
import * as pengingat from './pengingat';

Object.assign(globalThis, repo, dataOrang, cetakPkl, cetakDaftar, mingguan, excel, modBeranda, modIo, modAlat, formulir, pengingat);
// uji di node memuat bundel tanpa DOM
if (typeof document !== 'undefined') { excel.pasangExcelTempat(); mingguan.pasangMingguan(); modBeranda.pasangBeranda(); modIo.pasangIo(); }
