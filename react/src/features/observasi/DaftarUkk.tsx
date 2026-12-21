import { useLayoutEffect } from 'react';
import TombolAksi from '../../components/ui/TombolAksi';
import { angka, modelDaftarUkk, tanggalPanjang, type OpsiDaftarUkk, type Rekaman } from './inti';

// Daftar Observasi UKK, menggantikan isi `.stats` (#obu-statistik) dan `.jobs` (#obu-daftar) dari obuListView (js/observasi-ukk.js).
// Markup dan atribut data-act/data-v sama, jadi penangan klik dokumen lama tetap bekerja. Filter rombel dan aturan peran dihitung di JS.

export type DataDaftarUkk = OpsiDaftarUkk & {
  daftar: readonly Rekaman[];
  /** Melihat semua observasi: kartu menampilkan nama penguji. */
  semua: boolean;
  /** Peran boleh membuat observasi: teks kosong mengajak membuat baru. */
  ajakBaru: boolean;
};
type Sesudah = { sesudah?: () => void };

export function StatistikUkk({ daftar, ...o }: DataDaftarUkk) {
  const m = modelDaftarUkk(daftar, o);
  return (
    <>
      {([['Observasi', m.jumlah], ['Kompeten ke atas', m.kompeten], ['Rata-rata', m.rata]] as const).map(([l, v]) => (
        <div className="card" key={l}><span className="label">{l}</span><b className="mono">{v}</b></div>
      ))}
    </>
  );
}

export function KartuUkk({ daftar, ajakBaru, sesudah, ...o }: DataDaftarUkk & Sesudah) {
  const m = modelDaftarUkk(daftar, o);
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
      {m.kartu.map(({ r, kat, kelasPill, lembar, boleh }) => (
        <article className="card job" key={r.id}>
          <div className="row sb"><h3 className="grow">{String(r.guru ?? '')}</h3><span className={'pill ' + kelasPill}>{kat}</span></div>
          <div className="meta"><span>{'Kelas ' + String(r.kelas ?? '')}</span><span>{tanggalPanjang(r.tanggal)}</span></div>
          <div className="note">{lembar}</div>
          <div className="row sb">
            <span className="note">{o.semua ? 'Penguji: ' + String(r.pengamat || '-') : 'Observasi saya'}</span>
            <span className="mono" style={{ fontWeight: 600 }}>{'Nilai ' + angka(r.skor)}</span>
          </div>
          <div className="row obu-act" style={{ flexWrap: 'wrap', gap: '6px' }}>
            <TombolAksi kecil nada="utama" data-act="obu-view" data-v={r.id}>Lihat</TombolAksi>
            <TombolAksi kecil data-act="obu-pdf" data-v={r.id}>PDF</TombolAksi>
            {boleh && <TombolAksi kecil data-act="obu-edit" data-v={r.id}>Ubah</TombolAksi>}
            {boleh && <TombolAksi kecil nada="bahaya" data-act="obu-del" data-v={r.id}>Hapus</TombolAksi>}
          </div>
        </article>
      ))}
    </>
  );
}
