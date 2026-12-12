import { useState } from 'react';
type Pilihan = { id: string; nama: string; sisa?: number | null };
export type DataTempatkan = {
  hariIni: string; siswa: { id: string; nama: string; kelas: string }[]; bengkel: Pilihan[]; guru: Pilihan[];
  simpan: (ids: string[], tempatId: string, guruId: string, mulai: string, selesai: string) => Promise<string>;
};

export default function Tempatkan({ hariIni, siswa, bengkel, guru, simpan }: DataTempatkan) {
  const [buka, setBuka] = useState(false);
  const [pilih, setPilih] = useState<string[]>([]);
  const [f, setF] = useState({ tempat: '', guru: '', mulai: hariIni, selesai: '' });
  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const dipilih = pilih.filter(id => siswa.some(s => s.id === id));
  const ubah = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const kirim = async () => {
    setSibuk(true);
    setPesan(await simpan(dipilih, f.tempat, f.guru, f.mulai, f.selesai));
    setSibuk(false);
  };
  if (!buka) return <div className="pp"><button type="button" className="btn small" onClick={() => setBuka(true)}>
    Penempatan cepat ({siswa.length} belum ditempatkan)</button></div>;
  return (
    <div className="pp pp-kotak">
      <label className="f">Bengkel<select value={f.tempat} onChange={ubah('tempat')}><option value="">(pilih bengkel)</option>
        {bengkel.map(b => <option key={b.id} value={b.id} disabled={b.sisa === 0}>{b.nama}{b.sisa != null && ` (sisa ${b.sisa})`}</option>)}</select></label>
      <label className="f">Guru pembimbing<select value={f.guru} onChange={ubah('guru')}><option value="">(belum ditentukan)</option>
        {guru.map(g => <option key={g.id} value={g.id}>{g.nama}</option>)}</select></label>
      <label className="f">Mulai PKL<input type="date" value={f.mulai} onChange={ubah('mulai')} /></label>
      <label className="f">Selesai PKL<input type="date" value={f.selesai} onChange={ubah('selesai')} /></label>
      <div className="pp-daftar">
        {siswa.map(s => <label key={s.id}><input type="checkbox" checked={pilih.includes(s.id)}
          onChange={e => setPilih(e.target.checked ? [...pilih, s.id] : pilih.filter(x => x !== s.id))} />{s.nama} <small>{s.kelas}</small></label>)}
        {siswa.length === 0 && <p className="note">Semua siswa sudah ditempatkan.</p>}
      </div>
      {pesan && <p className="note" role="status">{pesan}</p>}
      <div className="pp-status">
        <button type="button" className="btn primary" disabled={sibuk || !dipilih.length} onClick={kirim}>
          {sibuk ? 'Menyimpan…' : `Tempatkan ${dipilih.length} siswa`}</button>
        <button type="button" className="btn" onClick={() => setBuka(false)}>Tutup</button>
      </div>
    </div>
  );
}
