// Pembanding: fungsi minggu di PklInti (TypeScript) sama dengan salinan JS lama.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = {}; vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
const P = vm.runInContext('PklInti', c), iso = (d) => P.iso(d);
const tambah = (t, n) => { const d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const senin = (t) => { const d = new Date(t + 'T00:00:00'), w = d.getDay() || 7; d.setDate(d.getDate() - (w - 1)); return iso(d); };
function daftar(S, today) {
  let awal = '', akhir = '';
  S.forEach((x) => { const a = x.awal; let b = (x.selesai && x.selesai < today) ? x.selesai : today; if (x.jurnalAkhir && x.jurnalAkhir > b) b = x.jurnalAkhir; if (b < a) b = a; if (!awal || a < awal) awal = a; if (!akhir || b > akhir) akhir = b; });
  if (!awal) return [];
  const out = []; let s = senin(awal); const e = senin(akhir);
  for (let n = 0; s <= e && n < 80; n++, s = tambah(s, 7)) out.push(s);
  return out;
}
function rekap(sn, A, g, today, kerja) {
  const r = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  for (let i = 0; i < 7; i++) {
    const t = tambah(sn, i);
    if ((g.mulai && t < g.mulai) || (g.selesai && t > g.selesai) || t > today) continue;
    const has = (tp) => A.some((x) => x.tanggal === t && x.tipe === tp);
    if (has('masuk')) r.hadir++; else if (has('izin')) r.izin++; else if (has('sakit')) r.sakit++; else if (t < today && kerja(t)) r.alpa++;
  }
  return r;
}
let s = 1; const acak = (n) => (s = (s * 48271) % 2147483647) % n;
const tgl = () => tambah('2026-06-01', acak(700)), atau = () => (acak(3) ? tgl() : '');
for (let i = 0; i < 5000; i++) {
  const t = tgl(), today = tgl(), n = acak(30) - 15;
  assert.equal(P.tambahHari(t, n), tambah(t, n)); assert.equal(P.senin(t), senin(t));
  assert.equal(P.selisihMinggu(t, today), Math.round((Date.parse(today + 'T00:00:00') - Date.parse(t + 'T00:00:00')) / (7 * 86400000)));
  const S = Array.from({ length: acak(4) }, () => ({ awal: tgl(), selesai: atau(), jurnalAkhir: atau() }));
  assert.equal(JSON.stringify(P.daftarSenin(S, today)), JSON.stringify(daftar(S, today)));
  const sn = senin(t), g = { mulai: acak(2) ? tambah(sn, acak(9) - 2) : '', selesai: acak(2) ? tambah(sn, acak(9)) : '' };
  const hi = tambah(sn, acak(12) - 2), A = Array.from({ length: acak(8) }, () => ({ tanggal: tambah(sn, acak(7)), tipe: ['masuk', 'pulang', 'izin', 'sakit'][acak(4)] }));
  const k = (x) => x.charCodeAt(9) % 3 > 0;
  assert.equal(JSON.stringify(P.rekapMinggu(sn, A, g, hi, k)), JSON.stringify(rekap(sn, A, g, hi, k)));
}
console.log('Fungsi minggu PKL: 5.000 keadaan sama');
