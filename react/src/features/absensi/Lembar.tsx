export type DataLembar = {
  id: string;
  nama: string;
  rombel: string;
  username: string;
  qr: string;
  tgl: string;
  jenis: 'h' | 'p';
  status: { k: string; label: string; nada: string; aktif: boolean }[];
  catatan: string;
};

// Isian tidak dikendalikan React (defaultValue): perubahan dibaca pendengar pusat di js/absensi.js lewat data-ab.
export default function Lembar({ id, nama, rombel, username, qr, tgl, jenis, status, catatan }: DataLembar) {
  return <>
    <div className="abs-qr">
      <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: qr }} />
      <div>
        <b>{nama}</b><div className="note">Rombel {rombel} · {username}</div>
        <button type="button" className="btn small" data-act="abkartu" data-v={id}>Lihat dan simpan kartu</button>
      </div>
    </div>
    <div className="abs-two">
      <label className="f">Tanggal<input type="date" data-ab="stgl" key={tgl} defaultValue={tgl} /></label>
      <label className="f">Jenis<select data-ab="sj" key={jenis} defaultValue={jenis}><option value="h">Kehadiran</option><option value="p">Praktik</option></select></label>
    </div>
    <div className="abst" role="group" aria-label="Status">
      {status.map(s => (
        <button type="button" key={s.k} className={'abst-b' + (s.aktif ? ' on ' + s.nada : '')} data-act="absp" data-v={s.k} aria-pressed={s.aktif}>{s.label}</button>
      ))}
    </div>
    <label className="f">Keterangan (opsional)
      <textarea data-ab="cat" rows={2} maxLength={200} placeholder="Contoh: demam, surat dokter menyusul" key={`${id}|${tgl}|${jenis}`} defaultValue={catatan} />
    </label>
    <div className="row abs-act">
      <button type="button" className="btn" data-act="abkosong">Hapus status</button>
      <button type="button" className="btn primary grow" data-act="absimpan">Simpan</button>
    </div>
  </>;
}
