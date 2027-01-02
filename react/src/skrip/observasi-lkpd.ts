/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars -- skrip klasik: dipanggil js/observasi-v2.js */
// Lembar observasi LKPD mengikuti susunan Observasi UKK kelas XII: A Persiapan, B Proses kerja,
// C K3 dan lingkungan, D Hasil dan waktu; skala 1-4, nilai akhir = jumlah nilai aspek / N.
// Isinya disusun dari LKPD. Salinan lembar disimpan bersama nilai, sehingga LKPD yang diubah tidak menggeser nilai lama.

function oblPendek(s: unknown, n: number): string {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trim() + '…' : t;
}
function oblLangkah(m: any): any[] { return (m.steps || []).filter((x: any) => oblPendek(x && x[0], 140) !== ''); }
function oblSusun(m: any): any {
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
