/* Uji modul malas (js/muat-malas.js): node tools/uji-malas.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto';
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let gagal = 0;
const T = (n, c, i) => { console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' -> ' + JSON.stringify(i))); if (!c) gagal++; };
const idx = baca('index.html'), sw = baca('service-worker.js');
const peta = JSON.parse(/id="muat-malas">([^<]*)</.exec(idx)[1]);
const daftar = Object.keys(peta);
T('daftar modul malas boleh kosong (pemindai PDF sudah dihapus)', Array.isArray(daftar));
T('js/pindai.js tidak ada lagi di index.html', !/pindai\.js/.test(idx));
for (const p of daftar) {
  const h = crypto.createHash('sha1').update(fs.readFileSync(new URL('../' + p, import.meta.url))).digest('hex').slice(0, 8);
  T(p + ': hash di index.html sama dengan isi berkas (jalankan tools/rilis.mjs bila beda)', peta[p] === h, [peta[p], h]);
  T(p + ': tidak ada tag <script> berurutan untuk modul malas', !new RegExp('<script src="' + p.replace('.', '\\.')).test(idx));
  T(p + ': masuk cache offline service worker dengan alamat berversi', sw.includes("'" + p + '?v=' + h + "'"));
}
T('muat-malas.js dimuat sebelum pkl.js', idx.indexOf('js/muat-malas.js') > 0 && idx.indexOf('js/muat-malas.js') < idx.indexOf('js/pkl-menu-react.js'));

/* perilaku: muatMalas memuat skrip berversi tepat satu kali; gagal muat menolak janji dan boleh diulang */
const dipasang = [];
const ctx = { document: { getElementById: () => ({ textContent: JSON.stringify({ 'js/x.js': 'abc12345' }) }), head: { appendChild(el) { dipasang.push(el.src); setTimeout(() => el.onload(), 0); } }, createElement: () => ({ remove() {} }) }, setTimeout, Promise, JSON, Error, console };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(baca('js/muat-malas.js'), ctx);
await vm.runInContext("Promise.all([muatMalas('js/x.js'), muatMalas('js/x.js')])", ctx);
T('muatMalas memuat js/x.js berversi tepat satu kali', dipasang.length === 1 && dipasang[0] === 'js/x.js?v=abc12345', dipasang);
const ctx2 = { document: { getElementById: () => ({ textContent: '{}' }), head: { appendChild(el) { setTimeout(() => el.onerror(), 0); } }, createElement: () => ({ remove() {} }) }, setTimeout, Promise, JSON, Error };
ctx2.window = ctx2; vm.createContext(ctx2); vm.runInContext(baca('js/muat-malas.js'), ctx2);
let pesan = ''; try { await vm.runInContext("muatMalas('js/y.js')", ctx2); } catch (e) { pesan = e.message; }
T('gagal memuat: janji ditolak dengan pesan jelas', /gagal dimuat/.test(pesan), pesan);
console.log(gagal ? '\n' + gagal + ' GAGAL' : '\nSemua uji modul malas lolos');
process.exit(gagal ? 1 : 0);
