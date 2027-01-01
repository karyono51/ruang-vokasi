/* LKPD dari kosong yang diaktifkan menjadi v2 (v231): struktur lengkap dan baris kosong dibuang. */
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../js/lkpd-v2-struktur.js', import.meta.url), 'utf8');
const ambil = src.slice(src.indexOf('var LKS_OBS='), src.indexOf('(function(){\n var t0=lkeTabInfo;'));
const ctx = vm.createContext({});
vm.runInContext(`function lkeT(v){return String(v==null?'':v).trim()}function lkeNum(v){return Number(String(v).replace(',','.'))}
function lkeBlank(r){return !r.some(x=>lkeT(x))}function lksV(){return {}}let pesan='';function toast(t){pesan=t}` + ambil, ctx);
let gagal = 0;
const cek = (nama, ok) => { console.log((ok ? 'ok    ' : 'GAGAL ') + nama); if (!ok) gagal++; };
const kosong = { S: { steps: [{ t: '' }], safety: [''], checks: [['', '']] } };
cek('isian kosong ditolak', ctx.lksAktifkan(kosong) === false && !kosong.src);
const d = { S: { title: 'Oli', duration: '90', steps: [{ t: 'A', m: 10 }, { t: 'B', m: '' }, { t: '' }], safety: ['APD', ''], checks: [['Volume', 'x'], ['', '']] } };
cek('diaktifkan', ctx.lksAktifkan(d) === true && d.S.v2baru);
const V = d.src.v2;
cek('baris kosong dibuang', d.S.steps.length === 2 && d.S.safety.length === 1 && d.S.checks.length === 1);
cek('indeks cocok', V.langkah.map((l) => l.i).join() === '0,1' && V.cekK.join() === '1');
cek('menit pertemuan konsisten', V.pertemuan[0].praktik === 55 && V.pertemuan[0].menit === 90 && V.jp === 2);
cek('observasi punya aspek penghenti dan bobot 100', V.obs.aspek.some((a) => a.stop) && V.obs.aspek.reduce((t, a) => t + a.b, 0) === 100);
process.exit(gagal ? 1 : 0);
