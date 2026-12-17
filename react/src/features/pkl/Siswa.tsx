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
export type DataSiswa = {
  idSiswa: string; ikonKamera: string;
  tempat: TempatInfo | null; guru: string; instruktur: string; periode: string; belum: string;
  hariIni: { tanggal: string; chips: { label: string; jam: string }[] } | null;
  absen: { boleh: boolean; alasan: string }; jurnalBuka: { boleh: boolean; alasan: string };
  rekap: RekapSiswa | null; riwayat: BarisAbsenSiswa[]; jurnal: BarisJurnalSiswa[];
};

const garis = { padding: '6px 0', borderTop: '1px solid var(--line)' } as const;

function Thumb({ id, foto, ada, alt }: { id: string; foto: string; ada: boolean; alt: string }) {
  if (foto) return <img className="pk-th" data-act="pkl-zoom" data-v={id} src={foto} alt={alt} />;
  return ada ? <div className="pk-th pk-kosong">foto</div> : null;
}

function Absen({ a }: { a: BarisAbsenSiswa }) {
  return (
    <div className="pk-row" style={garis}>
      <Thumb id={a.id} foto={a.foto} ada={a.fotoAda} alt={`Selfie ${a.nama}`} />
      <div className="note" style={{ flex: 1 }}>
        <b>{a.tipe}</b> · {a.tanggal} {a.jam}{' '}
        {a.lokasi && <span className={'pill ' + a.lokasi[0]}>{a.lokasi[1]}</span>}
        {a.cat && <><br />{a.cat}</>}
        {a.uji && <><br /><span className="pill warn">Data uji coba admin, tidak dihitung</span></>}
        {a.luarPeriode && !a.uji && <><br /><span className="pill warn">Di luar periode PKL, tidak dihitung</span></>}
        {!a.terkirim && <><br /><span className="pill warn">Belum terkirim</span></>}
      </div>
    </div>
  );
}

function Jurnal({ j }: { j: BarisJurnalSiswa }) {
  return (
    <div style={garis}>
      <div className="pk-row">
        <Thumb id={j.id} foto={j.foto} ada={j.fotoAda} alt="Foto" />
        <div className="note" style={{ flex: 1 }}>
          <b>{j.tanggal}</b> · {j.unit}<br />{j.uraian}
          {j.kendala && <><br /><i>Pertanyaan saya: {j.kendala}</i></>}
          {j.cat && <><br /><i>Catatan: {j.cat}</i></>}
          {j.diketahui && <><br /><span className="pill ok">Diketahui: {j.diketahui}</span></>}
          {!j.terkirim && <> <span className="pill warn">Belum terkirim</span></>}
        </div>
      </div>
      {j.bolehUbah && <div className="row" style={{ gap: 6 }}>
        <button type="button" className="btn small" data-act="pkl-edit" data-k="jurnal" data-v={j.id}>Ubah</button>
      </div>}
    </div>
  );
}

export default function Siswa(d: DataSiswa) {
  const t = d.tempat, r = d.rekap;
  return (
    <>
      <div className="card"><b>Penempatan saya</b>
        {t ? <>
          <div className="note">
            <b>{t.nama}</b>{t.bidang && ` · ${t.bidang}`}<br />{t.alamat}
            {t.instruktur && <><br />Instruktur: {t.instruktur}{t.instrTelp && ` (${t.instrTelp})`}</>}
            {t.jam && <><br />Jam kerja: {t.jam}</>}<br />Hari kerja: {t.hari}
          </div>
          <div className="note">Guru pembimbing: {d.guru}{d.instruktur && ` · Instruktur: ${d.instruktur}`}<br />Periode: {d.periode}</div>
        </> : <div className="note">{d.belum}</div>}
      </div>
      {d.hariIni && <div className="card"><b>Hari ini ({d.hariIni.tanggal})</b>
        <div className="chips" style={{ gap: 6 }}>
          {d.hariIni.chips.map(c => <span key={c.label} className="pill ok">{c.label} {c.jam}</span>)}
          {!d.hariIni.chips.length && <span className="pill warn">Belum absen</span>}
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn primary" data-act="pkl-absen" disabled={!d.absen.boleh}>
            <span dangerouslySetInnerHTML={{ __html: d.ikonKamera }} /> Absen dengan selfie</button>
          <button type="button" className="btn" data-act="pkl-new" data-k="jurnal" disabled={!d.jurnalBuka.boleh}>Tulis jurnal</button>
        </div>
        {d.absen.alasan && <div className="note">{d.absen.alasan}</div>}
        {d.jurnalBuka.alasan && <div className="note">{d.jurnalBuka.alasan}</div>}
      </div>}
      {r && <>
        <div className="stats">
          <div className="card"><span className="label">Hadir</span><b className="mono">{r.hadir}</b></div>
          <div className="card"><span className="label">Izin · Sakit</span><b className="mono">{r.izin} · {r.sakit}</b></div>
          <div className="card"><span className="label">Tanpa ket.</span><b className="mono">{r.alpa}</b></div>
        </div>
        {r.mulai && <p className="note">Dihitung sejak {r.mulai}{r.selesai && ` sampai ${r.selesai}`}.</p>}
        {r.luarPeriode > 0 && <p className="note"><span className="pill warn">{r.luarPeriode} absen tidak dihitung</span> Tanggalnya
          di luar periode PKL{r.mulai && ` (mulai ${r.mulai})`}. Bila tanggal mulai keliru, minta guru pembimbing mengubahnya di Penempatan.</p>}
      </>}
      <div className="card"><b>Riwayat absen</b>
        {d.riwayat.length ? d.riwayat.map(a => <Absen key={a.id} a={a} />) : <div className="note">Belum ada absen.</div>}
      </div>
      <div className="card"><b>Jurnal kegiatan</b>
        {d.jurnal.length > 0 && <div className="row">
          <button type="button" className="btn small" data-act="pkl-pdf-jurnal" data-v={d.idSiswa}>PDF jurnal saya</button></div>}
        {d.jurnal.length ? d.jurnal.map(j => <Jurnal key={j.id} j={j} />) : <div className="note">Belum ada jurnal.</div>}
      </div>
    </>
  );
}
