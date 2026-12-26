/* Uji perilaku router (js/rute-react.js) dengan DOM tiruan. */
import fs from 'node:fs';
import vm from 'node:vm';
const kode = fs.readFileSync(new URL('../js/rute-react.js', import.meta.url), 'utf8');
let gagal = 0;
const cek = (n, ok) => { console.log((ok ? 'lolos ' : 'GAGAL ') + n); if (!ok) gagal++; };
function buat(hash, ua = 'Chrome') {
  const simpanan = {}, dengar = {}, g = { klik: '', location: { pathname: '/a/', search: '', hash, href: 'https://x/a/' + hash } };
  Object.assign(g, {
    S: { user: null, tab: 'beranda', kelas: 'X' }, V: { mode: 'list' }, MENU_ITEM: { rekap: ['rekap-nilai', 'Rekap nilai'] },
    navigator: { userAgent: ua }, toast() {}, console, setTimeout,
    document: { title: 'Awal', querySelector: (q) => q.includes('"rekap"') ? { click() { g.klik = 'rekap'; g.S.tab = 'rekap'; g.render(); } } : null },
    history: { state: null, replaceState(s, t, u) { g.location.hash = u.includes('#') ? u.slice(u.indexOf('#')) : ''; } },
    sessionStorage: { getItem: (k) => simpanan[k] ?? null, setItem: (k, v) => { simpanan[k] = v; }, removeItem: (k) => { delete simpanan[k]; } },
    addEventListener: (n, f) => { dengar[n] = f; }, render() {},
  });
  g.window = g; vm.createContext(g); vm.runInContext(kode, g);
  return g;
}
let g = buat('#rekap-nilai'); g.S.user = {}; g.render(); g.render();
cek('tautan menu dibuka setelah masuk', g.klik === 'rekap' && g.location.hash === '#rekap-nilai' && g.document.title === 'Rekap nilai | Ruang Vokasi');
g.S.user = null; g.render();
cek('keluar membersihkan alamat', g.location.hash === '' && g.document.title === 'Awal');
g = buat('', 'SEB/3'); g.S.user = {}; g.S.tab = 'rekap'; g.render();
cek('Safe Exam Browser: alamat tidak disentuh', g.location.hash === '');
process.exit(gagal ? 1 : 0);
