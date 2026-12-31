// Tahap D: tindakan tombol dan isian menu Absensi. js/absensi.js hanya memasang pendengar dan mengisi konteks.
import { belumDiisi, geser } from './layar';

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Konteks = D; // AB (keadaan) dan fungsi penghubung; lihat abKonteks() di js/absensi.js

const lembarBaru = (k: Konteks, sid: string, rb: string, ex: D = {}) => { k.AB.sheet = { sid, rb, tgl: k.AB.tgl, j: k.AB.j, ...ex }; k.render(); };

async function massal(k: Konteks, st: 'H' | 'A') {
  const { rb, tgl, j } = k.AB;
  const nama = st === 'H' ? 'Hadir' : 'Alpa';
  const kos = belumDiisi<{ id: string }>(k.siswa(rb), k.baris(rb, tgl, j), (id) => j === 'h' && k.tanda(id, tgl));
  if (!kos.length) return k.toast('Semua siswa sudah punya status');
  if (!(await k.konfirmasi(`Tandai ${kos.length} siswa yang belum punya status sebagai ${nama}?`, { ok: 'Tandai ' + nama }))) return;
  kos.forEach((u) => k.set(rb, tgl, j, u.id, st, { m: 'm' }));
  k.render(); k.toast(`${kos.length} siswa ditandai ${nama}`);
}

export async function klik(a: string, v: string, k: Konteks): Promise<unknown> {
  const AB = k.AB;
  if (a === 'abme') { k.tutupLaci(); return k.kartu(k.saya()); }
  if (a === 'abkartu') { const u = k.user(v); if (u) k.kartu(u); return; }
  switch (a) {
    case 'abjenis': AB.j = v; AB.f = 'all'; return k.render();
    case 'abulang': return k.render();
    case 'absegar': k.muatSelfie(true); k.toast('Memuat absen selfie…'); return k.render();
    case 'abf': AB.f = AB.f === v && v !== 'all' ? 'all' : v; return k.render();
    case 'abhari': AB.tgl = geser(AB.tgl, +v || 0); AB.f = 'all'; return k.render();
    case 'abhadir': return massal(k, 'H');
    case 'abalpa': return massal(k, 'A');
    case 'abrj': AB.rk.j = v; return k.render();
    case 'abrekap': AB.tab = 'rekap'; k.ingat('rekap'); k.render(); return k.keAtas();
    case 'abback': AB.tab = 'sesi'; k.ingat('sesi'); return k.render();
    case 'abscan': return k.kamera();
    case 'abxls': return k.xls();
    case 'ablogx': AB.log = []; return k.render();
    case 'abst': {
      const [sid = '', st = ''] = v.split('|');
      const cur = k.baris(AB.rb, AB.tgl, AB.j)[sid];
      if (cur && cur.oleh && cur.s === st) return k.toast(`Diisi oleh ${cur.oleh}. Pilih status lain untuk mengoreksi.`);
      k.set(AB.rb, AB.tgl, AB.j, sid, cur && cur.s === st ? null : st, { m: 'm' });
      return k.render();
    }
    case 'abkode': if (k.user(v)) lembarBaru(k, v, AB.rb); return;
    case 'abakun': { const u = k.user(v); if (u) { k.init(); lembarBaru(k, v, k.rombelSiswa(u), { via: 'akun' }); } return; }
    case 'absx': case 'absx2': AB.sheet = null; return k.render();
    case 'absp': if (AB.sheet) { AB.sheet.pilih = AB.sheet.pilih === v ? null : v; k.render(); } return;
    case 'abkosong': {
      const s = AB.sheet;
      if (!s) return;
      k.set(s.rb, s.tgl, s.j, s.sid, null); AB.sheet = null; k.render(); return k.toast('Status dihapus');
    }
    case 'absimpan': {
      const s = AB.sheet;
      if (!s) return;
      const lama = k.baris(s.rb, s.tgl, s.j)[s.sid];
      const st = s.pilih !== undefined ? s.pilih : lama ? lama.s : null;
      const c = s.cat !== undefined ? s.cat : (lama && lama.c) || '';
      if (!st) return k.toast('Pilih status dulu');
      if (k.set(s.rb, s.tgl, s.j, s.sid, st, { m: (lama && lama.m) || 'm', c })) { AB.sheet = null; k.render(); k.toast('Keterangan tersimpan'); }
      return;
    }
    case 'abhapus': {
      const A = k.semua?.();
      if (A) {
        const P = A.pangkas || [], n = A.sesi.length + P.length, f = A.selfie.length;
        if (!n && !f) return;
        if (k.cloud() && !k.online()) return k.toast('Hapus hanya bisa saat online');
        const tanya = `Hapus absensi ${k.namaJenis(AB.j)} ${k.namaRombel(AB.rb)} tanggal ${k.tgl(AB.tgl)}?\n${n} isian sesi dan ${f} catatan selfie akan dihapus.${P.length ? '\nPada isian rombel lain, hanya siswa rombel ini yang dihapus.' : ''}\nTindakan ini tidak dapat dibatalkan. Foto selfie di Drive ikut dihapus.`;
        if (!(await k.konfirmasi(tanya, { ok: 'Hapus', danger: true }))) return;
        for (const s of A.sesi) {
          if (k.cloud() && s.r && !(await k.hapusServer(s.id))) return k.toast('Belum semua terhapus. Coba lagi.');
          k.buang(s.id);
        }
        for (const s of P) k.pangkas?.(s.id);
        if (f && !(await k.hapusSelfie(A.selfie))) return k.toast('Sebagian selfie belum terhapus. Coba lagi.');
        return k.toast('Absensi dihapus');
      }
      const r = k.sesi(AB.rb, AB.tgl, AB.j);
      if (!r) return;
      const tanya = `Hapus seluruh sesi ${k.namaJenis(AB.j)} ${k.namaRombel(AB.rb)} tanggal ${k.tgl(AB.tgl)}?\nTindakan ini tidak dapat dibatalkan.`;
      if (!(await k.konfirmasi(tanya, { ok: 'Hapus', danger: true }))) return;
      if (k.cloud() && r.r) {
        if (!k.online()) return k.toast('Hapus hanya bisa saat online');
        if (!(await k.hapusServer(r.id))) return;
      }
      k.buang(r.id); return k.toast('Sesi dihapus');
    }
  }
}

export function ubah(kunci: string, nilai: string, k: Konteks): void {
  const AB = k.AB, s = AB.sheet;
  if (kunci === 'rombel') { AB.rb = nilai; AB.f = 'all'; k.render(); }
  else if (kunci === 'tgl') { if (nilai) { AB.tgl = nilai; AB.f = 'all'; k.render(); } }
  else if (kunci === 'ket') { AB.ket = nilai.trim(); k.simpanKet(AB.ket); }
  else if (kunci === 'rrombel') { AB.rk.rb = nilai; k.render(); }
  else if (kunci === 'rbulan') { if (nilai) { AB.rk.bulan = nilai; k.render(); } }
  else if ((kunci === 'stgl' && s && nilai) || (kunci === 'sj' && s)) {
    s[kunci === 'stgl' ? 'tgl' : 'j'] = nilai; s.pilih = undefined; s.cat = undefined; k.render();
  }
}
