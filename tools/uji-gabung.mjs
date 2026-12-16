/* Uji penggabung skrip (tools/gabung.mjs): node tools/uji-gabung.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
import { gabungHtml, gabungSw } from './gabung.mjs';
import { sisipPratata } from './pratata.mjs';
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let gagal = 0;
const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const idx = baca('index.html'), g = gabungHtml(idx);
const sw = gabungSw(baca('service-worker.js'), idx, g.berkas, g.v);
let sah = true; try { new vm.Script(g.kode); new vm.Script(sw); } catch (e) { sah = false; console.log(e.message); }
T('bundel dan service worker sah secara sintaks', sah);
T('satu tag bundel menggantikan ' + g.berkas.length + ' skrip', g.html.split('<script src="js/app.js?v=').length === 2 && g.berkas.every((f) => !g.html.includes('<script src="' + f + '?')));
const lokal = JSON.parse(/^var LOCAL=(\[.*\]);$/m.exec(sw)[1]);
T('daftar offline memuat bundel, tanpa berkas satuan dan modul malas', lokal.includes('js/app.js?v=' + g.v) && !lokal.some((u) => g.berkas.includes(u.split('?')[0]) || /-react\.js/.test(u)));
const p = sisipPratata(g.html);
T('pratata beranda terbentuk dari js/publik.js', p.includes('<template id="pratata">') && /<template id="pratata">[\s\S]*class="pb[ "]/.test(p));
process.exit(gagal ? 1 : 0);
