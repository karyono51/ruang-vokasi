import type { ReactNode } from 'react';
import TombolAksi from '../../components/ui/TombolAksi';
import { berlaku, cariId, sekLabel, type Data, type PetaSekolah, type Rekaman } from './inti';

// E3: isian formulir Rombel, Profil guru, dan panel Tugas mengajar (padanan akFormHtml dan akTugasHtml di js/akademik.js).
// Isian tidak dikendalikan React (defaultValue/defaultChecked): penangan `input`/`change` di js/akademik.js (akFieldSet,
// AKD.tgf) menyimpan nilainya, sama seperti sebelumnya. Judul formulir, tombol Tutup, Simpan, dan Batal tetap digambar
// js/akademik.js; simpan dan validasi tetap JavaScript.

export type Pilihan = readonly (readonly [string, string])[];
const teks = (x: unknown): string => (x == null ? '' : String(x));

/** Padanan akSel(): nilai yang tersimpan di luar daftar tidak dipilih (sama dengan HTML lama). */
function Pilih({ nama, daftar, nilai, atribut = 'data-akf' }: { nama: string; daftar: Pilihan; nilai: unknown; atribut?: 'data-akf' | 'data-aktg' }) {
  const p = { [atribut]: nama };
  return <select {...p} defaultValue={teks(nilai)}>{daftar.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
}
/** Padanan akInp(). */
function Isi({ nama, nilai, ph, tipe = 'text' }: { nama: string; nilai: unknown; ph?: string; tipe?: string }) {
  return <input data-akf={nama} type={tipe} defaultValue={teks(nilai)} placeholder={ph} />;
}
/** Padanan akFld(). */
const Ruas = ({ l, children }: { l: string; children: ReactNode }) => <label className="f">{l}{children}</label>;

// ---- Rombel ----
export type DataIsianRombel = {
  o: Rekaman; tingkat: readonly string[]; sekolah: Pilihan;
  tahun: readonly Rekaman[]; guru: readonly { id: string; nama: string }[];
};
export const pilihanTahun = (tahun: readonly Rekaman[]): Pilihan => [['', 'Belum diatur'], ...tahun.map((t): readonly [string, string] => [teks(t.id), teks(t.nama) + ' ' + teks(t.semester)])];
export const pilihanGuru = (guru: readonly { id: string; nama: string }[]): Pilihan => [['', 'Belum ditetapkan'], ...guru.map((u): readonly [string, string] => [u.id, u.nama])];

export function IsianRombel({ o, tingkat, sekolah, tahun, guru }: DataIsianRombel) {
  return <>
    <Ruas l="Nama rombel"><Isi nama="nama" nilai={o.nama} ph="Contoh: X TBSM 1" /></Ruas>
    <div className="two">
      <Ruas l="Tingkat"><Pilih nama="tingkat" daftar={tingkat.map((t): readonly [string, string] => [t, t])} nilai={o.tingkat} /></Ruas>
      <Ruas l="Sekolah"><Pilih nama="sekolah" daftar={[['', 'Belum diatur'], ...sekolah]} nilai={o.sekolah} /></Ruas>
    </div>
    <div className="two">
      <Ruas l="Tahun ajaran"><Pilih nama="tahunId" daftar={pilihanTahun(tahun)} nilai={o.tahunId} /></Ruas>
      <Ruas l="Wali kelas"><Pilih nama="waliId" daftar={pilihanGuru(guru)} nilai={o.waliId} /></Ruas>
    </div>
    <Ruas l="Catatan"><Isi nama="catatan" nilai={o.catatan} /></Ruas>
  </>;
}

// ---- Profil guru ----
export const STATUS_PEGAWAI: Pilihan = [['', '-'], ['ASN', 'ASN (PNS/PPPK)'], ['GTY', 'Guru tetap yayasan'], ['GTT', 'Guru tidak tetap'], ['Lainnya', 'Lainnya']];
export const PENDIDIKAN: Pilihan = [['', '-'], ['D3', 'D3'], ['S1', 'S1/D4'], ['S2', 'S2'], ['S3', 'S3']];

export function IsianProfil({ o }: { o: Rekaman }) {
  return <>
    <p className="note">{teks(o.nama)}. Data pribadi ini hanya dapat dibaca dan diubah admin.</p>
    <div className="two">
      <Ruas l="NIP"><Isi nama="nip" nilai={o.nip} ph="Opsional" /></Ruas>
      <Ruas l="NUPTK"><Isi nama="nuptk" nilai={o.nuptk} ph="Opsional" /></Ruas>
    </div>
    <div className="two">
      <Ruas l="Status kepegawaian"><Pilih nama="status" daftar={STATUS_PEGAWAI} nilai={o.status} /></Ruas>
      <Ruas l="Pendidikan terakhir"><Pilih nama="pendidikan" daftar={PENDIDIKAN} nilai={o.pendidikan} /></Ruas>
    </div>
    <Ruas l="Bidang keahlian"><Isi nama="bidang" nilai={o.bidang} ph="Contoh: Teknik Otomotif" /></Ruas>
    <Ruas l="Sertifikasi dan kompetensi"><Isi nama="sertifikasi" nilai={o.sertifikasi} ph="Contoh: Pendidik, asesor kompetensi, SKKNI" /></Ruas>
    <Ruas l="Tugas tambahan"><Isi nama="tugasTambahan" nilai={o.tugasTambahan} ph="Contoh: Ketua program keahlian" /></Ruas>
    <Ruas l="Catatan"><Isi nama="catatan" nilai={o.catatan} /></Ruas>
  </>;
}

// ---- Tugas mengajar ----
export type DataPanelTugas = {
  nama: string; d: Pick<Data, 'mapel' | 'kelas' | 'tahun'>; tugas: readonly Rekaman[]; edit: boolean;
  /** Pilihan mapel (produktif, daun, aktif) dan rombel aktif; kosong bila bukan admin. */
  mapel: readonly { id: string; nama: string }[]; rombel: readonly Rekaman[];
  f: { mapelId?: string; kelasId?: string; jp?: number | string }; sek: PetaSekolah;
};

export function PanelTugas({ nama, d, tugas, edit, mapel, rombel, f, sek }: DataPanelTugas) {
  return (
    <div className="card">
      <div className="row sb"><b>Tugas mengajar · {nama}</b><TombolAksi kecil data-akd="tg-tutup">Tutup</TombolAksi></div>
      {tugas.length ? tugas.map((t) => {
        const m = cariId(d.mapel, t.mapelId), k = cariId(d.kelas, t.kelasId);
        return (
          <div className="row sb" key={t.id}>
            <span><b>{m ? m.nama : '(mapel dihapus)'}</b><br /><small className="note">{k ? k.nama : '(rombel dihapus)'} · {+(t.jp as number) || 0} JP/minggu{berlaku(t, d) ? '' : ' · tidak berlaku (rombel diarsipkan atau tahun lain)'}</small></span>
            {edit && <TombolAksi kecil nada="bahaya" data-akd="tg-del" data-id={t.id}>Hapus</TombolAksi>}
          </div>);
      }) : <p className="muted">Belum ada tugas.</p>}
      {edit && <>
        <div className="two">
          <label className="f">Mata pelajaran
            <select data-aktg="mapelId" defaultValue={teks(f.mapelId)}><option value="">Pilih…</option>{mapel.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select></label>
          <label className="f">Rombel
            <select data-aktg="kelasId" defaultValue={teks(f.kelasId)}><option value="">Pilih…</option>{rombel.map((k) => <option key={k.id} value={k.id}>{k.nama} ({sekLabel(sek, k.sekolah)})</option>)}</select></label>
        </div>
        <label className="f">JP per minggu<input data-aktg="jp" type="number" inputMode="numeric" min="1" max="40" step="1" defaultValue={teks(f.jp)} /></label>
        <div className="row"><TombolAksi kecil nada="utama" data-akd="tg-add">Tambah tugas</TombolAksi></div>
      </>}
    </div>
  );
}
