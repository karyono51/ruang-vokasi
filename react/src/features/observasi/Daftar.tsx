import { useLayoutEffect } from 'react';
import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';
import { angka, kelasKategori, modelDaftar, tanggalPanjang, type OpsiDaftar, type Rekaman } from './inti';

// Daftar Observasi guru dan LKPD Praktik, menggantikan isi `.stats` dan `.jobs` dari obsListView (js/observasi.js).
// Markup dan atribut data-act/data-v sama, jadi penangan klik dokumen lama tetap bekerja.

export type DataDaftarObservasi = OpsiDaftar & {
  daftar: readonly Rekaman[];
  /** Melihat semua observasi: kartu menampilkan nama pengamat. */
  semua: boolean;
  labelPengamat: string;
  labelUnit: string;
  /** Peran boleh membuat observasi: teks kosong mengajak membuat baru. */
  ajakBaru: boolean;
};
type Sesudah = { sesudah?: () => void };

export function StatistikObservasi({ daftar, labelUnit, ...o }: DataDaftarObservasi) {
  const m = modelDaftar(daftar, o);
  return (
    <>
      {([['Observasi', m.jumlah], ['Rata-rata', m.rata], [labelUnit, m.orang]] as const).map(([l, v]) => (
        <div className="card" key={l}><span className="label">{l}</span><b className="mono">{v}</b></div>
      ))}
    </>
  );
}

export function KartuObservasi({ daftar, labelPengamat, ajakBaru, sesudah, ...o }: DataDaftarObservasi & Sesudah) {
  const m = modelDaftar(daftar, o);
  // Penanda hanya-lihat (js/kepsek.js) harus dipasang ulang sesudah tombol digambar.
  useLayoutEffect(() => { sesudah?.(); });
  if (!m.kartu.length) return (
    <div className="card">
      <p className="muted">
        {m.jumlah ? 'Tidak ada observasi yang cocok.' : ajakBaru ? <>Belum ada observasi. Ketuk <b>+ Observasi baru</b> untuk mulai.</> : 'Belum ada observasi.'}
      </p>
    </div>
  );
  return (
    <>
      {m.kartu.map(({ r, boleh }) => (
        <article className="card job" key={r.id}>
          <div className="row sb"><h3 className="grow">{String(r.guru ?? '')}</h3><Pill nada={kelasKategori(r.kategori)}>{String(r.kategori ?? '')}</Pill></div>
          <div className="meta"><span>{String(r.mapel ?? '')}</span><span>{'Kelas ' + String(r.kelas ?? '')}</span><span>{tanggalPanjang(r.tanggal)}</span></div>
          <div className="row sb">
            <span className="note">{o.semua ? labelPengamat + ': ' + String(r.pengamat || '-') : 'Observasi saya'}</span>
            <span className="mono" style={{ fontWeight: 600 }}>{'Nilai ' + angka(r.skor)}</span>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: '6px' }}>
            <TombolAksi kecil nada="utama" data-act="ob-view" data-v={r.id}>Lihat</TombolAksi>
            <TombolAksi kecil data-act="ob-pdf" data-v={r.id}>PDF</TombolAksi>
            {boleh && <TombolAksi kecil data-act="ob-edit" data-v={r.id}>Ubah</TombolAksi>}
            {boleh && <TombolAksi kecil nada="bahaya" data-act="ob-del" data-v={r.id}>Hapus</TombolAksi>}
          </div>
        </article>
      ))}
    </>
  );
}
