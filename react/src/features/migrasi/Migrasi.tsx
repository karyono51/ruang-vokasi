import { useState } from 'react';
import Kartu from '../../components/ui/Kartu';
import Pill from '../../components/ui/Pill';
import { ACUAN_UTAMA, ATURAN, ATURAN_URUTAN, CATATAN, GELOMBANG, GERBANG, RENCANA, TAHAP, TANGGAL, TAHAP_ELKPD_ACUAN, MUTU_ELKPD, TARGET_ABSEN, TEKNOLOGI, TUJUAN, VERSI } from './data';
import { SEMUA, TAHAP_ELKPD, TAHAP_PKL, UKURAN } from './ukuran';

export const persen = (ts: number, js: number) => Math.round((ts / (ts + js || 1)) * 100);
const kb = (n: number) => (n / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' KB';
const baris = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 12 } as const;

function Pilihan<T extends string>({ label, isi, aktif, pilih }: { label: string; isi: readonly T[]; aktif: T; pilih: (v: T) => void }) {
  return <div role="group" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${isi.length},1fr)`, gap: 6 }}>
    {isi.map(v => <button key={v} type="button" className={'btn small' + (v === aktif ? ' primary' : '')} aria-pressed={v === aktif} onClick={() => pilih(v)}>{v}</button>)}
  </div>;
}

const Bilah = ({ nilai, label }: { nilai: number; label: string }) =>
  <progress max={100} value={nilai} aria-label={label} style={{ display: 'block', width: '100%', height: 10, marginTop: 6, accentColor: 'var(--accent)' }} />;

function Elkpd() {
  const u = UKURAN.find(x => x.nama === 'LKPD')!;
  const n = persen(u.ts, u.js);
  const beres = TAHAP_ELKPD_ACUAN.filter(t => TAHAP_ELKPD[t.kunci] === 0 && t.diuji).length;
  const mutu = MUTU_ELKPD.filter(m => m.status === 'selesai').length;
  const butir = { marginTop: 12 } as const;
  const kepala = { ...baris, marginTop: 0, alignItems: 'flex-start' } as const;
  const tetap = { whiteSpace: 'nowrap', flexShrink: 0 } as const;
  return <>
    <Kartu judul="Target: E-LKPD React-TS" aksi={<Pill nada="warn">{`v${VERSI}`}</Pill>}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, marginTop: 8 }}>{n}%</div>
      <Bilah nilai={n} label="Porsi TypeScript E-LKPD" />
      <div className="note">Sisa {kb(u.js)} JavaScript. Tahap lulus {beres} dari {TAHAP_ELKPD_ACUAN.length}; mutu terpenuhi {mutu} dari {MUTU_ELKPD.length}.</div>
      <div className="note">Tahap lulus bila sisa 0 KB, uji lolos, dan aman di HP guru serta siswa.</div>
    </Kartu>
    <Kartu judul="Tahap kode E-LKPD">
      {TAHAP_ELKPD_ACUAN.map((t, i) => <div key={t.kunci} style={butir}>
        <div style={kepala}><b>{i + 1}. {t.nama}</b><span style={tetap}><Pill nada={TAHAP_ELKPD[t.kunci] ? 'plain' : t.diuji ? 'ok' : 'warn'}>{TAHAP_ELKPD[t.kunci] ? kb(TAHAP_ELKPD[t.kunci]) : t.diuji ? '✓ Lulus' : 'Uji HP'}</Pill></span></div>
        <div className="note" style={{ marginTop: 2 }}>{t.bila}</div>
      </div>)}
    </Kartu>
    <Kartu judul="Mutu E-LKPD">
      {MUTU_ELKPD.map(m => <div key={m.nama} style={butir}>
        <div style={kepala}><b>{m.nama}</b><span style={tetap}><Pill nada={m.status === 'selesai' ? 'ok' : m.status === 'sebagian' ? 'warn' : 'plain'}>{m.status === 'selesai' ? '✓ Selesai' : m.status === 'sebagian' ? 'Sebagian' : 'Belum'}</Pill></span></div>
        <div className="note" style={{ marginTop: 2 }}>{m.bila}</div>
      </div>)}
    </Kartu>
  </>;
}

function Progres() {
  const pkl = UKURAN.find(x => x.nama === 'PKL')!;
  const nilai = persen(pkl.ts, pkl.js);
  const absen = UKURAN.find(x => x.nama === 'Absen selfie')!;
  const porsi = persen(absen.ts, absen.js);
  const sisa = RENCANA.filter(r => TAHAP_PKL[r.kunci] > 0);
  const lanjut = sisa[0];
  return <div className="stack">
    <Elkpd />
    <Kartu judul="Target: Absen selfie 100% React-TS" aksi={<Pill nada={absen.js ? 'warn' : 'ok'}>{`v${VERSI}`}</Pill>}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, marginTop: 8 }}>{porsi}%</div>
      <Bilah nilai={porsi} label="Porsi TypeScript Absen selfie" />
      <div className="note">Sisa {kb(absen.js)} JavaScript (absen selfie dan menu Absensi).</div>
    </Kartu>
    <Kartu judul="Target: PKL 100% React-TS" aksi={<Pill nada={pkl.js ? 'warn' : 'ok'}>{`v${VERSI}`}</Pill>}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, marginTop: 8 }}>{nilai}%</div>
      <Bilah nilai={nilai} label="Porsi TypeScript PKL" />
      <div className="note">{pkl.js ? `Sisa ${kb(pkl.js)} JavaScript dalam ${sisa.length} tahap.` : 'Tidak ada JavaScript tersisa.'} Diukur dari ukuran kode per {TANGGAL}, bukan jumlah baris.</div>
    </Kartu>
    {lanjut && <Kartu judul={'Berikutnya: ' + lanjut.nama} nada="warn">
      <div className="note">Isinya {kb(TAHAP_PKL[lanjut.kunci])} JavaScript. Cek di HP sesudahnya: {lanjut.uji}</div>
    </Kartu>}
    <Kartu judul="Acuan target: Absensi Selfie">
      {TARGET_ABSEN.map((t, i) => <div key={t.nama} style={baris}>
        <span>{i + 1}. {t.nama}</span>
        <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><Pill nada={t.status === 'selesai' ? 'ok' : 'plain'}>{t.status === 'selesai' ? '✓ Selesai' : t.status === 'jalan' ? 'Berjalan' : 'Belum'}</Pill></span>
      </div>)}
    </Kartu>
    <Kartu judul={`Seluruh aplikasi: ${persen(SEMUA.ts, SEMUA.js)}%`}>
      {UKURAN.map(x => <div key={x.nama} style={{ marginTop: 12 }}>
        <div style={{ ...baris, marginTop: 0 }}><span>{x.nama}</span><b>{persen(x.ts, x.js)}%</b></div>
        <Bilah nilai={persen(x.ts, x.js)} label={'Porsi TS ' + x.nama} />
        <div className="note" style={{ marginTop: 2 }}>Sisa JS {kb(x.js)}</div>
      </div>)}
    </Kartu>
  </div>;
}

function Riwayat() {
  const [semua, setSemua] = useState(false);
  return <div className="stack">
    {(semua ? CATATAN : CATATAN.slice(0, 6)).map(c => {
      const m = /^(Versi [^:]+):\s*(.*)$/.exec(c);
      const aman = /Sudah diuji di HP|sudah diuji di HP/.test(c), belum = /Belum dicoba di HP/.test(c);
      return <Kartu key={c} judul={m ? m[1] : 'Catatan'} aksi={(aman || belum) && <Pill nada={belum ? 'warn' : 'ok'}>{belum ? 'Belum diuji HP' : 'Diuji HP'}</Pill>}>
        <div className="note">{(m ? m[2]! : c).replace(/\s*(Sudah diuji di HP( dan aman)?|Belum dicoba di HP)\./g, '')}</div>
      </Kartu>;
    })}
    <button type="button" className="btn" aria-expanded={semua} onClick={() => setSemua(!semua)}>{semua ? 'Ringkas' : `Tampilkan semua (${CATATAN.length})`}</button>
  </div>;
}

function Acuan() {
  return <div className="stack">
    <Kartu judul="Tujuan"><div className="note">{TUJUAN}</div></Kartu>
    <Kartu judul="Teknologi sasaran">
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {TEKNOLOGI.map(([n, ada]) => <Pill key={n} nada={ada ? 'ok' : 'plain'}>{ada ? '✓ ' : ''}{n}</Pill>)}
      </div>
      <div className="note">Bertanda ✓ sudah dipakai. Lainnya ditambah hanya bila benar-benar perlu.</div>
    </Kartu>
    <Kartu judul="Tahapan"><ol className="note">{TAHAP.map(x => <li key={x}>{x}</li>)}</ol></Kartu>
    {ATURAN.map(a => <Kartu key={a.judul} judul={a.judul}><details><summary className="note">Lihat rincian</summary><ul className="note">{a.butir.map(x => <li key={x}>{x}</li>)}</ul></details></Kartu>)}
  </div>;
}

function Rencana() {
  return <div className="stack">
    <Kartu judul="Acuan utama migrasi" nada="warn"><div className="note">{ACUAN_UTAMA} {ATURAN_URUTAN}</div></Kartu>
    {GELOMBANG.map((g, i) => {
      const isi = UKURAN.filter(u => g.modul?.includes(u.nama));
      const n = isi.length ? persen(isi.reduce((a, u) => a + u.ts, 0), isi.reduce((a, u) => a + u.js, 0)) : null;
      return <Kartu key={g.fokus} judul={`${i}. ${g.fokus}`} aksi={<Pill nada={g.status === 'Selesai' || n === 100 ? 'ok' : g.status === 'Belum' || (n === 0 && !g.berjalan) ? 'plain' : 'warn'}>{n === null ? g.status : g.berjalan ? `Berjalan · ${n}% TS` : `${n}% TS`}</Pill>}>
        <div className="note">{g.prioritas}{g.modul && g.modul.length > 1 ? ' · ' + g.modul.join(', ') : ''}. Lulus bila: {g.keluar}</div>
      </Kartu>;
    })}
    <Kartu judul="Gerbang sebelum rilis">
      <ul className="note">{GERBANG.map(x => <li key={x}>{x}</li>)}</ul>
      <div className="note">Cek cepat: node tools/migration-safety-gate.mjs (tambah --full untuk uji lengkap).</div>
    </Kartu>
  </div>;
}

const TAB = ['Rencana', 'Progres', 'Riwayat', 'Acuan'] as const;
export default function Migrasi() {
  const [tab, setTab] = useState<(typeof TAB)[number]>(TAB[0]);
  return <div className="stack">
    <Pilihan label="Bagian" isi={TAB} aktif={tab} pilih={setTab} />
    {tab === 'Progres' ? <Progres /> : tab === 'Rencana' ? <Rencana /> : tab === 'Riwayat' ? <Riwayat /> : <Acuan />}
  </div>;
}
