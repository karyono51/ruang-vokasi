import { Geser, Pilih } from './Saringan';
export type Aksi = { klik: (a: string, v: string) => void; ubah: (k: string, v: string) => void };

export type DataAtas = {
  aksi: Aksi;
  rombel: { k: string; nama: string }[];
  rb: string;
  jenis: 'h' | 'p';
  praktik: boolean;
  tgl: string;
  hari: string;
  ket: string;
  scan: boolean;
  ikon: string;
};

// Isian tidak dikendalikan React (defaultValue): perubahan dibaca pendengar pusat di js/absensi.js lewat data-ab.
export default function Atas({ rombel, rb, jenis, praktik, tgl, hari, ket, scan, ikon, aksi }: DataAtas) {
  return <>
    <Pilih rombel={rombel} rb={rb} onRombel={v => aksi.ubah('rombel', v)} jenis={jenis} praktik={praktik} onJenis={v => aksi.klik('abjenis', v)} />
    <Geser tipe="date" nilai={tgl} teks={hari} onGeser={n => aksi.klik('abhari', String(n))} onPilih={v => aksi.ubah('tgl', v)} />
    {jenis === 'p' && (
      <label className="f">Kegiatan praktik<input data-ab="ket" maxLength={100} key={ket} defaultValue={ket} placeholder="Contoh: Praktik mikrometer" /></label>
    )}
    {scan && (
      <button type="button" className="btn primary" data-act="abscan"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', minHeight: 48 }}>
        <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: ikon }} />Scan barcode siswa
      </button>
    )}
  </>;
}
