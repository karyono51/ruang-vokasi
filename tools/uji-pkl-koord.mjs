// Uji alat koordinat Tempat PKL: tempel angka/tautan Maps, saringan "belum berkoordinat", isian cepat
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const inti = fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8');
const potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const pesan = [], disimpan = [];
const T = { t1: { id: 't1', nama: 'Bengkel A' }, t2: { id: 't2', nama: 'Bengkel B', lat: -6.9, lng: 107.6 } };
const PK = { kq: {}, flt: {} };
const c = { PK, isLihat: () => false, toast: m => pesan.push(m), render() {}, pkById: (k, id) => T[id],
  pkPut: async (k, o) => { disimpan.push(o); return true; }, esc: x => String(x) };
vm.createContext(c);
vm.runInContext(inti + '\n' + potong('function pkLokTempel(', 'function pkLeaflet(') + potong('function pkTempatBerkoordinat', 'function pkTempatBerkoordinat') + 'function pkTempatBerkoordinat(tp){return !!(tp&&tp.lat&&tp.lng&&!isNaN(+tp.lat)&&!isNaN(+tp.lng))}', c);

const eq = (v, h) => assert.strictEqual(JSON.stringify(c.pkLokTempel(v)), JSON.stringify(h), String(v));
eq('-6.9175, 107.6191', [-6.9175, 107.6191]);
eq('-6,9175 107,6191', [-6.9175, 107.6191]);
eq('https://www.google.com/maps/place/Bengkel/@-6.9175,107.6191,17z/data=!3m1!4b1', [-6.9175, 107.6191]);
eq('https://www.google.com/maps/place/X/@-6.9000,107.6000,17z/data=!4m5!3m4!1s0x2e68:0x1!8m2!3d-6.9175!4d107.6191', [-6.9175, 107.6191]); // pin tempat lebih utama daripada pusat peta
eq('https://maps.google.com/?q=-6.9175,107.6191', [-6.9175, 107.6191]);
eq('https://www.google.com/maps?ll=-6.9175%2C107.6191&z=15', [-6.9175, 107.6191]);
eq('https://www.google.com/maps/search/?api=1&query=-6.9175%2C107.6191', [-6.9175, 107.6191]);
eq('https://www.google.com/maps/place/Bengkel+Maju', null);
eq('https://maps.app.goo.gl/abc123', null);
eq('91, 107', null); eq('-6.9 200.5', null); eq('halo', null); eq('', null);
assert.ok(c.pkLokPendek('https://maps.app.goo.gl/abc123') && !c.pkLokPendek('-6.9, 107.6'));

// isian cepat
PK.kq.t1 = 'https://maps.app.goo.gl/abc';
await await c.pkKoordSimpan('t1');
assert.ok(!disimpan.length && /Tautan pendek/.test(pesan.pop()), 'tautan pendek: tidak disimpan, ada petunjuk');
PK.kq.t1 = 'ngawur'; await c.pkKoordSimpan('t1');
assert.ok(!disimpan.length && /tidak terbaca/.test(pesan.pop()), 'teks ngawur ditolak');
PK.kq.t1 = 'https://www.google.com/maps/@-6.9175,107.6191,17z';
await c.pkKoordSimpan('t1');
assert.strictEqual(disimpan.length, 1); assert.strictEqual(T.t1.lat, -6.9175); assert.strictEqual(T.t1.lng, 107.6191);
assert.ok(!('t1' in PK.kq), 'isian dibersihkan setelah tersimpan');
c.isLihat = () => true; PK.kq.t2 = '-1, 1'; await c.pkKoordSimpan('t2');
assert.strictEqual(T.t2.lat, -6.9, 'peran lihat tidak bisa mengubah'); c.isLihat = () => false;

// saringan, banner, penanda
assert.match(src, /tempat:\['kota','bidang','pks','monitor','koord'\]/);
const nilai = (a, o) => c.PklInti.saring({ berkoordinat: c.pkTempatBerkoordinat }, { atribut: [a], label: { [a]: ['x', 'y'] }, tetap: {}, satuan: 's' }, {}, [o]).item[0].opsi[1].v;
assert.strictEqual(nilai('koord', T.t1), 'ada'); assert.strictEqual(nilai('koord', {}), 'belum');
assert.match(fs.readFileSync(new URL('../react/src/features/pkl/TabUtama.tsx', import.meta.url), 'utf8'), /data-act="pkl-koord-belum"/); assert.match(src, /a==='pkl-koord-simpan'\)pkKoordSimpan\(v\)/);
assert.match(src, /dataset\.pkkoord\)\{\(PK\.kq=PK\.kq\|\|\{\}\)\[t\.dataset\.pkkoord\]=t\.value;return\}/, 'ketikan disimpan agar tidak hilang saat render ulang');
// saringan jurnal "Belum diberi catatan" mengikuti catatan guru
assert.strictEqual(nilai('verif', { cat: 'ok' }), 'sudah'); assert.strictEqual(nilai('verif', { verif: 'guru' }), 'sudah'); assert.strictEqual(nilai('verif', {}), 'belum');
console.log('uji koordinat tempat PKL: lolos');
