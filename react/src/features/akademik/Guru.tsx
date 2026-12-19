import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';
import { kartuGuru, ringkasGuru, saringGuru, type AkunGuru, type Data, type PetaSekolah, type ProfilSdm, type Rekaman } from './inti';

/** Tiga angka di atas daftar guru (kelas `.stats` di css/app.css). */
export function Angka({ butir }: { butir: readonly (readonly [string, number])[] }) {
  return <div className="stats">{butir.map(([l, n]) => <div className="card" key={l}><span className="label">{l}</span><b className="mono">{n}</b></div>)}</div>;
}

export type DataDasborGuru = { d: Data; guru: AkunGuru[] };
export function DasborGuru({ d, guru }: DataDasborGuru) {
  const r = ringkasGuru(d, guru);
  return <Angka butir={[['Guru', r.guru], ['Sudah bertugas', r.bertugas], ['Total JP/minggu', r.jp]]} />;
}

export type DataDaftarGuru = {
  d: Data; guru: AkunGuru[]; q: string; edit: boolean; tambahAkun: boolean; sek: PetaSekolah; profil: Record<string, ProfilSdm>;
  /** Rombel untuk label wali, hanya milik sekolah yang sedang dibuka. */
  kelasWali?: Rekaman[];
};
export function DaftarGuru({ d, guru, q, edit, tambahAkun, sek, profil, kelasWali }: DataDaftarGuru) {
  const L = saringGuru(guru, q);
  if (!L.length) return <p className="muted center">Belum ada guru{q ? ' yang cocok' : ''}{tambahAkun ? '. Tambah akun berperan Guru di menu Akun.' : '. Akun guru dibuat oleh Admin.'}</p>;
  return <>{L.map((u) => {
    const k = kartuGuru(d, u, edit ? profil[u.id] || null : null, sek, kelasWali);
    return (
      <div className="card" key={u.id}>
        <div className="akd-gh">
          <span className="akd-av" aria-hidden="true">{(String(u.nama || '?').trim().charAt(0) || '?').toUpperCase()}</span>
          <div className="grow"><b>{k.nama}</b><div className="note">{k.kontak}</div></div>
          <Pill nada={k.sekolahNada}>{k.sekolah}</Pill>
        </div>
        <div className="row">
          <Pill nada="dasar">{k.jp} JP/minggu</Pill>
          {k.wali.map((w) => <Pill nada="ok" key={w}>{w}</Pill>)}
          {k.tambahan && <Pill nada="dasar">{k.tambahan}</Pill>}
        </div>
        <div className="note">{k.adaTugas ? k.mapel : 'Belum ada tugas mengajar.'}</div>
        <div className="row">
          <TombolAksi kecil data-akd="tugas" data-id={u.id}>Tugas mengajar</TombolAksi>
          {edit && <TombolAksi kecil data-akd="profil" data-id={u.id}>Ubah profil</TombolAksi>}
        </div>
      </div>
    );
  })}</>;
}
