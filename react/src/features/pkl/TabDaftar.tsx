import type { ReactNode } from 'react';
import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
import { BarisEkspor, KotakSaring, type DataKotakSaring, type Tombol } from './Bingkai';
import Cek, { type DataCek } from './Cek';
import Kunjungan, { type DataKunjungan } from './Kunjungan';
import Nilai, { type DataNilai } from './Nilai';

/** jumlah = "3" atau "3 dari 5" saat disaring */
type Dasar = { jumlah: string; tombol: Tombol[]; saring: DataKotakSaring };
export type DataTabKunjungan = Dasar & { daftar: DataKunjungan };
/** semua = label tombol PDF untuk semua nilai yang tampil; kosong bila tidak ada nilai */
export type DataTabNilai = Dasar & { semua: string; daftar: DataNilai };
export type DataTabCek = Omit<Dasar, 'jumlah'> & { daftar: DataCek };

type Rangka = { tab: string; judul: string; catatan: string; aksi?: ReactNode; tombol: Tombol[]; saring: DataKotakSaring; children: ReactNode };
function KartuTab({ tab, judul, catatan, aksi, tombol, saring, children }: Rangka) {
  return <div className="card">
    <b>{judul}</b>
    <div className="note">{catatan}</div>
    {aksi}
    <BarisEkspor tombol={tombol} />
    <KotakSaring tab={tab} {...saring} />
    {children}
  </div>;
}

const Tambah = ({ k, label, children }: { k: string; label: string; children?: ReactNode }) =>
  <KelompokTombol><TombolAksi kecil nada="utama" data-act="pkl-new" data-k={k}>{`+ ${label}`}</TombolAksi>{children}</KelompokTombol>;

export const TabKunjungan = ({ jumlah, daftar, ...d }: DataTabKunjungan) =>
  <KartuTab {...d} tab="kunjungan" judul={`Daftar monitoring (${jumlah})`}
    catatan="Panduan: guru pembimbing memantau minimal sebulan sekali (kunjungan atau komunikasi dengan dunia kerja)."
    aksi={<Tambah k="kunjungan" label="Monitoring baru" />}><Kunjungan {...daftar} /></KartuTab>;

export const TabNilai = ({ jumlah, semua, daftar, ...d }: DataTabNilai) =>
  <KartuTab {...d} tab="nilai" judul={`Nilai PKL (${jumlah})`}
    catatan="Empat TP (Lampiran 4 dan 5 panduan). Kehadiran diambil otomatis dari absensi."
    aksi={<Tambah k="nilai" label="Nilai baru">{semua && <TombolAksi kecil data-act="pkl-pdf-nilai" data-v="semua">{semua}</TombolAksi>}</Tambah>}><Nilai {...daftar} /></KartuTab>;

export const TabCek = ({ daftar, ...d }: DataTabCek) =>
  <KartuTab {...d} tab="cek" judul="Kelengkapan PKL per siswa"
    catatan="Centang saat dokumen atau tahapan sudah terpenuhi. Tersimpan otomatis."><Cek {...daftar} /></KartuTab>;
