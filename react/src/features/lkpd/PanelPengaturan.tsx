import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { ringkasanSiswa, type DrafPengaturan } from './pengaturan';

// Isi panel Pengaturan LKPD (guru dan admin) yang digambar React menggantikan HTML lama dari js/lkpd-pandu.js (lkpLayout) dan js/lkpd-kunci.js (lkkPanel).
// Pembungkus `<section class="card" id="lkm-panel">` tetap dibuat JavaScript lama; komponen ini hanya mengisi isinya.
// Markup, kelas CSS, dan atribut data-act, data-lkm, data-lkm-foto, data-v sama dengan versi lama, jadi penangan klik dan ubah di dokumen
// (js/lkpd-mode.js, js/lkpd-pandu.js, js/lkpd-kunci.js) tetap bekerja tanpa diubah. Isian tidak dikendalikan React (defaultChecked, defaultValue):
// perubahan tetap dicatat penangan lama ke LKM.d, persis seperti sekarang. Teks dari data selalu di-escape React (tanpa HTML mentah).
// Draf dan data modul diberikan lewat props dari js/lkpd-mode.js (lkmPanelReactData); komponen tidak membaca global apa pun.

export type ModulPanel = {
  title: string;
  /** Komponen pemeriksaan: [nama, keterangan]. */
  checks: readonly (readonly unknown[])[];
  /** Indeks komponen yang wajib foto menurut data tersimpan (bukan draf). */
  fotoWajib?: unknown;
};

export type BarisKunci = { nama: string; kunci: readonly { id: string; label: string }[] };
export type DataKunci = {
  /** Pilihan "Sampai ..." selain "Semua kegiatan": nomor satuan dan nama pendeknya (lkkLockable, lkkLabel). */
  opsi: readonly { v: number; label: string }[];
  status: {
    /** Mode server aktif: tombol Muat status ada. */
    cloud: boolean;
    sibuk: boolean;
    /** Server aktif tetapi status belum pernah dimuat. */
    belumMuat: boolean;
    pesan: string;
    baris: readonly BarisKunci[];
  };
};

export type DataPanelLkpd = {
  modul: ModulPanel;
  draf: DrafPengaturan;
  /** KKM yang berlaku (lkpKkm). */
  kkm: number;
  /** Judul kelas, mis. "Kelas X" (lkcKelasInfo). */
  kelasJudul: string;
  /** null bila LKPD bukan v2 atau pertemuannya tidak lebih dari satu. */
  kunci: DataKunci | null;
  /** Bagian yang sedang terbuka (LKP_BUKA di js/lkpd-pandu.js). */
  buka?: Record<string, boolean>;
};

const teks = (x: unknown): string => (x == null ? '' : String(x));

/** Kotak centang berlabel (lkpCek): `data-lkm` memberi tahu penangan lama isian mana yang berubah. */
function Cek({ nama, judul, ket, aktif }: { nama: string; judul: ReactNode; ket: string; aktif: boolean }) {
  return (
    <label className="lk-check"><input type="checkbox" data-lkm={nama} defaultChecked={aktif} /><span><b>{judul}</b><small>{ket}</small></span></label>
  );
}

const Terbuka = createContext<Record<string, boolean>>({});

/** Bagian bernomor yang bisa dilipat (lkpSec); `tetap` tidak bisa dilipat. */
function Bagian({ no, judul, sub, tetap, children }: { no: number; judul: string; sub?: string; tetap?: boolean; children: ReactNode }) {
  const buka = useContext(Terbuka);
  const kepala = <h4><span className="lkp-no">{no}</span>{judul}</h4>;
  const isi = <>{sub ? <p className="note">{sub}</p> : null}{children}</>;
  if (tetap) return <section className="lkp-sec">{kepala}{isi}</section>;
  return <details className="lkp-sec" data-lkp-sec={judul} open={!!buka[judul]}><summary>{kepala}</summary>{isi}</details>;
}

const barisRapat = { gap: '6px', flexWrap: 'wrap' } as const;

/** Butir ringkasan: pecahan HTML lama hanya memuat <b>teks</b>, jadi cukup dipecah menjadi teks dan huruf tebal. */
function ButirRingkas({ s }: { s: string }) {
  return <li>{s.split(/(<b>[^<]*<\/b>)/).map((p, i) => (p.startsWith('<b>') ? <b key={i}>{p.slice(3, -4)}</b> : <Fragment key={i}>{p}</Fragment>))}</li>;
}

function Paket() {
  return (
    <div className="lkp-paket">
      <div className="row" style={barisRapat}><button type="button" className="btn small" data-act="lkp-paket" data-v="latihan">Paket Latihan</button><button type="button" className="btn small" data-act="lkp-paket" data-v="ujian">Paket Ujian</button></div>
      <p className="note">Mengisi semua aturan di bagian bawah sekaligus. Jadwal dan status tampil tidak diubah. Tersimpan setelah Simpan pengaturan.</p>
      <details className="lkp-b"><summary>Isi paket</summary><p className="note"><b>Latihan:</b> tanpa batas kesempatan, kunci dan pembahasan tampil, panduan aktif, tanpa tahap Latihan. <b>Ujian:</b> 1 kesempatan, teori, penjelasan langkah, dan petunjuk disembunyikan, kunci tidak tampil, foto bukti wajib pada semua komponen.</p></details>
    </div>
  );
}

function AturanLatihan({ d }: { d: DrafPengaturan }) {
  return (
    <>
      <Cek nama="showKey" judul="Tampilkan kunci dan pembahasan" ket="Siswa bisa memeriksa jawaban soal di tab Evaluasi." aktif={!!d.showKey} />
      <Cek nama="pandu" judul="Latihan berpemandu" ket="Kartu panduan tampil, dan angka acuan di Lembar Kerja dibuka siswa lewat tombol Bantuan." aktif={d.pandu !== false} />
      <p className="note">Latihan memuat prasyarat masuk soal. Evaluasi tidak tampil di Latihan (hanya di Ujian), dan nilai Latihan dihitung dari praktik saja.</p>
    </>
  );
}

const PILIHAN_COBA: readonly (readonly [number, string])[] = [[0, 'Tidak terbatas'], [1, '1 kali'], [2, '2 kali'], [3, '3 kali']];

function AturanUjian({ d }: { d: DrafPengaturan }) {
  const dipilih = PILIHAN_COBA.find(([v]) => +(d.maxTry as number) === v);
  return (
    <>
      <label className="f">Kesempatan mengirim<select data-lkm="maxTry" defaultValue={dipilih ? dipilih[0] : undefined}>{PILIHAN_COBA.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      <span className="label">Isi yang disembunyikan</span>
      <Cek nama="hideTeori" judul="Teori ringkas" ket="Siswa tidak melihat materi teori di tab Materi." aktif={!!d.hideTeori} />
      <Cek nama="hideLangkah" judul="Penjelasan langkah prosedur" ket="Hanya judul dan durasi langkah yang tampil." aktif={!!d.hideLangkah} />
      <Cek nama="hidePetunjuk" judul="Petunjuk komponen di Lembar Kerja" ket="Keterangan di bawah nama komponen disembunyikan." aktif={!!d.hidePetunjuk} />
      <p className="note">Angka acuan standar selalu disembunyikan saat Ujian. Prasyarat masuk soal tidak tampil (hanya di Latihan); Evaluasi tampil di Ujian. K3, alat dan bahan tetap tampil. Pratinjau menampilkan versi Ujian.</p>
      <Cek nama="fotoUjian" judul="Foto bukti wajib pada semua komponen" ket="Siswa tidak bisa mengirim sebelum semua komponen pemeriksaan punya foto." aktif={!!d.fotoUjian} />
    </>
  );
}

function Tahap({ d, kkm }: { d: DrafPengaturan; kkm: number }) {
  const dua = +(d.gKali as number) === 2;
  return (
    <>
      <Cek nama="tahap" judul="Latihan dulu, baru Ujian" ket="Siswa memulai dari Latihan di LKPD ini. Setelah lulus, LKPD yang sama otomatis menjadi Ujian. Tidak perlu LKPD kedua." aktif={!!d.tahap} />
      {d.tahap ? (
        <>
          <label className="f">Syarat nilai latihan (KKM {kkm})<select data-lkm="gKali" defaultValue={dua ? 2 : 1}><option value="1">Mencapai KKM 1 kali</option><option value="2">Mencapai KKM 2 kali berturut-turut</option></select></label>
          <p className="note">Pengumpulan tahap Latihan tidak masuk Rekap nilai. Siswa yang belum kompeten pada Ujian kembali ke Latihan (nilai latihan sesudah Ujian terakhir) sebelum mengulang.</p>
        </>
      ) : null}
    </>
  );
}

function StatusKunci({ s }: { s: DataKunci['status'] }) {
  return (
    <div className="lk2-kstat">
      <div className="row" style={{ gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="label grow">Status kunci siswa</span>
        {s.cloud ? <button type="button" className="btn small" data-act="lkk-load">{s.sibuk ? 'Memuat...' : 'Muat status'}</button> : null}
      </div>
      {s.baris.length ? s.baris.map((b, i) => (
        <div className="lk2-krow" key={i}>
          <div><b>{b.nama}</b><small>Terkunci: {b.kunci.map((o) => o.label).join(', ')}</small></div>
          <div className="row" style={{ gap: '4px', flexWrap: 'wrap' }}>{b.kunci.map((o) => <button type="button" className="btn small" data-act="lkk-unlock" data-v={o.id} key={o.id}>Buka kunci {o.label}</button>)}</div>
        </div>
      )) : <p className="note">{s.belumMuat ? 'Ketuk "Muat status" untuk melihat siswa yang sudah mengunci.' : 'Belum ada siswa yang mengunci pertemuan.'}</p>}
      {s.pesan ? <p className="note">{s.pesan}</p> : null}
    </div>
  );
}

function Kunci({ d, k }: { d: DrafPengaturan; k: DataKunci }) {
  const sel = parseInt(String(d.pertBuka), 10) || 0;
  return (
    <div>
      <Cek nama="kunci" judul="Aktifkan kunci per kegiatan" ket="Hanya tampil saat mode Latihan. Siswa mengunci kegiatan yang sudah selesai (urutan bebas); satu tombol kunci untuk tiap kegiatan. Hasil tersimpan di server dan tidak bisa diubah siswa, jadi tidak perlu cadangan berkas." aktif={!!d.kunci} />
      <label className="f">Kegiatan yang dibuka untuk dikunci<select data-lkm="pertBuka" defaultValue={sel}><option value="0">Semua kegiatan</option>{k.opsi.map((o) => <option key={o.v} value={o.v}>Sampai {o.label}</option>)}</select></label>
      <p className="note">"Semua kegiatan" = siswa bebas mengunci setiap kegiatan yang kartunya tampil. Batasi dengan "Sampai Kegiatan N" bila perlu, lalu naikkan tiap kegiatan selesai. Simpan pengaturan agar berlaku.</p>
      <StatusKunci s={k.status} />
    </div>
  );
}

function FotoBukti({ m, d }: { m: ModulPanel; d: DrafPengaturan }) {
  const w = Array.isArray(d.fotoWajib) ? (d.fotoWajib as unknown[]) : [];
  const simpan = Array.isArray(m.fotoWajib) ? (m.fotoWajib as number[]) : [];
  return (
    <div>
      {simpan.length ? (
        <p className="note"><b>Wajib foto saat ini (tersimpan):</b> {simpan.map((i) => `${i + 1}. ${teks(m.checks[i] ? m.checks[i][0] : '')}`).join('; ')}</p>
      ) : <p className="note"><b>Belum ada item yang wajib foto.</b></p>}
      <p className="note">Centang komponen di tabel Hasil pemeriksaan yang wajib difoto siswa. Siswa tidak bisa mengirim LKPD sebelum semua foto wajib terisi. Tanpa centang, foto bersifat opsional.</p>
      {m.checks.map((c, i) => <label className="lk-check" key={i}><input type="checkbox" data-lkm-foto={i} defaultChecked={w.indexOf(i) > -1} /><span><b>{`${i + 1}. ${teks(c[0])}`}</b><small>{teks(c[1])}</small></span></label>)}
      <div className="row" style={barisRapat}><button type="button" className="btn small" data-act="lkm-foto-all">Wajibkan semua</button><button type="button" className="btn small" data-act="lkm-foto-none">Kosongkan</button></div>
    </div>
  );
}

/** Isi `#lkm-panel`: judul, ringkasan untuk siswa, dan bagian bernomor yang mengikuti mode (padanan lkpLayout). */
export function PanelPengaturanLkpd({ modul, draf: d, kkm, kelasJudul, kunci, buka }: DataPanelLkpd) {
  const uj = d.mode === 'ujian';
  let no = 0;
  const nomor = () => ++no;
  return (
    <Terbuka.Provider value={buka ?? {}}>
      <div className="row sb"><h3 className="grow">Pengaturan: {modul.title}</h3><button type="button" className="btn small" data-act="lkm-cancel">Batal</button></div>
      <div className="lkp-ring"><b>Ringkasan untuk siswa</b><div id="lkp-ring"><ul>{ringkasanSiswa(modul, d).map((s, i) => <ButirRingkas key={i} s={s} />)}</ul></div></div>
      <Bagian no={nomor()} judul="Paket dan mode">
        <Paket />
        <Cek nama="tampil" judul="Tampilkan ke siswa" ket="Matikan untuk menyembunyikan LKPD (jadi draft)." aktif={!!d.tampil} />
        <div><span className="label">Mode</span><div className="seg" role="group" aria-label="Mode LKPD"><button type="button" data-act="lkm-mode" data-v="latihan" aria-pressed={d.mode === 'latihan'}>Latihan</button><button type="button" data-act="lkm-mode" data-v="ujian" aria-pressed={uj}>Ujian</button></div></div>
        <p className="note">{uj ? 'Ujian: nilai masuk Rekap nilai dan dikoreksi guru. Gunakan Paket Ujian untuk mengisi aturan standar.' : 'Latihan: siswa boleh mengulang tanpa batas. Nilai tidak masuk Rekap nilai.'}</p>
      </Bagian>
      {uj ? (
        <>
          <Bagian no={nomor()} judul="Aturan Ujian"><AturanUjian d={d} /></Bagian>
          <Bagian no={nomor()} judul="Latihan sebelum Ujian" sub="Berbeda dengan Prasyarat masuk soal di dalam LKPD."><Tahap d={d} kkm={kkm} /></Bagian>
        </>
      ) : <Bagian no={nomor()} judul="Aturan Latihan"><AturanLatihan d={d} /></Bagian>}
      <Bagian no={nomor()} judul="Jadwal dan kunci pertemuan">
        <div className="two"><label className="f">Dibuka (opsional)<input type="datetime-local" data-lkm="buka" defaultValue={teks(d.buka)} /></label><label className="f">Ditutup (opsional)<input type="datetime-local" data-lkm="tutup" defaultValue={teks(d.tutup)} /></label></div>
        <div><button type="button" className="btn small" data-act="lkm-clear">Kosongkan jadwal</button></div>
        {kunci ? <Kunci d={d} k={kunci} /> : null}
      </Bagian>
      <Bagian no={nomor()} judul="Foto bukti per komponen" sub="Dipakai di Latihan maupun Ujian. Pada Ujian, opsi foto semua komponen di bagian Aturan Ujian menambah daftar ini."><FotoBukti m={modul} d={d} /></Bagian>
      <Bagian no={nomor()} judul="Terapkan dan simpan" tetap>
        <Cek nama="semua" judul={`Terapkan mode, kesempatan, dan pembahasan ke semua LKPD ${kelasJudul}`} ket="Status tampil, jadwal, dan prasyarat tidak ikut diubah." aktif={!!d.semua} />
        <div className="row"><button type="button" className="btn" data-act="lkm-cancel">Batal</button><button type="button" className="btn primary grow" data-act="lkm-save">Simpan pengaturan</button></div>
      </Bagian>
    </Terbuka.Provider>
  );
}
