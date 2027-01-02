/* eslint-disable @typescript-eslint/no-explicit-any, prefer-rest-params -- skrip klasik: berbagi nama global dengan js/ lama */
// Sinkron E-LKPD Mandiri: Kode LKPD (Daftar LKPD berkode pada Peta LKPD) dan Modul ajar mengisi editor LKPD.
// ID LKPD tetap dibuat otomatis dan tidak ditampilkan (jawaban dan nilai siswa terikat ke ID itu).
// Kode hanya acuan, sehingga beberapa guru boleh membuat LKPD berkode sama.
// Sebuah isian hanya diganti bila masih kosong atau masih sama dengan hasil isi otomatis sebelumnya.
declare const AKD_LKPD_MATRIKS: any[];

const LKSN_NAMA: Record<string, string> = { title: 'Judul', duration: 'Alokasi waktu', skkni: 'Kode standar kompetensi', unit: 'Unit/objek praktik', objectives: 'Tujuan', theory: 'Teori', tools: 'Alat dan bahan', safety: 'K3', steps: 'Langkah', checks: 'Tabel pemeriksaan', quiz: 'Soal' };
const LKSN_KOSONG: Record<string, any> = { title: '', duration: 45, skkni: '', unit: '', objectives: [''], theory: [['', '']], tools: [''], safety: [''], steps: [{ t: '', m: '', i: '' }], checks: [['', '']], quiz: [{ q: '', o: ['', '', ''], a: -1, e: '' }] };

function lksnPeta(): any[] { return typeof AKD_LKPD_MATRIKS !== 'undefined' ? AKD_LKPD_MATRIKS : []; }
function lksnCari(k: string): any { return lksnPeta().filter((x) => x.k === k || x.ka === k)[0] || null; }
function lksnContoh(k: string): any { return ((window as any).LKPD_DEFAULT_MODULES || []).filter((m: any) => m.id === k)[0] || null; }
function lksnModul(k: string): any {
  const MA = (window as any).MA, x = MA && MA.cari(k);
  if (!x) return null;
  const sv = MA.baca()[x.k];
  return sv && sv.e ? MA.bangun(x, sv).e : null;
}
function lksnBaris(s: unknown): string[] { return String(s || '').split('\n').map((x) => x.trim()).filter(Boolean); }
function lksnTerisi(v: any): boolean {
  if (Array.isArray(v)) return v.some(lksnTerisi);
  if (v && typeof v === 'object') return Object.keys(v).some((k) => lksnTerisi(v[k]));
  return typeof v !== 'boolean' && String(v == null ? '' : v).trim() !== '';
}
/* Struktur v2 (rencana pertemuan) mengunci jumlah langkah, butir K3, dan waktunya. */
function lksnTerkunci(d: any): boolean { return !!((d.src && d.src.v2) || d.S.v2baru); }
/* Nomor elemen di Administrasi Akademik per singkatan CP (nama di Peta LKPD dan di daftar elemen tidak selalu sama). */
const LKSN_ELEMEN: Record<string, Record<string, number>> = {
  DDO: { BIS: 1, K3: 2, GBR: 4, ALT: 5, KOM: 6, ELK: 7, HID: 8 },
  TSM: { ENG: 1, SAS: 2, PMT: 3, KEL: 4, LST: 5, EMS: 6, BKL: 7 },
  PKL: { SFT: 1, HSP: 2, HSG: 3, WIR: 4 }
};
function lksnElemen(x: any): string {
  const f = (window as any).lkElForKelas, no = (LKSN_ELEMEN[x.pr] || {})[x.cp];
  if (typeof f !== 'function' || !no) return '';
  const id = 'm_' + String(x.pr).toLowerCase() + '_' + no;
  return f(x.kl).some((y: any) => y.id === id) ? id : '';
}
/* Soal otomatis: dipilih dari Bank Soal menurut kata kunci judul kode. Topik dan mapel bernilai 3, isi soal 1. */
const LKSN_UMUM = ' dan pada serta yang di ke dari untuk atau dengan perawatan perbaikan pemeriksaan sistem sepeda motor dasar komponen lkpd ';
const LKSN_KOMPOSISI: Record<string, number> = { pg: 6, kompleks: 2, kategori: 2 };
function lksnKata(s: unknown): string[] { return String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter((k) => k.length > 2 && LKSN_UMUM.indexOf(' ' + k + ' ') < 0); }
function lksnSoal(x: any): any[] {
  const w = window as any, kunci = lksnKata(x.j).filter((k, i, a) => a.indexOf(k) === i);
  let bank: any[] = [];
  try { bank = typeof w.bsSoalAll === 'function' ? w.bsSoalAll() : w.SOAL_TKA || []; } catch { /* Bank Soal belum siap */ }
  const nilai = (b: any) => {
    const t = lksnKata(b.topik + ' ' + b.mapel), q = lksnKata(b.q);
    return kunci.reduce((n, k) => n + (t.indexOf(k) > -1 ? 3 : q.indexOf(k) > -1 ? 1 : 0), 0);
  };
  const cocok = bank.filter((b) => b && b.aktif !== false && (!b.kelas || b.kelas === x.kl))
    .map((b) => ({ b, n: nilai(b) })).filter((y) => y.n >= Math.min(2, kunci.length || 2))
    .sort((a, c) => c.n - a.n || String(a.b.id).localeCompare(String(c.b.id)));
  const sisa: Record<string, number> = Object.assign({}, LKSN_KOMPOSISI), hasil: any[] = [];
  cocok.forEach((y) => {
    const b = y.b, tipe = b.tipe || 'pg';
    if (!sisa[tipe]) return;
    let q: any = null;
    if (tipe !== 'kategori') q = w.lkeDariBank(b);
    else if (b.q && b.rows && b.rows.length >= 2 && b.rows.every((r: any) => r[0] && typeof r[1] === 'boolean')) q = w.lkqConv(b);
    if (!q) return;
    delete q.src; sisa[tipe]--; hasil.push(q);
  });
  return hasil;
}
function lksnAdaSoal(q: any[]): boolean { return (q || []).some((y) => String(y.q || '').trim() !== ''); }
/* Tombol di tab Soal: mengganti soal kosong atau soal otomatis, selain itu hanya menambah soal yang belum ada. */
function lksnTambahSoal(d: any): number {
  const s = d.S, x = lksnCari(s.kode), auto: Record<string, string> = s.auto || {};
  if (!x) return 0;
  const baru = lksnSoal(x);
  if (!baru.length) return 0;
  if (!lksnAdaSoal(s.quiz) || auto.quiz === JSON.stringify(s.quiz)) {
    s.quiz = baru; auto.quiz = JSON.stringify(baru); s.auto = auto;
    return baru.length;
  }
  const tambah = baru.filter((q) => !s.quiz.some((y: any) => y.q === q.q));
  s.quiz = s.quiz.concat(tambah); delete auto.quiz; s.auto = auto;
  return tambah.length;
}
/* Isi yang ditawarkan Peta LKPD, lalu LKPD contoh berkode sama, lalu Modul ajar (bila dilampirkan). */
function lksnSumber(x: any, pakaiModul: boolean): Record<string, any> {
  const c = lksnContoh(x.k), m = pakaiModul ? lksnModul(x.k) : null, MA = (window as any).MA;
  const dasar = MA ? MA.defEdit(x) : null;
  const salin = (v: any) => (v == null ? v : JSON.parse(JSON.stringify(v)));
  const isi: Record<string, any> = {
    title: x.j,
    duration: x.jp * 45,
    skkni: (c && c.skkni) || (x.sk && x.sk.length ? 'unit ' + x.sk.join(', ') : ''),
    unit: (c && c.unit) || '',
    objectives: salin((c && c.objectives) || (dasar && dasar.tujuan) || []),
    theory: salin((c && c.theory) || []),
    tools: salin((c && c.tools) || []),
    safety: salin((c && c.safety) || []),
    steps: [],
    checks: ((c && c.checks) || []).map((r: any) => [r[0], r[1]]),
    quiz: lksnSoal(x)
  };
  if (m) {
    const tj = m.tujuan.filter((t: string) => String(t).trim());
    if (tj.length) isi.objectives = tj;
    const teori = lksnBaris(m.teori).map((l) => { const a = l.split('|'); return a.length > 1 ? [a[0].trim(), a.slice(1).join('|').trim()] : ['Teori', l]; });
    if (teori.length) isi.theory = teori;
    if (lksnBaris(m.alat).length) isi.tools = lksnBaris(m.alat);
    if (lksnBaris(m.k3).length) isi.safety = lksnBaris(m.k3);
    const periksa = lksnBaris(m.periksa).map((l) => { const a = l.split('|'); return [a[0].trim(), a.slice(1).join('|').trim()]; });
    if (periksa.length) isi.checks = periksa;
    isi.steps = m.per.map((p: any, i: number) => ({ t: 'Pertemuan ' + (i + 1), m: p.jp * 45, i: p.aplikasi }));
  }
  return isi;
}
/* paksa: ganti juga isian guru dengan isi sumber (tombol "Ganti dengan isi sumber"). */
function lksnIsi(d: any, paksa?: boolean): void {
  const s = d.S, x = lksnCari(s.kode), auto: Record<string, string> = s.auto || {};
  const isi = x ? lksnSumber(x, !!s.modul) : {} as Record<string, any>;
  const kunci = lksnTerkunci(d), diisi: string[] = [], tetap: string[] = [];
  if (x) {
    s.prodi = x.pr || ''; s.cp = x.cp || '';
    const el = lksnElemen(x);
    if (d.isNew) { s.kelas = x.kl; s.fase = x.kl === 'X' ? 'E' : 'F'; s.elemen = el; }
    else if (!s.elemen) s.elemen = el;
  }
  Object.keys(LKSN_KOSONG).forEach((f) => {
    if (kunci && (f === 'safety' || f === 'steps' || f === 'duration' || f === 'checks')) return;
    const kini = JSON.stringify(s[f]), baru = isi[f];
    const otomatis = auto[f] === kini;
    const kosong = (f === 'quiz' ? !lksnAdaSoal(s[f]) : !lksnTerisi(s[f])) || (f === 'duration' && d.isNew && +s[f] === 45);
    if (baru !== undefined && (f === 'quiz' ? lksnAdaSoal(baru) : lksnTerisi(baru))) {
      if (JSON.stringify(baru) === kini) { auto[f] = kini; return; }
      if (kosong || otomatis || paksa) { s[f] = baru; auto[f] = JSON.stringify(baru); diisi.push(LKSN_NAMA[f]); }
      else tetap.push(LKSN_NAMA[f]);
    } else if (otomatis) { s[f] = JSON.parse(JSON.stringify(LKSN_KOSONG[f])); delete auto[f]; }
  });
  s.auto = auto;
  d.qi = -1;
  d.lksn = { diisi, tetap };
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- dipanggil js/lkpd-editor.js
function lksnData(d: any) {
  const s = d.S, x = lksnCari(s.kode || ''), grup: [string, [string, string][]][] = [];
  /* Kelas saringan utama; kode yang sudah dipakai tetap ada walau LKPD dipindah tingkat. */
  lksnPeta().filter((p) => p.kl === s.kelas || p.k === s.kode).forEach((p) => {
    const label = 'Kelas ' + p.kl;
    let g = grup.filter((y) => y[0] === label)[0];
    if (!g) { g = [label, []]; grup.push(g); }
    g[1].push([p.k, p.k + ' · ' + p.j]);
  });
  const c = d.lksn || { diisi: [], tetap: [] };
  let pesan = '';
  if (c.diisi.length) pesan += 'Terisi otomatis: ' + c.diisi.join(', ') + '. ';
  if (c.tetap.length) pesan += 'Tetap memakai isian Anda: ' + c.tetap.join(', ') + '.';
  const MA = (window as any).MA;
  const jps: number[] = x && MA ? MA.pertemuan(x) : [];
  return {
    kode: x ? x.k : '',
    grup,
    ringkas: x ? x.jp + ' JP (' + x.jp * 45 + ' menit)' + (jps.length ? ', ' + jps.length + ' pertemuan' : '') + ', semester ' + x.sm + ', TP ' + x.tp + ', ' + x.jn : '',
    adaModul: !!(x && lksnModul(x.k)),
    modul: !!s.modul,
    cek: !!d.lksnCek,
    pesan: pesan.trim(),
    bisaGanti: c.tetap.length > 0
  };
}
function lksnIdBaru(): string { return 'LKPD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(); }

(function () {
  const w = window as any;
  if (typeof w.lkeInit !== 'function') return;
  const init0 = w.lkeInit;
  w.lkeInit = function (d: any) {
    const had = !!d.S, s = init0.apply(this, arguments);
    if (!had) {
      const src = d.src || {}, x = lksnCari(src.kode || d.id || src.id || '');
      s.kode = src.kode || (x ? x.k : '');
      s.modul = !!src.modulAjar;
      s.auto = {};
      d.snap = JSON.stringify(s);
      try {
        const raw = JSON.parse(localStorage.getItem(w.LKE.DKEY) || 'null'), k = d.id || '(baru)';
        d.rec = raw && raw.k === k && raw.S && JSON.stringify(raw.S) !== d.snap && Date.now() - raw.ts < 14 * 864e5 ? raw : null;
      } catch { /* tanpa penyimpanan lokal */ }
    }
    return s;
  };
  const build0 = w.lkeBuild;
  w.lkeBuild = function (d: any) {
    const m = build0.apply(this, arguments);
    delete m.kode; delete m.modulAjar;
    if (d.S.kode) { m.kode = d.S.kode; if (d.S.modul) m.modulAjar = d.S.kode; }
    return m;
  };
  const isu0 = w.lkeIssues;
  w.lkeIssues = function (d: any) {
    if (d.isNew && (w.LKPD_MODULES || []).some((m: any) => m.id === d.S.id)) d.S.id = lksnIdBaru();
    const x = lksnCari(d.S.kode || ''), du = Number(d.S.duration);
    const I = isu0.apply(this, arguments);
    /* LKPD berkode boleh berdurasi sampai JP Peta LKPD x 45 menit. */
    return x && du > 0 && du <= x.jp * 45 ? I.filter((i: any) => !/^Alokasi waktu harus/.test(i.msg)) : I;
  };
  const valid0 = w.lkValidateModule;
  w.lkValidateModule = function (m: any) {
    const x = m && m.kode ? lksnCari(m.kode) : null;
    if (!x || (m.v2 && m.v2.ver === 2) || !(m.duration > 600 && m.duration <= x.jp * 45)) return valid0.apply(this, arguments);
    if ((m.steps || []).reduce((t: number, y: any) => t + (Number(y[1]) || 0), 0) !== m.duration) return 'Jumlah menit seluruh langkah harus sama dengan alokasi waktu modul.';
    /* Bagian lain diperiksa dengan waktu pengganti yang berada dalam batas lama. */
    return valid0.call(this, Object.assign({}, m, { steps: m.steps.map((y: any) => [y[0], 1, y[2]]), duration: m.steps.length }));
  };
  if (typeof w.akLkpdPadan === 'function') {
    const padan0 = w.akLkpdPadan;
    w.akLkpdPadan = function (k: string) {
      const L = padan0.apply(this, arguments).slice();
      (w.LKPD_MODULES || []).forEach((m: any) => { if (m.kode === k && (typeof w.lkBolehLihat !== 'function' || w.lkBolehLihat(m)) && !L.some((p: any) => p[0] === m.id)) L.push([m.id, 'berkode']); });
      return L;
    };
  }
  function gambarUlang(): void { w.lkeRe(); w.lkeDraftSoon(); }
  function editor(): any { const L = w.LK; return L && L.editor && L.editor.S && w.isStaff() ? L.editor : null; }
  /* Modul ajar bisa tersimpan di server dari perangkat lain: ambil dulu, lalu gambar ulang. */
  function ambilModul(d: any, kode: string): void {
    const MA = w.MA;
    if (!MA || !MA.tarik || lksnModul(kode)) return;
    d.lksnCek = true;
    const selesai = () => { d.lksnCek = false; if (editor() === d && d.S.kode === kode && d.tab === 'info') w.lkeRe(); };
    Promise.resolve(MA.tarik(kode)).then(selesai, selesai);
  }
  if (typeof w.lkeTabSoal === 'function') {
    const soal0 = w.lkeTabSoal;
    w.lkeTabSoal = function (d: any) {
      const h = soal0.apply(this, arguments);
      if (d.json || !lksnCari(d.S.kode || '')) return h;
      return '<section class="card"><button type="button" class="btn" data-sin-soal="1">Isi otomatis dari Bank Soal</button>' +
        '<p class="note">Dipilih menurut judul kode ' + w.esc(d.S.kode) + ', paling banyak 6 PG, 2 PG kompleks, dan 2 PG kategori. Periksa soal dan kuncinya sebelum diterbitkan.</p></section>' + h;
    };
  }
  document.addEventListener('change', (e) => {
    const el = e.target as HTMLSelectElement, d = editor();
    if (!d || !el || !el.dataset) return;
    if (el.dataset.lke === 'kelas') {
      /* LKPD baru: kode dari kelas lain dilepas beserta isian otomatisnya. */
      const x = lksnCari(d.S.kode || '');
      if (!d.isNew || !x || x.kl === d.S.kelas) return;
      d.S.kode = ''; d.S.modul = false;
      lksnIsi(d);
      gambarUlang();
    } else if (el.dataset.sin === 'kode') {
      d.S.kode = el.value; d.S.modul = false;
      lksnIsi(d);
      if (el.value) ambilModul(d, el.value);
      gambarUlang();
    } else if (el.dataset.sin === 'modul') {
      d.S.modul = el.value === '1';
      lksnIsi(d);
      gambarUlang();
    } else if (el.dataset.lkeX === 'salin' && el.value && d.S.salinDari === el.value) {
      const m = (w.LKPD_MODULES || []).filter((y: any) => y.id === el.value)[0], x = m && lksnCari(m.kode || m.id);
      d.S.kode = x ? x.k : ''; d.S.modul = false; d.S.auto = {}; d.lksn = null;
      if (x) { d.S.prodi = x.pr || ''; d.S.cp = x.cp || ''; }
      gambarUlang();
    }
  });
  document.addEventListener('click', (e) => {
    const t = e.target as Element, d = editor();
    if (!d || !t.closest) return;
    if (t.closest('[data-sin-soal]')) {
      const n = lksnTambahSoal(d);
      d.qi = -1;
      w.toast(n ? n + ' soal dimasukkan dari Bank Soal' : 'Tidak ada soal baru yang cocok. Buka Bank Soal, lalu isi Topik sesuai judul kode.');
      if (n) gambarUlang();
      return;
    }
    if (!t.closest('[data-sin-ganti]')) return;
    lksnIsi(d, true);
    gambarUlang();
  });
})();
