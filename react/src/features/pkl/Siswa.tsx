import { memo } from 'react';
import BarisDaftar from '../../components/ui/BarisDaftar';
import { samaProps } from '../../components/ui/bandingkan';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import Kartu from '../../components/ui/Kartu';
import KelompokTombol from '../../components/ui/KelompokTombol';
import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';

// Layar siswa PKL (penempatan, absen hari ini, rekap, riwayat, jurnal). Hanya menampilkan data dari js/pkl.js;
// semua tombol memakai data-act sehingga tetap ditangani penangan klik di pkl.js (kamera, GPS, dan antrean offline tidak berubah).
export type TempatInfo = { nama: string; bidang: string; alamat: string; instruktur: string; instrTelp: string; jam: string; hari: string };
export type BarisAbsenSiswa = {
  id: string; tipe: string; tanggal: string; jam: string; foto: string; fotoAda: boolean;
  lokasi: [string, string] | null; cat: string; terkirim: boolean; luarPeriode: boolean; uji: boolean; nama: string;
};
export type BarisJurnalSiswa = {
  id: string; tanggal: string; unit: string; uraian: string; kendala: string; cat: string; diketahui: string;
  terkirim: boolean; foto: string; fotoAda: boolean; bolehUbah: boolean;
};
export type RekapSiswa = { hadir: number; izin: number; sakit: number; alpa: number; mulai: string; selesai: string; luarPeriode: number };
export type BagianSiswa = 'beranda' | 'absen' | 'jurnal';
export type DataSiswa = {
  idSiswa: string; ikonKamera: string;
  tempat: TempatInfo | null; guru: string; instruktur: string; periode: string; belum: string;
  hariIni: { tanggal: string; chips: { label: string; jam: string }[] } | null;
  absen: { boleh: boolean; alasan: string }; jurnalBuka: { boleh: boolean; alasan: string };
  bagian?: BagianSiswa;
  rekap: RekapSiswa | null; riwayat: BarisAbsenSiswa[]; jurnal: BarisJurnalSiswa[];
};

function Thumb({ id, foto, ada, alt }: { id: string; foto: string; ada: boolean; alt: string }) {
  if (foto) return <img className="pk-th" data-act="pkl-zoom" data-v={id} src={foto} alt={alt} />;
  return ada ? <div className="pk-th pk-kosong">foto</div> : null;
}

// Riwayat dan jurnal bisa panjang dan memuat foto; memo dengan pembanding isi (lihat bandingkan.ts) menghindari gambar ulang butir yang datanya sama.
const tgl = (s: string) => { const d = new Date(s + 'T00:00:00'); return !s || isNaN(d.getTime()) ? s : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };

const Absen = memo(function Absen({ a }: { a: BarisAbsenSiswa }) {
  return (
    <BarisDaftar rapat>
      <div className="pk-row">
        <Thumb id={a.id} foto={a.foto} ada={a.fotoAda} alt={`Selfie ${a.nama}`} />
        <div className="note grow">
          <b>{a.tipe}</b> · {tgl(a.tanggal)} {a.jam}{' '}
          {a.lokasi && <span className={'pill ' + a.lokasi[0]}>{a.lokasi[1]}</span>}
          {a.cat && <><br />{a.cat}</>}
          {a.uji && <><br /><Pill nada="warn">Data uji coba admin, tidak dihitung</Pill></>}
          {a.luarPeriode && !a.uji && <><br /><Pill nada="warn">Di luar periode PKL, tidak dihitung</Pill></>}
          {!a.terkirim && <><br /><Pill nada="warn">Belum terkirim</Pill></>}
        </div>
      </div>
    </BarisDaftar>
  );
}, samaProps);

const Jurnal = memo(function Jurnal({ j }: { j: BarisJurnalSiswa }) {
  return (
    <BarisDaftar rapat>
      <div className="pk-row">
        <Thumb id={j.id} foto={j.foto} ada={j.fotoAda} alt="Foto" />
        <div className="note grow">
          <b>{tgl(j.tanggal)}</b> · {j.unit}<br />{j.uraian}
          {j.kendala && <><br /><i>Pertanyaan saya: {j.kendala}</i></>}
          {j.cat && <><br /><i>Catatan: {j.cat}</i></>}
          {j.diketahui && <><br /><Pill nada="ok">Diketahui: {j.diketahui}</Pill></>}
          {!j.terkirim && <> <Pill nada="warn">Belum terkirim</Pill></>}
        </div>
      </div>
      {j.bolehUbah && <KelompokTombol><TombolAksi kecil data-act="pkl-edit" data-k="jurnal" data-v={j.id}>Ubah</TombolAksi></KelompokTombol>}
    </BarisDaftar>
  );
}, samaProps);

export default function Siswa(d: DataSiswa) {
  const t = d.tempat, r = d.rekap;
  const di = (...b: BagianSiswa[]) => !d.bagian || b.includes(d.bagian);
  return (
    <>
      {di('beranda') && <Kartu judul="Penempatan saya">
        {t ? <>
          <div className="note">
            <b>{t.nama}</b>{t.bidang && ` · ${t.bidang}`}<br />{t.alamat}
            {t.instruktur && <><br />Instruktur: {t.instruktur}{t.instrTelp && ` (${t.instrTelp})`}</>}
            {t.jam && <><br />Jam kerja: {t.jam}</>}<br />Hari kerja: {t.hari}
          </div>
          <div className="note">Guru pembimbing: {d.guru}{d.instruktur && ` · Instruktur: ${d.instruktur}`}<br />Periode: {d.periode}</div>
        </> : <KeadaanKosong>{d.belum}</KeadaanKosong>}
      </Kartu>}
      {di('beranda', 'absen') && d.hariIni && <Kartu judul={`Hari ini (${tgl(d.hariIni.tanggal)})`}>
        <div className="chips">
          {d.hariIni.chips.map(c => <Pill key={c.label} nada="ok">{c.label} {c.jam}</Pill>)}
          {!d.hariIni.chips.length && <Pill nada="warn">Belum absen</Pill>}
        </div>
        <KelompokTombol>
          <TombolAksi nada="utama" data-act="pkl-absen" disabled={!d.absen.boleh}>
            <span dangerouslySetInnerHTML={{ __html: d.ikonKamera }} /> Absen dengan selfie</TombolAksi>
          <TombolAksi data-act="pkl-new" data-k="jurnal" disabled={!d.jurnalBuka.boleh}>Tulis jurnal</TombolAksi>
        </KelompokTombol>
        {d.absen.alasan && <KeadaanKosong>{d.absen.alasan}</KeadaanKosong>}
        {d.jurnalBuka.alasan && <KeadaanKosong>{d.jurnalBuka.alasan}</KeadaanKosong>}
      </Kartu>}
      {di('absen') && r && <>
        <div className="stats">
          <div className="card"><span className="label">Hadir</span><b className="mono">{r.hadir}</b></div>
          <div className="card"><span className="label">Izin · Sakit</span><b className="mono">{r.izin} · {r.sakit}</b></div>
          <div className="card"><span className="label">Tanpa ket.</span><b className="mono">{r.alpa}</b></div>
        </div>
        {r.mulai && <p className="note">Dihitung sejak {tgl(r.mulai)}{r.selesai && ` sampai ${tgl(r.selesai)}`}.</p>}
        {r.luarPeriode > 0 && <p className="note"><Pill nada="warn">{r.luarPeriode} absen tidak dihitung</Pill> Tanggalnya
          di luar periode PKL{r.mulai && ` (mulai ${tgl(r.mulai)})`}. Bila tanggal mulai keliru, minta guru pembimbing mengubahnya di Penempatan.</p>}
      </>}
      {di('absen') && <Kartu judul="Riwayat absen">
        {d.riwayat.length ? d.riwayat.map(a => <Absen key={a.id} a={a} />) : <KeadaanKosong>Belum ada absen.</KeadaanKosong>}
      </Kartu>}
      {di('jurnal') && <Kartu judul="Jurnal kegiatan" aksi={d.jurnal.length > 0 && <TombolAksi kecil data-act="pkl-pdf-jurnal" data-v={d.idSiswa}>PDF jurnal saya</TombolAksi>}>
        {d.bagian && d.tempat && <KelompokTombol>
          <TombolAksi nada="utama" data-act="pkl-new" data-k="jurnal" disabled={!d.jurnalBuka.boleh}>Tulis jurnal</TombolAksi>
        </KelompokTombol>}
        {d.bagian && d.jurnalBuka.alasan && <KeadaanKosong>{d.jurnalBuka.alasan}</KeadaanKosong>}
        {d.jurnal.length ? d.jurnal.map(j => <Jurnal key={j.id} j={j} />) : <KeadaanKosong>Belum ada jurnal.</KeadaanKosong>}
      </Kartu>}
    </>
  );
}
