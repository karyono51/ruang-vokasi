/* Pembanding tahap 6 bagian 1: foto, pemilih peta, data tab Peta, dan pengaturan lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const fungsi = (js, n) => {
  const a = js.indexOf('function ' + n + '('); assert(a >= 0, n);
  const b = js.slice(a, js.indexOf('\n', a));
  return (b.endsWith('}') && b.split('{').length === b.split('}').length ? b : js.slice(a, js.indexOf('\n}\n', a) + 2)) + '\n';
};
const js = pklSemua(), inti = baca('../js/pkl-inti.js');
const NAMA = ['pkFotoOk', 'pkFotoSrc', 'pkPump', 'pkSet', 'pkSetelanData', 'pkLokGalat', 'pkLeaflet', 'pkPeta', 'pkZoom', 'pklFotoTerima', 'pkPetaData'];
const baru = fungsi(js, 'pkAlatFoto') + NAMA.map((n) => fungsi(js, n)).join(''), lama = baca('./_pkl-peta6-lama.js');
let biji = 3;
const angka = () => (biji = (biji * 48271) % 2147483647);
const acak = (L) => L[angka() % L.length];
const data = () => ({ id: acak(['t1', 't2', 'a']), sid: acak(['s1', 's2']), tempatId: acak(['t1', 't2', '']), guruId: acak(['', 'g1', 'g2']), guruNama: acak(['', 'Pak A']), nama: acak(['', 'Budi', 'Ani']), kelas: acak(['', 'XII']), status: acak(['aktif', 'selesai']), tanggal: acak(['2026-12-24', '2026-12-23']), tipe: acak(['masuk', 'pulang', 'izin', 'sakit']), lokasi: acak(['ya', 'tidak']), jam: acak(['', '07:00']), uji: acak([0, 0, 1]), lat: acak(['', null, 'x', '-6,9', '-6.9', 100]), lng: acak(['', '107.6', 200]), radius: acak(['', 150]), foto: acak(['', 5, 'data:image/png;base64,AA==', 'data:text/html;base64,AA', 'drive:ada', 'drive:rusak', 'drive:baru', 'drive:gagal']) });
const daftar = () => Array.from({ length: acak([0, 1, 4, 7]) }, data);
const tunggu = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setImmediate(r)); };
const N = 700;
for (let n = 0; n < N; n++) {
  const D = { absen: daftar(), tempat: daftar(), tugas: daftar(), setelan: acak([[], [{ libur: 'x', tolak: 'tandai', daftar: 'selalu', foto: { izin: 1 } }], [{ daftar: 'z', tolak: 'q' }]]) };
  const foto = Array.from({ length: acak([1, 6]) }, data), f = acak([null, data()]), peta = acak([null, data()]), peran = acak(['admin', 'guru']), bisa = !!acak([0, 1]), muatOk = !!acak([0, 1, 1]), geo = !!acak([0, 1]);
  const umur = acak([0, 700000]), hasilKecil = acak(['', 'data:u']), kode = acak([1, 2, 3, undefined]), cariHasil = acak([[], [{ lat: '1', lon: '2' }], null]), kueri = acak(['', ' bengkel ']);
  const jalan = async (kodeJs) => {
    const log = [], cat = (...a) => log.push(JSON.stringify(a)), pendengar = {}, elemen = {};
    const el = (nama) => elemen[nama] || (elemen[nama] = { nama, value: kueri, setAttribute: (...a) => cat(nama, ...a), addEventListener: (j, h) => { pendengar[nama + ':' + j] = h; }, querySelector: (q) => el(q), appendChild: (x) => { cat(nama, 'tambah', x.nama, x.href || x.src || x.className, x.integrity); if (x.nama === 'script') Promise.resolve().then(() => { if (muatOk) { c.window.L = L; c.L = L; x.onload(); } else x.onerror(); }); }, remove: () => cat(nama, 'lepas') });
    const benda = (nama) => new Proxy({}, { get: (t, k) => (k === 'then' ? undefined : k === 'getZoom' ? () => 13 : k === 'getLatLng' ? () => ({ lat: 1, lng: 2 }) : k === 'on' ? (j, h) => { pendengar[nama + ':' + j] = h; } : (...a) => { cat(nama, k, ...a.map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x) : x))); return t.diri; }), set: (t, k, v) => { t[k] = v; return true; } });
    const obj = (nama) => { const t = benda(nama); t.diri = t; return t; };
    const L = { map: () => obj('map'), tileLayer: () => obj('ubin'), marker: () => obj('pin'), circle: () => obj('lingkar'), divIcon: (o) => o };
    const PKD = { cache: { ada: 'data:image/jpeg;base64,QQ==', rusak: 'javascript:1' }, loading: {}, failed: { gagal: 1e15 }, q: [], run: 0, tm: 0 };
    const PK = { f: f && { ...f }, mode: 'list', msg: '', ft: '2026-12-24' };
    const c = {
      window: {}, document: { createElement: (t) => { const x = el(t + Object.keys(elemen).length); x.nama = t; return x; }, head: el('head'), body: el('body') },
      navigator: geo ? { geolocation: { getCurrentPosition: (ok, gagal) => { ok({ coords: { latitude: 3, longitude: 4 } }); gagal(); } } } : {},
      fetch: async (u) => { cat('fetch', u); if (!cariHasil) throw new Error('x'); return { json: async () => cariHasil }; }, setTimeout: (h) => { h(); return 1; },
      PKD, PK, PK_LEAF: { css: 'c', cssSri: 'cs', js: 'j', jsSri: 'js' }, PK_SET0: { tolak: 'tolak', daftar: 'belum', foto: { masuk: 1, pulang: 1, izin: 0, sakit: 0, jurnal: 1 } },
      S: { tab: 'pkl', user: { id: 'g1' } }, ldCall: bisa ? () => {} : undefined, pkRepoDrive: (o) => { cat('ambil', o); return o.fileId === 'baru' ? Promise.resolve({ data: 'data:image/png;base64,BB==' }) : Promise.reject(new Error('x')); },
      render: () => cat('render'), toast: (m) => cat('toast', m), esc: (s) => String(s).replace(/"/g, '&quot;'), pkById: (k, id) => D.absen.filter((x) => x.id === id)[0] || null, pkList: (k) => D[k], pkToday: () => '2026-12-24',
      pkCompress: (file, cb) => cb(hasilKecil), pkLokIsi: (...a) => cat('isi', ...a), pkTempatSaya: () => (peran === 'guru' ? D.tempat.slice(0, 2) : null), pkContohTersembunyi: (g) => g.nama === 'Ani',
      pkUser: (id) => (id === 'g2' ? { nama: 'Zed' } : null), pkNm: (o) => o.nama || '-', pkKl: (o) => o.kelas, pkHariTempat: (t) => t, pkMasukKerja: (_, t) => t === 't1',
    };
    vm.createContext(c); vm.runInContext(inti + '\n' + kodeJs, c);
    cat(c.pkSet(), c.pkSetelanData(), c.pkPetaData(), c.pkLokGalat({ code: kode }), c.pkLokGalat());
    cat(foto.map((a) => c.pkFotoSrc(a))); await tunggu(); cat(foto.map((a) => c.pkFotoSrc(a)), PKD.cache, Object.keys(PKD.failed), PKD.run);
    D.absen.forEach((a) => c.pkZoom(a.id));
    c.pklFotoTerima({ lastModified: Date.now() - umur }, { value: 'x' }); cat(PK.f, PK.msg);
    PK.f = peta; c.pkPeta(); await tunggu();
    for (const k of Object.keys(pendengar).sort()) { if (/:(click|submit|dragend)$/.test(k) && !/:x$/.test(k)) pendengar[k]({ preventDefault() {}, latlng: { lat: 5, lng: 6 } }); await tunggu(); }
    return log.join('\n');
  };
  assert.strictEqual(await jalan(baru), await jalan(lama), 'beda pada keadaan ' + n);
}
console.log('foto, peta, dan pengaturan PKL: ' + N + ' keadaan sama dengan kode lama');
