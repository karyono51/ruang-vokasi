export type DataAtas = {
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
export default function Atas({ rombel, rb, jenis, praktik, tgl, hari, ket, scan, ikon }: DataAtas) {
  return <>
    <div className="abs-r1">
      <select data-ab="rombel" aria-label="Rombel" key={rb} defaultValue={rb}>
        {rombel.map(o => <option value={o.k} key={o.k}>{o.nama}</option>)}
      </select>
      <div className="chips" role="group" aria-label="Jenis absensi">
        <button type="button" data-act="abjenis" data-v="h" aria-pressed={jenis === 'h'}>Kehadiran</button>
        {praktik && <button type="button" data-act="abjenis" data-v="p" aria-pressed={jenis === 'p'}>Praktik</button>}
      </div>
    </div>
    <div className="abs-day">
      <button type="button" className="btn small abdn" data-act="abhari" data-v="-1" aria-label="Hari sebelumnya">‹</button>
      <label className="abs-dl"><b>{hari}</b><input type="date" data-ab="tgl" aria-label="Pilih tanggal" key={tgl} defaultValue={tgl} /></label>
      <button type="button" className="btn small abdn" data-act="abhari" data-v="1" aria-label="Hari berikutnya">›</button>
    </div>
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
