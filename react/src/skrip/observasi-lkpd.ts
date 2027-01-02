/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars -- skrip klasik: dipanggil js/observasi-v2.js */
// Lembar observasi LKPD mengikuti susunan Observasi UKK kelas XII: A Persiapan, B Proses kerja,
// C K3 dan lingkungan, D Hasil dan waktu; skala 1-4, nilai akhir = jumlah nilai aspek / N.
// Isinya disusun dari LKPD. Salinan lembar disimpan bersama nilai, sehingga LKPD yang diubah tidak menggeser nilai lama.

function oblPendek(s: unknown, n: number): string {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trim() + '…' : t;
}
function oblLangkah(m: any): any[] { return (m.steps || []).filter((x: any) => oblPendek(x && x[0], 140) !== ''); }
/* Butir sepeda motor dan oli bekas hanya untuk LKPD yang menyangkut motor: dikenali dari judul, unit, alat, dan langkah. */
const OBL_MOTOR = /\b(motor|mesin|engine|oli|busi|karburator|injeksi|rem|kopling|cvt|transmisi|rantai|roda|ban|aki|sasis|suspensi|knalpot|radiator|pengapian|piston|silinder|katup|klep)\b/i;
function oblMotor(m: any): boolean {
  return OBL_MOTOR.test([m.title, m.unit, ...(m.tools || []), ...(m.steps || []).map((x: any) => x && x[0] + ' ' + x[2])].join(' '));
}
function oblSusun(m: any): any {
  const motor = oblMotor(m);
  const gabung = (a: any[]) => oblPendek((a || []).map((x) => String(x).trim()).filter(Boolean).join('; '), 160);
  const periksa = gabung((m.checks || []).map((r: any) => r && r[0]));
  const standar = gabung((m.checks || []).filter((r: any) => r && r[1]).map((r: any) => r[0] + ': ' + r[1]));
  const grup: [string, string, [string, string][]][] = [
    ['a', 'A. Persiapan', [
      ['Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)', ''],
      ['Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan', gabung(m.tools)],
      ['Memeriksa kondisi alat ukur sebelum dipakai', ''],
      ['Memposisikan sepeda motor dengan aman (standar tengah/dudukan)', '']]],
    ['b', 'B. Proses kerja', oblLangkah(m).map((x: any) => [oblPendek(x[0], 140), oblPendek(x[2], 160)] as [string, string])],
    ['c', 'C. K3 dan lingkungan', [
      ['Menerapkan K3 selama bekerja', gabung(m.safety)],
      ['Menangani oli bekas dan limbah dengan benar', ''],
      ['Merapikan dan membersihkan area kerja serta alat setelah selesai', '']]],
    ['d', 'D. Hasil dan waktu', [
      ['Menyelesaikan pekerjaan dalam ' + (Number(m.duration) || 45) + ' menit', ''],
      ['Mengisi hasil pemeriksaan dengan jujur dan lengkap', periksa],
      ['Menarik kesimpulan sesuai standar/spesifikasi', standar]]]
  ];
  const aspek: any[] = [];
  grup.forEach(([p, g, t]) => t.forEach(([n, ket], i) => {
    /* nomor id tetap, butir yang tidak berlaku dilewati */
    if (!motor && ((p === 'a' && i === 3) || (p === 'c' && i === 1))) return;
    aspek.push({ id: p + (i + 1), g, n, ket, d: {}, ...(p === 'c' && i === 0 ? { stop: true } : {}) });
  }));
  aspek.forEach((a) => { a.b = 100 / aspek.length; });
  return { format: 'ukk', mod: m.id, aspek, indikator: [], panduan: [], henti: 'Hentikan praktik bila siswa mengabaikan K3 (skala 1 pada Menerapkan K3).' };
}
function oblPunyaRubrik(m: any): boolean { return !!(m && m.v2 && m.v2.obs && m.v2.obs.aspek && m.v2.obs.aspek.length); }
function oblBisa(m: any): boolean {
  const w = window as any;
  if (oblPunyaRubrik(m)) return true;
  if (!m || m.active === false || (typeof w.lkBuiltin === 'function' && w.lkBuiltin(m.id))) return false;
  return oblLangkah(m).length > 0 && (typeof w.lkBolehLihat !== 'function' || w.lkBolehLihat(m));
}
/* Bawaan tetap memakai rubriknya. Rubrik yang sudah diubah guru juga dihormati. Selain itu: susunan UKK XII. */
function oblFormatAwal(m: any): 'ukk' | 'rubrik' {
  const w = window as any;
  if (!oblPunyaRubrik(m)) return 'ukk';
  if (typeof w.lkBuiltin !== 'function' || w.lkBuiltin(m.id)) return 'rubrik';
  const tanda = (o: any) => ((o && o.aspek) || []).map((a: any) => a.n + '|' + a.b).join('/');
  const asal = (w.LKPD_DEFAULT_MODULES || []).map((x: any) => tanda(x.v2 && x.v2.obs));
  if (typeof w.lksObsUmum === 'function') asal.push(tanda(w.lksObsUmum('')));
  return asal.indexOf(tanda(m.v2.obs)) > -1 ? 'ukk' : 'rubrik';
}
/* Lembar untuk formulir yang sedang diisi. */
function oblDraf(m: any, d: any): any {
  const f = (d && d.fmt) || oblFormatAwal(m);
  if (f !== 'ukk') return m.v2.obs;
  if (!d) return oblSusun(m);
  if (!d.lembar || d.lembar.mod !== m.id) d.lembar = oblSusun(m);
  return d.lembar;
}
/* Lembar untuk catatan tersimpan: salinan di catatan lebih dulu, lalu rubrik LKPD (catatan lama). */
function oblRekam(m: any, p: any): any { return (p && p.lembar) || (m && m.v2 && m.v2.obs) || null; }

/* Beberapa job dan siswa sekaligus, seperti Observasi UKK: tiap tab = satu LKPD dengan siswa dan nilainya sendiri.
   OB.ds hanya berlaku bila memuat draf yang sedang dibuka; draf lama yang ditinggalkan diabaikan. */
const OBL_MAX = 4;
function oblSlot(): any[] {
  const o = (window as any).OB;
  return o.ds && o.ds.indexOf(o.d) > -1 ? o.ds : [o.d];
}
function oblJudulSlot(d: any): string {
  const w = window as any;
  const m = w.ob2Mod(d.v2), R = w.obsRoster(d), n = d.pilih.length;
  const siapa = n === 0 ? 'belum ada siswa' : n === 1 ? ((R[d.pilih[0]] || {}).nama || '1 siswa') : n + ' siswa';
  return '<b>' + w.esc(oblPendek(m ? m.title : d.v2, 40)) + '</b><span class="note">' + w.esc(siapa) + '</span>';
}
function oblBarHtml(d: any): string {
  if (!d || d.id) return '';
  const L = oblSlot();
  const tab = L.length < 2 ? '' : '<div class="seg obu-slot" role="tablist" aria-label="Job yang diobservasi bersamaan">' + L.map((x, i) =>
    '<button type="button" role="tab" aria-selected="' + (x === d) + '" aria-pressed="' + (x === d) + '" data-act="obl-slot" data-v="' + i + '">' + oblJudulSlot(x) + '</button>').join('') + '</div>';
  return tab + (L.length < OBL_MAX ? '<button type="button" class="btn small" data-act="obl-slot" data-v="job">+ Job lain</button>' : '');
}
/* Job baru membawa guru, kelas, tanggal, dan siswa dari tab yang dibuka; LKPD yang belum dipakai didahulukan. */
function oblTambah(): boolean {
  const w = window as any, o = w.OB, asal = o.d, L = oblSlot();
  if (L.length >= OBL_MAX) return false;
  const d = w.obsBaru('siswa');
  ['guruSel', 'guruNama', 'kelas', 'tanggal', 'jam', 'jenis'].forEach((k) => { d[k] = asal[k]; });
  d.pilih = asal.pilih.slice();
  d.man = (asal.man || []).map((x: any) => ({ ...x }));
  const pakai = L.map((x) => x.v2), mods = w.ob2Mods();
  const m = mods.find((x: any) => pakai.indexOf(x.id) < 0 && x.kelas === d.kelas) || mods.find((x: any) => pakai.indexOf(x.id) < 0) || mods[0];
  Object.assign(d, { v2: m.id, mapel: m.title, materi: m.id, fmt: '', lembar: null, per: {}, nilai: {}, cat: {}, cur: '' });
  w.obsEnsure(d);
  o.ds = L.concat([d]);
  o.d = d;
  return true;
}
/* Setelah tab disimpan atau dibatalkan: pindah ke tab berikutnya. False bila tidak ada lagi. */
function oblLanjut(): boolean {
  const o = (window as any).OB;
  if (o.d.id) return false; /* mengubah catatan lama tidak menyentuh draf */
  const L = oblSlot(), i = L.indexOf(o.d);
  const sisa = L.filter((x) => x !== o.d);
  o.ds = sisa.length ? sisa : null;
  if (!sisa.length) { oblDrafHapus(); return false; }
  o.d = sisa[Math.min(i, sisa.length - 1)];
  o.mode = 'form';
  return true;
}
document.addEventListener('click', (e) => {
  const w = window as any, b = (e.target as HTMLElement).closest<HTMLElement>('[data-act="obl-slot"]'), o = w.OB;
  if (!b || !o || !o.d) return;
  w.obsFlush(o.d);
  if (b.dataset.v === 'job') { if (!oblTambah()) return; } else {
    const L = oblSlot(), x = L[Number(b.dataset.v)];
    if (!x) return;
    o.ds = L; o.d = x; w.obsEnsure(x);
  }
  o.sq = '';
  w.render();
  window.scrollTo(0, 0);
});

/* Tampilan siswa dan cetakan mengikuti lembar yang dipakai guru. '' = LKPD ini memakai rubrik berbobot. */
function oblKelompok(m: any): [string, any[]][] {
  const g: [string, any[]][] = [];
  oblSusun(m).aspek.forEach((a: any) => {
    const akhir = g[g.length - 1];
    if (akhir && akhir[0] === a.g) akhir[1].push(a); else g.push([a.g, [a]]);
  });
  return g;
}
const OBL_ATURAN = 'Tiap aspek diberi skala 1–4: 1 Belum Kompeten (di bawah 61), 2 Cukup Kompeten (61–74), 3 Kompeten (75–90), 4 Sangat Kompeten (91–100). Nilai akhir = jumlah nilai semua aspek dibagi banyak aspek. Skala 1 pada Menerapkan K3 menghentikan praktik.';
function oblSiswaHtml(m: any): string {
  if (oblFormatAwal(m) !== 'ukk') return '';
  const E = (window as any).lkEsc;
  return '<section class="card"><h2>Penilaian kinerja oleh guru</h2><p class="note">' + OBL_ATURAN + '</p>' +
    oblKelompok(m).map(([g, L]) => '<h3>' + E(g) + '</h3><ul class="plain">' + L.map((a) => '<li>' + E(a.n) + (a.ket ? '<br><small class="note">' + E(a.ket) + '</small>' : '') + '</li>').join('') + '</ul>').join('') +
    '</section>';
}
function oblCetakHtml(m: any): string {
  if (oblFormatAwal(m) !== 'ukk') return '';
  const E = (window as any).lkEsc;
  let no = 0;
  return '<h3 class="lkf-h3">Penilaian kinerja oleh guru</h3><p>' + OBL_ATURAN + '</p>' +
    '<table class="lkf-t"><thead><tr><th style="width:10mm">No</th><th>Aspek</th><th style="width:22mm">Skala (1–4)</th><th style="width:16mm">Nilai</th></tr></thead><tbody>' +
    oblKelompok(m).map(([g, L]) => '<tr><td colspan="4"><b>' + E(g) + '</b></td></tr>' + L.map((a) => '<tr class="tinggi"><td class="k">' + (++no) + '</td><td>' + E(a.n) + '</td><td></td><td></td></tr>').join('')).join('') +
    '</tbody></table>';
}

/* Draf observasi baru disimpan di perangkat per akun, agar tidak hilang bila aplikasi ditutup.
   Dihapus hanya saat semua tab sudah disimpan atau dibatalkan. Berlaku 24 jam. */
const OBL_UMUR = 24 * 3600e3;
let oblTunda = 0;
function oblDrafKunci(): string { const w = window as any; return 'tbsm-obl-draf:' + ((w.S.user && w.S.user.id) || ''); }
function oblDrafHapus(): void { try { localStorage.removeItem(oblDrafKunci()); } catch { /* penyimpanan ditolak */ } }
function oblDrafSimpan(): void {
  const w = window as any, o = w.OB, u = w.S && w.S.user;
  if (!u || !o || o.mode !== 'form' || o.tipe !== 'siswa' || !o.d || o.d.id || !o.d.v2) return;
  const L = oblSlot();
  if (L.some((d) => d.oblUid && d.oblUid !== u.id)) { o.mode = 'list'; o.d = null; o.ds = null; return; } /* akun berganti */
  if (!L.some((d) => d.pilih.length)) return;
  L.forEach((d) => { d.oblUid = u.id; w.obsFlush(d); });
  try { localStorage.setItem(oblDrafKunci(), JSON.stringify({ t: Date.now(), i: L.indexOf(o.d), ds: L })); } catch { /* penuh atau ditolak */ }
}
function oblDrafPulih(): void {
  const w = window as any, o = w.OB;
  if (!w.S.user || o.mode !== 'list' || o.d) return;
  try {
    const x = JSON.parse(localStorage.getItem(oblDrafKunci()) || 'null');
    if (!x) return;
    const ds = (Date.now() - x.t < OBL_UMUR ? x.ds : []).filter((d: any) => d && d.v2 && d.per && Array.isArray(d.pilih) && w.ob2Mod(d.v2));
    if (!ds.length) { oblDrafHapus(); return; }
    ds.forEach((d: any) => { const k = d.cur; d.cur = ''; if (d.pilih.indexOf(k) > -1) w.obsLoad(d, k); else w.obsEnsure(d); });
    o.d = ds[Math.max(0, Math.min(x.i, ds.length - 1))];
    o.ds = ds;
    o.mode = 'form';
    w.toast('Isian observasi yang belum disimpan dipulihkan.');
  } catch { oblDrafHapus(); }
}
const oblLayarAsal = (window as any).viewObservasi;
(window as any).viewObservasi = function (this: unknown, ...a: unknown[]) {
  const w = window as any;
  if (w.S.tab === 'observasi-siswa' && !(typeof w.isLihat === 'function' && w.isLihat())) {
    if (w.OB.tipe !== 'siswa') { w.OB.tipe = 'siswa'; w.OB.mode = 'list'; w.OB.d = null; w.OB.view = null; w.OB.q = ''; }
    oblDrafPulih();
  }
  return oblLayarAsal.apply(this, a);
};
['input', 'change', 'click'].forEach((ev) => document.addEventListener(ev, () => {
  clearTimeout(oblTunda); oblTunda = window.setTimeout(oblDrafSimpan, 350);
}, true));
window.addEventListener('pagehide', oblDrafSimpan);
document.addEventListener('visibilitychange', () => { if (document.hidden) oblDrafSimpan(); });

/* Rekap per kelas: modulnya (js/observasi-rekap.js) baru diunduh saat tombol ditekan. */
document.addEventListener('click', (ev) => {
  const w = window as any;
  if (!(ev.target as Element).closest('[data-act="obr-buka"]') || !w.can('observasi')) return;
  w.muatMalas('js/observasi-rekap.js').then(() => { w.OB.mode = 'rekap'; w.render(); window.scrollTo(0, 0); }, (x: Error) => w.toast(x.message));
});
