import TombolAksi from '../../components/ui/TombolAksi';
import { hp, type Dasbor as DataDasbor } from './inti';

const Bar = ({ p, warna }: { p: number; warna?: string }) => (
  <div style={{ height: 8, borderRadius: 99, background: 'var(--line)', overflow: 'hidden' }}>
    <div style={{ height: '100%', width: Math.min(100, p) + '%', background: warna || 'var(--accent)' }} />
  </div>
);
const BATAS_BELUM = 60;

/** Bagian ringkasan dasbor. Pilihan tahun lulus tetap digambar js/alumni.js (satu pintu dropdown bank-pilihan). */
export default function Dasbor({ d }: { d: DataDasbor }) {
  return <>
    <section className="card"><b>Ringkasan</b>
      <p className="note" style={{ margin: '6px 0' }}>{d.n} alumni · tracer terisi {d.sudah} ({d.persenSudah}%)</p><Bar p={d.persenSudah} /></section>
    <section className="card"><b>Status alumni</b>
      {d.status.map((s) => <div key={s.kode} style={{ marginTop: 10 }}>
        <div className="row sb"><span>{s.label}</span><span className="muted">{s.jumlah} · {s.persen}%</span></div><Bar p={s.persen} /></div>)}
      {d.tanpaStatus > 0 && <p className="note">{d.tanpaStatus} alumni belum punya status.</p>}</section>
    <section className="card"><b>Kesesuaian pekerjaan dengan keahlian</b>
      <p className="note" style={{ margin: '6px 0' }}>{d.sesuai.dari
        ? `${d.sesuai.ya} dari ${d.sesuai.dari} alumni yang bekerja/berwirausaha menjawab sesuai (${d.sesuai.persen}%)` : 'Belum ada jawaban.'}</p>
      {d.sesuai.dari > 0 && <Bar p={d.sesuai.persen} warna="var(--ok)" />}</section>
    <section className="card"><b>Rata-rata kualitas pendidikan (skala 1-4)</b>
      {d.aspek.map((x, i) => <div key={x.a} style={{ marginTop: 10 }}>
        <div className="row sb"><span>{i + 1}. {x.a}</span><span className="muted">{x.n ? x.rata.toFixed(2) : '-'}</span></div><Bar p={x.rata * 25} /></div>)}
      <p className="note">1 = belum memenuhi, 4 = melampaui kebutuhan dunia kerja/usaha.</p></section>
    <section className="card"><b>Belum mengisi tracer ({d.belum.length})</b>
      {d.belum.length ? <>
        {d.belum.slice(0, BATAS_BELUM).map((r) => (
          <div key={r.id} className="row sb" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
            <span style={{ minWidth: 0 }}>{r.nama}<br /><small className="muted">{r.prodi || '-'} · {r.tahun || '-'}</small></span>
            {hp(r.hp) ? <TombolAksi kecil data-act="al-wa" data-id={r.id}>WhatsApp</TombolAksi> : <small className="muted">tanpa HP</small>}
          </div>))}
        {d.belum.length > BATAS_BELUM && <p className="note">Menampilkan {BATAS_BELUM} pertama.</p>}
      </> : <p className="note">Semua sudah mengisi.</p>}</section>
  </>;
}
