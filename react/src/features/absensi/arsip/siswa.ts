/* eslint-disable @typescript-eslint/no-explicit-any -- global aplikasi lama (JavaScript) dan dokumen mentah belum bertipe */
// Halaman Absensi siswa (pintasan Beranda): barcode dan kehadiran mingguan, dimuat saat diketuk agar hemat.
import { akhir, senin, wadah, ymd, type D } from './dasar';

// Global aplikasi lama (JavaScript); bentuknya milik inti aplikasi.
declare const Cloud: any, S: any, AKSX: any, PklInti: any, render: any, ldCall: any, actRole: any, pkFotoSrc: any, abTglIndo: any;
declare let viewKatalog: any, pkList: any;

const NAMA: D = { H: 'Hadir', S: 'Sakit', I: 'Izin', A: 'Alpa' };
let A: { m: string; d: D[] | null; pesan: string; u: string } = { m: '', d: null, pesan: '', u: '' };

function kartu(): string {
  if (A.u !== S.user.id) A = { m: '', d: null, pesan: '', u: S.user.id };
  if (!A.m) A.m = senin(ymd(new Date()));
  let hasil: D | null = null;
  if (A.d) {
    const inti = typeof PklInti !== 'undefined' ? PklInti.selfieSiswa : null;
    const L: D[] = inti ? inti.rekap(A.d, pkList('absenkelas'), S.user.id, A.m, akhir(A.m)) : A.d;
    hasil = {
      jumlah: Object.keys(NAMA).map(k => `${NAMA[k]} ${L.filter(x => x.status === k).length}`),
      baris: L.map(x => ({
        judul: `${abTglIndo(x.tanggal)} · ${NAMA[x.status] || x.status}`, ket: `${x.mapel} · ${x.guru}`,
        foto: x.mapel === 'Absen selfie' && inti ? inti.fotoMini(pkList('absenkelas').filter((c: D) => c.sid === S.user.id && c.tanggal === x.tanggal), pkFotoSrc) : '',
      })),
    };
  }
  return wadah('ar-saya', 'absenSaya', { minggu: A.m, sampai: akhir(A.m), pesan: A.pesan, hasil, online: !!Cloud.on });
}

export function pasangSiswa(): void {
  if (typeof viewKatalog === 'function') {
    const view = viewKatalog;
    viewKatalog = function (this: unknown, ...a: unknown[]) {
      return S.tab === 'absensi' && S.user && actRole() === 'siswa' ? kartu() : view.apply(this, a);
    };
  }
  document.addEventListener('change', e => {
    const t = e.target as HTMLInputElement | null;
    if (t?.dataset?.ars && t.value) { A.m = senin(t.value); A.d = null; A.pesan = ''; render(); }
  });
  document.addEventListener('click', e => {
    if (!(e.target as HTMLElement | null)?.closest?.('[data-arslihat]')) return;
    const m = A.m, u = A.u, masih = () => A.m === m && A.u === u;
    A.d = null; A.pesan = 'Memuat…'; render();
    ldCall({ action: 'absen-saya', minggu: m }).then((r: D) => {
      if (masih()) { A.d = r.sesi; A.pesan = ''; render(); if (typeof AKSX !== 'undefined') AKSX.muat(true).then(() => render()); }
    }).catch((x: Error) => { if (masih()) { A.pesan = 'Gagal memuat: ' + x.message; render(); } });
  });
}
