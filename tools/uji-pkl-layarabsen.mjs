/* Pembanding tahap 6 bagian 4 (buka layar, pilih jenis, kirim sampai tersimpan) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const inti = baca('../js/pkl-inti.js'), lama = baca('./_pkl-layarabsen-lama.js'), src = pklSemua();
const potong = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); assert(i >= 0 && j > i, a); return src.slice(i, j); };
const baru = potong('function pkAbsenBuka(){', 'function pkAbsenFormData(){') + potong('function pkAbsenKirim(){', '/* ---------- Tampilan siswa')
  + 'function pkPilihJenis(v){PklInti.layarAbsen.pilihJenis(PK,v,pkAbsenKunci(S.user.id),toast,function(){render()})}';
let biji = 7;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
async function jalan(kode, k) {
  const log = [], waktu = [], PK = { mode: k.mode, msg: 'x', absenSesi: k.sesi, f: { ...k.f }, gps: k.gps, kirim: k.kirim, loaded: false };
  const c = vm.createContext({
    PK, S: { user: { id: 's', nama: 'n', kelas: k.kelas } }, PK_TIPE: { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' },
    Date: class extends Date { static now() { return 1000000; } }, Promise,
    setTimeout: (cb, ms) => { waktu.push([cb, ms || 0]); },
    pkTugasSiswa: () => k.tg, pkToday: () => 'd', pkJam: () => 'j', actRole: () => k.peran, pkFotoWajib: () => k.wajib, render: () => log.push(['gambar', PK.msg, PK.kirim, PK.mode]),
    pkAbsenKunci: () => k.kunci, pkMasukMalam: () => k.malam, pkList: () => k.A, pkById: () => k.tp, pkTempatBerkoordinat: (t) => k.ada && !!t, pkSet: () => ({ tolak: k.tolak }),
    pkJarak: () => k.jarak, pkAbsId: (...a) => a.join(), pkGpsSegar: (cb) => { log.push(['gpsSegar']); PK.gps = k.gps2; cb(); }, pkGps: () => log.push(['gps']),
    toast: (m) => log.push(['toast', m]), pkLoad: () => log.push(['muat']),
    pkPut: (n, o) => { log.push(['put', n, JSON.stringify(o)]); if (k.simpan === 'gantung') return new Promise(() => {}); if (k.simpan === 'gagal') return Promise.reject(1); if (k.simpan === 'dup') o.dup = true; return Promise.resolve(k.simpan !== 'offline'); },
  });
  vm.runInContext(inti + kode, c);
  if (k.aksi === 'buka') c.pkAbsenBuka(); else if (k.aksi === 'jenis') c.pkPilihJenis(k.pilih); else { c.pkAbsenKirim(); c.pkAbsenKirim(); }
  await new Promise((r) => setImmediate(r));
  for (const [cb, ms] of waktu.slice()) { log.push(['waktu', ms]); cb(); }
  await new Promise((r) => setImmediate(r));
  return JSON.stringify([log, PK]);
}
const tipe = ['masuk', 'pulang', 'izin', 'sakit'], hitung = {};
for (let i = 0; i < 6000; i++) {
  const titik = () => acak([null, { lat: 1.234567, lng: 2, acc: 0, t: 999000 }, { lat: 1, lng: 2, acc: 100, t: 1 }, { lat: 1, lng: 2, acc: 900 }]);
  const k = { aksi: acak(['buka', 'jenis', 'kirim', 'kirim', 'kirim', 'kirim']), pilih: acak(tipe), mode: acak(['absen', 'list']), sesi: acak([undefined, 3]), kirim: acak([0, 0, 0, 5]),
    f: { tipe: acak(tipe), foto: acak(['', 'x', 'x']), fotoLangsung: acak([0, 1, 1]), fotoTgl: acak(['d', 'd', 'z']), cat: acak(['', ' ', ' c ']) },
    peran: acak(['siswa', 'siswa', 'siswa', 'guru']), tg: acak([null, { tempatId: 't', status: 'aktif' }, { tempatId: 't', status: 'aktif' }]), kelas: acak(['', 'XII']),
    wajib: acak([0, 1]), malam: acak([null, null, { tanggal: 'c' }]), kunci: acak([{}, {}, { mulai: 'Belum', masuk: 'Belum' }, { masuk: 'sudah', izin: 'sudah' }]),
    A: acak([[], [], [{ sid: 's', tanggal: 'd', tipe: 'masuk' }], [{ sid: 's', tanggal: 'c', tipe: 'masuk' }]]), tp: acak([undefined, { lat: '1', lng: '2', radius: 50 }]),
    ada: acak([true, false]), tolak: acak(['tolak', 'tanda']), jarak: acak([10, 240, 9999]), gps: titik(), gps2: titik(), simpan: acak(['ok', 'offline', 'dup', 'gagal', 'gantung']) };
  const x = await jalan(baru, k);
  assert.strictEqual(x, await jalan(lama, k), 'kasus ' + i + ' ' + JSON.stringify(k));
  for (const s of ['"put"', 'gpsSegar', 'terlalu lama', 'sudah tercatat sebelumnya', 'gagal dikirim']) if (x.includes(s)) hitung[s] = (hitung[s] || 0) + 1;
}
assert.strictEqual(Object.keys(hitung).length, 5, 'ada jalur yang tidak teruji: ' + JSON.stringify(hitung));
console.log('uji-pkl-layarabsen: 6000 kasus sama', JSON.stringify(hitung));
