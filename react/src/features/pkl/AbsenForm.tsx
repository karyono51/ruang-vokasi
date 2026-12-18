import Kartu from '../../components/ui/Kartu';
import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
// Layar Absen PKL milik siswa. Kamera, GPS, validasi, dan pengiriman tetap di js/pkl.js; komponen ini hanya menggambar isian.
// Ketikan catatan dibaca penangan 'input' di pkl.js lewat data-pkl="cat". Isian tak terkontrol, jadi key=sesi dipakai agar
// tiap sesi absen baru mulai dari kolom kosong (komponen dipakai ulang antarlayar).
export type DataAbsenForm = {
  sesi: number; tanggal: string; jam: string; tempat: string; tipe: string; jenis: { k: string; l: string }[];
  foto: string; kosong: string; tombol: string; ikonKamera: string;
  kirim: boolean; tombolKirim: string; kunci: Record<string, string>; kunciTeks: string[]; lokasi: string; jarak: number | null; zona: string; cat: string; labelCat: string; pesan: string;
};

function Isi(d: DataAbsenForm) {
  return (
    <Kartu judul="Absen PKL">
      <KelompokTombol kelas="pk-aksi">
        <TombolAksi nada="utama" data-act="pkl-absen-kirim" disabled={d.kirim || !!d.kunci[d.tipe]}>{d.tombolKirim}</TombolAksi>
        <TombolAksi data-act="pkl-cancel" disabled={d.kirim}>Batal</TombolAksi>
      </KelompokTombol>
      {d.pesan && <div className="err">{d.pesan}</div>}
      <div className="note">{d.tanggal} · {d.jam}{d.tempat && ` · ${d.tempat}`}</div>
      <div className="chips" role="group" aria-label="Jenis absen">
        {d.jenis.map(j => <button key={j.k} type="button" data-act="pkl-tipe" data-v={j.k} aria-pressed={d.tipe === j.k} disabled={d.kirim || !!d.kunci[j.k]} title={d.kunci[j.k] || undefined}>{j.l}</button>)}
      </div>
      {d.kunciTeks.map(k => <div key={k} className="note">{k}</div>)}
      <div className="pk-row">
        {d.foto ? <img className="pk-pv" src={d.foto} alt="Selfie absen" /> : <div className="pk-pv pk-kosong">{d.kosong}</div>}
        <div className="btn-row">
          <TombolAksi nada="utama" data-act="pkl-selfie" disabled={d.kirim}>
            <span dangerouslySetInnerHTML={{ __html: d.ikonKamera }} /> {d.tombol}</TombolAksi>
          <input type="file" accept="image/*" capture="user" data-pklfoto="" hidden />
        </div>
      </div>
      <div className="note">
        {d.lokasi}{d.jarak != null && ` Jarak ke tempat PKL ±${d.jarak} m.`}{' '}
        <TombolAksi kecil data-act="pkl-gps" disabled={d.kirim}>Muat ulang lokasi</TombolAksi>
        {d.zona && <><br />{d.zona}</>}
      </div>
      <label className="f">{d.labelCat}<textarea rows={2} data-pkl="cat" defaultValue={d.cat} /></label>
    </Kartu>
  );
}

export default function AbsenForm(d: DataAbsenForm) {
  return <Isi key={d.sesi} {...d} />;
}
