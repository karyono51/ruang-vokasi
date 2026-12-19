import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';
import { Angka } from './Guru';
import { kartuRombel, type Data, type PetaSekolah, type Rekaman } from './inti';

export type DataDasborRombel = { rombel: number; siswa: number; tanpaRombel: number };
export function DasborRombel({ rombel, siswa, tanpaRombel }: DataDasborRombel) {
  return <Angka butir={[['Rombel', rombel], ['Siswa aktif', siswa], ['Belum ber-rombel', tanpaRombel]]} />;
}

export type DataDaftarRombel = {
  d: Data; kelas: Rekaman[]; jumlah: Record<string, number>; nama: Record<string, string>; edit: boolean; sek: PetaSekolah; kosong: string;
};
export function DaftarRombel({ d, kelas, jumlah, nama, edit, sek, kosong }: DataDaftarRombel) {
  if (!kelas.length) return <p className="muted center">{kosong}</p>;
  return <>{kelas.map((r) => {
    const k = kartuRombel(d, r, jumlah[r.id] || 0, nama, sek);
    return (
      <div className="card" key={k.id} style={k.arsip ? { opacity: 0.6 } : undefined}>
        <div className="row sb"><b>{k.nama}</b><Pill nada="dasar">Kelas {k.tingkat}</Pill></div>
        <div className="row">
          <Pill nada="dasar">{k.sekolah}</Pill><Pill nada="dasar">{k.siswa} siswa</Pill>
          {k.tahun && <Pill nada="dasar">{k.tahun}</Pill>}{k.arsip && <Pill nada="warn">Arsip</Pill>}
        </div>
        <div className="note">Wali kelas: {k.wali}</div>
        {k.tugas && <div className="note">{k.tugas}</div>}
        <div className="row">
          <TombolAksi kecil nada="utama" data-akd="daftar" data-id={k.id}>Daftar siswa</TombolAksi>
          <TombolAksi kecil data-akd="anggota" data-id={k.id}>{edit ? 'Atur anggota' : 'Lihat anggota'}</TombolAksi>
          {edit && <TombolAksi kecil data-akd="edit" data-id={k.id} data-k="kelas">Ubah rombel</TombolAksi>}
          {edit && <TombolAksi kecil data-akd="arsip" data-id={k.id} data-k="kelas">{k.arsip ? 'Aktifkan' : 'Arsipkan'}</TombolAksi>}
        </div>
      </div>
    );
  })}</>;
}
