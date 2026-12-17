import { KeadaanKosong } from '../../components/ui/Keadaan';
import Pill, { nadaPill } from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';

// Beranda PKL: pusat komunikasi pembimbing dan siswa. Data disiapkan js/pkl-beranda.js; semua tombol memakai data-act dan ditangani di pkl.js / pkl-beranda.js.
export type Pesan = { id: string; judul: string; isi: string; dari: string; tanggal: string; penting: boolean; baru: boolean };
export type Kontak = { label: string; nama: string; wa: string; tel: string };
export type Templat = { label: string; href: string };
export type DataBerandaSiswa = {
  peran: 'siswa'; ditempatkan: boolean; ringkas: string; kontak: Kontak[]; templat: Templat[]; pesan: Pesan[]; baru: number;
  catatan: { tanggal: string; cat: string; dari: string }[];
};
export type BarisStaf = { sid: string; nama: string; kelas: string; tempat: string; status: string; tone: string; jurnal: string; menunggu: number };
export type Perhatian = { kunci: string; teks: string; tab?: string; item?: { id?: string; sid?: string; nama: string; ket: string }[] };
export type PesanTerkirim = { grup: string; judul: string; untuk: string; tanggal: string; penting: boolean; jml: number };
export type DataBerandaStaf = {
  peran: 'staf'; tanggal: string; boleh: boolean; hp: string;
  ringkas: { siswa: number; hadir: number; belum: number; menunggu: number; kendala: number };
  perhatian: Perhatian[]; baris: BarisStaf[]; sisa: number; terkirim: PesanTerkirim[]; kosong: string;
};
export type DataBeranda = DataBerandaSiswa | DataBerandaStaf;

const garis = { padding: '6px 0', borderTop: '1px solid var(--line)' } as const;
const aman = (u: string) => (/^https:\/\/wa\.me\//.test(u) ? u : undefined);

function PesanKartu({ p }: { p: Pesan }) {
  return (
    <div className={'pk-bd-msg' + (p.penting ? ' penting' : '') + (p.baru ? ' baru' : '')}>
      <b>{p.judul} {p.baru && <Pill nada="ok">Baru</Pill>} {p.penting && <Pill nada="warn">Penting</Pill>}</b>
      <div style={{ whiteSpace: 'pre-wrap' }}>{p.isi}</div>
      <div className="note">{p.dari} · {p.tanggal}</div>
    </div>
  );
}

function Siswa(d: DataBerandaSiswa) {
  return (
    <div className="card" id="pk-bd-siswa">
      <b>Beranda PKL{d.baru > 0 && <> <Pill nada="ok">{d.baru} pesan baru</Pill></>}</b>
      {d.ringkas && <div className="note">{d.ringkas}</div>}
      <div style={garis}><b>Pesan dari pembimbing</b>
        {d.pesan.length ? d.pesan.map(p => <PesanKartu key={p.id} p={p} />) : <KeadaanKosong>Belum ada pesan dari pembimbing.</KeadaanKosong>}
      </div>
      {d.catatan.length > 0 && <div style={garis}><b>Catatan terbaru di jurnal</b>
        {d.catatan.map((c, i) => <div key={i} className="note"><b>{c.tanggal}</b>{c.dari && ` · ${c.dari}`}<br />{c.cat}</div>)}
      </div>}
      {d.ditempatkan && <div style={garis}><b>Hubungi</b>
        {d.kontak.map(k => (
          <div key={k.label} className="note">{k.label}: <b>{k.nama}</b>{' '}
            {k.wa && <a className="btn small" href={aman('https://wa.me/' + k.wa)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{' '}
            {k.tel && <a className="btn small" href={'tel:' + k.tel}>Telepon</a>}
            {!k.wa && !k.tel && <span className="note">kontak belum tersedia</span>}
          </div>
        ))}
        <div className="note">Kirim kabar ke pembimbing (WhatsApp, teks sudah disiapkan):</div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {d.templat.map(t => <a key={t.label} className="btn small" href={aman(t.href)} target="_blank" rel="noopener noreferrer">{t.label}</a>)}
        </div>
        <div className="note">Kendala atau pertanyaan yang tidak mendesak: tulis di kolom <i>Kendala / pertanyaan</i> pada jurnal, pembimbing akan menjawabnya sebagai catatan jurnal.</div>
      </div>}
    </div>
  );
}

function Staf(d: DataBerandaStaf) {
  const r = d.ringkas;
  return (
    <>
      <div className="card" id="pk-bd-staf"><b>Beranda PKL · {d.tanggal}</b>
        <div className="chips" style={{ gap: 6 }}>
          <Pill nada="dasar">{r.siswa} siswa</Pill><Pill nada="ok">{r.hadir} hadir</Pill>
          {r.belum > 0 && <Pill nada="warn">{r.belum} belum absen</Pill>}
          {r.menunggu > 0 && <Pill nada="warn">{r.menunggu} jurnal menunggu</Pill>}
          {r.kendala > 0 && <Pill nada="warn">{r.kendala} kendala siswa</Pill>}
        </div>
        {d.boleh && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <TombolAksi nada="utama" data-act="pkl-pesan-baru">Tulis pesan ke siswa</TombolAksi>
        </div>}
        <label className="f">Nomor WhatsApp saya (disimpan di perangkat ini, ikut pada pesan agar siswa bisa menghubungi)
          <input data-pkbhp inputMode="tel" placeholder="mis. 081234567890" defaultValue={d.hp} />
        </label>
      </div>
      {d.perhatian.length > 0 && <div className="card"><b>Perlu perhatian</b>
        {d.perhatian.map(p => (
          <div key={p.kunci} style={garis}>
            <div className="note"><b>{p.teks}</b>{' '}{p.tab && <TombolAksi kecil data-act="pkl-tab" data-v={p.tab}>Buka</TombolAksi>}</div>
            {p.item?.map((it, i) => (
              <div key={(it.id || it.sid || '') + i} className="note">{it.nama}{it.ket && ` · ${it.ket}`}{' '}
                {it.id && <TombolAksi kecil data-act="pkl-edit" data-k="jurnalcat" data-v={it.id}>Jawab</TombolAksi>}
                {!it.id && it.sid && d.boleh && <TombolAksi kecil data-act="pkl-pesan-siswa" data-v={it.sid}>Kirim pesan</TombolAksi>}
              </div>
            ))}
          </div>
        ))}
      </div>}
      <div className="card"><b>Siswa hari ini</b>
        {d.baris.length ? d.baris.map(b => (
          <div key={b.sid} style={garis}>
            <div className="note"><b>{b.nama}</b> · {b.kelas} · {b.tempat}<br />
              <Pill nada={nadaPill(b.tone)}>{b.status}</Pill>{b.jurnal && <> <Pill nada="dasar">{b.jurnal}</Pill></>}
              {b.menunggu > 0 && <> <Pill nada="warn">{b.menunggu} jurnal menunggu catatan</Pill></>}
            </div>
            {d.boleh && <TombolAksi kecil data-act="pkl-pesan-siswa" data-v={b.sid}>Kirim pesan</TombolAksi>}
          </div>
        )) : <KeadaanKosong>{d.kosong}</KeadaanKosong>}
        {d.sisa > 0 && <div className="note">Dan {d.sisa} siswa lainnya (gunakan tab Absensi atau Rekap).</div>}
      </div>
      {d.terkirim.length > 0 && <div className="card"><b>Pesan terkirim</b>
        {d.terkirim.map(t => (
          <div key={t.grup} style={garis}>
            <div className="note"><b>{t.judul}</b> {t.penting && <Pill nada="warn">Penting</Pill>}<br />{t.untuk} · {t.jml} siswa · {t.tanggal}</div>
            {d.boleh && <TombolAksi kecil nada="bahaya" data-act="pkl-pesan-hapus" data-v={t.grup}>Hapus</TombolAksi>}
          </div>
        ))}
      </div>}
    </>
  );
}

export default function Beranda(d: DataBeranda) {
  return d.peran === 'siswa' ? <Siswa {...d} /> : <Staf {...d} />;
}
