import { memo } from 'react';
import BarisDaftar from '../../components/ui/BarisDaftar';
import { samaProps } from '../../components/ui/bandingkan';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import Kartu from '../../components/ui/Kartu';
import KelompokTombol from '../../components/ui/KelompokTombol';
import Pill, { nadaPill } from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';

// Beranda PKL: pusat komunikasi pembimbing dan siswa. Data disiapkan js/pkl-beranda.js; semua tombol memakai data-act dan ditangani di pkl.js / pkl-beranda.js.
export type Pesan = { id: string; judul: string; isi: string; dari: string; tanggal: string; penting: boolean; baru: boolean };
export type DataBerandaSiswa = {
  peran: 'siswa'; ditempatkan: boolean; ringkas: string; pesan: Pesan[]; baru: number;
  catatan: { tanggal: string; cat: string; dari: string }[];
};
export type BarisStaf = { sid: string; nama: string; kelas: string; tempat: string; status: string; tone: string; jurnal: string; menunggu: number };
export type ItemPerhatian = { id?: string; sid?: string; nama: string; ket: string };
export type Perhatian = { kunci: string; teks: string; tab?: string; item?: ItemPerhatian[] };
export type PesanTerkirim = { grup: string; judul: string; untuk: string; tanggal: string; penting: boolean; jml: number };
export type DataBerandaStaf = {
  peran: 'staf'; tanggal: string; boleh: boolean;
  ringkas: { siswa: number; hadir: number; belum: number; menunggu: number; kendala: number };
  perhatian: Perhatian[]; baris: BarisStaf[]; sisa: number; terkirim: PesanTerkirim[]; kosong: string;
};
export type DataBeranda = DataBerandaSiswa | DataBerandaStaf;

// Butir daftar dibungkus memo dengan pembanding isi (samaProps): js/pkl.js menyusun objek baru di tiap gambar ulang,
// jadi tanpa pembanding ini memo tidak pernah menghemat apa pun.
const PesanKartu = memo(function PesanKartu({ p }: { p: Pesan }) {
  return (
    <div className={'pk-bd-msg' + (p.penting ? ' penting' : '') + (p.baru ? ' baru' : '')}>
      <b>{p.judul} {p.baru && <Pill nada="ok">Baru</Pill>} {p.penting && <Pill nada="warn">Penting</Pill>}</b>
      <div style={{ whiteSpace: 'pre-wrap' }}>{p.isi}</div>
      <div className="note">{p.dari} · {p.tanggal}</div>
    </div>
  );
}, samaProps);

const BarisSiswaHariIni = memo(function BarisSiswaHariIni({ b, boleh }: { b: BarisStaf; boleh: boolean }) {
  return (
    <BarisDaftar>
      <div className="note"><b>{b.nama}</b> · {b.kelas} · {b.tempat}<br />
        <Pill nada={nadaPill(b.tone)}>{b.status}</Pill>{b.jurnal && <> <Pill nada="dasar">{b.jurnal}</Pill></>}
        {b.menunggu > 0 && <> <Pill nada="warn">{b.menunggu} jurnal menunggu catatan</Pill></>}
      </div>
      {boleh && <TombolAksi kecil data-act="pkl-pesan-siswa" data-v={b.sid}>Kirim pesan</TombolAksi>}
    </BarisDaftar>
  );
}, samaProps);

const BlokPerhatian = memo(function BlokPerhatian({ p, boleh }: { p: Perhatian; boleh: boolean }) {
  return (
    <BarisDaftar>
      <div className="note"><b>{p.teks}</b>{' '}{p.tab && <TombolAksi kecil data-act="pkl-tab" data-v={p.tab}>Buka</TombolAksi>}</div>
      {p.item?.map((it, i) => (
        <div key={(it.id || it.sid || '') + i} className="note">{it.nama}{it.ket && ` · ${it.ket}`}{' '}
          {it.id && <TombolAksi kecil data-act="pkl-edit" data-k="jurnalcat" data-v={it.id}>Jawab</TombolAksi>}
          {!it.id && it.sid && boleh && <TombolAksi kecil data-act="pkl-pesan-siswa" data-v={it.sid}>Kirim pesan</TombolAksi>}
        </div>
      ))}
    </BarisDaftar>
  );
}, (a, b) => a.boleh === b.boleh && a.p.kunci === b.p.kunci && a.p.teks === b.p.teks && a.p.tab === b.p.tab
  && (a.p.item?.length ?? 0) === (b.p.item?.length ?? 0) && (a.p.item ?? []).every((x, i) => samaProps(x, b.p.item![i])));

const PesanTerkirimBaris = memo(function PesanTerkirimBaris({ t, boleh }: { t: PesanTerkirim; boleh: boolean }) {
  return (
    <BarisDaftar>
      <div className="note"><b>{t.judul}</b> {t.penting && <Pill nada="warn">Penting</Pill>}<br />{t.untuk} · {t.jml} siswa · {t.tanggal}</div>
      {boleh && <TombolAksi kecil nada="bahaya" data-act="pkl-pesan-hapus" data-v={t.grup}>Hapus</TombolAksi>}
    </BarisDaftar>
  );
}, samaProps);

function Siswa(d: DataBerandaSiswa) {
  return (
    <Kartu id="pk-bd-siswa" judul={<>Beranda PKL{d.baru > 0 && <> <Pill nada="ok">{d.baru} pesan baru</Pill></>}</>}>
      {d.ringkas && <div className="note">{d.ringkas}</div>}
      <BarisDaftar><b>Pesan dari pembimbing</b>
        {d.pesan.length ? d.pesan.map(p => <PesanKartu key={p.id} p={p} />) : <KeadaanKosong>Belum ada pesan dari pembimbing.</KeadaanKosong>}
      </BarisDaftar>
      {d.catatan.length > 0 && <BarisDaftar><b>Catatan terbaru di jurnal</b>
        {d.catatan.map(c => <div key={c.tanggal + c.cat} className="note"><b>{c.tanggal}</b>{c.dari && ` · ${c.dari}`}<br />{c.cat}</div>)}
      </BarisDaftar>}
    </Kartu>
  );
}

function Staf(d: DataBerandaStaf) {
  const r = d.ringkas;
  return (
    <>
      <Kartu id="pk-bd-staf" judul={<>Beranda PKL · {d.tanggal}</>}>
        <div className="chips">
          <Pill nada="dasar">{r.siswa} siswa</Pill><Pill nada="ok">{r.hadir} hadir</Pill>
          {r.belum > 0 && <Pill nada="warn">{r.belum} belum absen</Pill>}
          {r.menunggu > 0 && <Pill nada="warn">{r.menunggu} jurnal menunggu</Pill>}
          {r.kendala > 0 && <Pill nada="warn">{r.kendala} kendala siswa</Pill>}
        </div>
        {d.boleh && <KelompokTombol><TombolAksi nada="utama" data-act="pkl-pesan-baru">Tulis pesan ke siswa</TombolAksi></KelompokTombol>}
      </Kartu>
      {d.perhatian.length > 0 && <Kartu nada="warn" judul="Perlu perhatian">
        {d.perhatian.map(p => <BlokPerhatian key={p.kunci} p={p} boleh={d.boleh} />)}
      </Kartu>}
      <Kartu judul="Siswa hari ini">
        {d.baris.length ? d.baris.map(b => <BarisSiswaHariIni key={b.sid} b={b} boleh={d.boleh} />) : <KeadaanKosong>{d.kosong}</KeadaanKosong>}
        {d.sisa > 0 && <div className="note">Dan {d.sisa} siswa lainnya (gunakan tab Absensi atau Rekap).</div>}
      </Kartu>
      {d.terkirim.length > 0 && <Kartu judul="Pesan terkirim">
        {d.terkirim.map(t => <PesanTerkirimBaris key={t.grup} t={t} boleh={d.boleh} />)}
      </Kartu>}
    </>
  );
}

export default function Beranda(d: DataBeranda) {
  return d.peran === 'siswa' ? <Siswa {...d} /> : <Staf {...d} />;
}
