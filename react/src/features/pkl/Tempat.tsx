export type BarisTempat = {
  id: string; nama: string; bidang: string; alamat: string; instruktur: string; instrTelp: string; jam: string; hari: string;
  pks: [string, string]; jumlah: string; info: string; fasilitas: string; monitor: string; perluMonitor: boolean;
  koord: boolean; bolehIsi: boolean; isi: string; surat: boolean; aksi: string;
};
export type DataTempat = { tempat: BarisTempat[]; kosong: string };

const Pil = ({ c, t }: { c: string; t: string }) => <span className={'pill ' + c}>{t}</span>;

// Tombol memakai data-act, jadi tetap ditangani penangan klik di pkl.js
export default function Tempat({ tempat, kosong }: DataTempat) {
  if (!tempat.length) return <div className="note">{kosong}</div>;
  return <>{tempat.map(t => (
    <div key={t.id} style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
      <div className="note">
        <b>{t.nama}</b>{t.bidang && ` · ${t.bidang}`}<br />{t.alamat}
        {t.instruktur && <><br />Instruktur: {t.instruktur}{t.instrTelp && ` (${t.instrTelp})`}</>}
        {t.jam && <><br />Jam kerja: {t.jam}</>}
        <br />Hari kerja: {t.hari}
        <br /><Pil c={t.pks[0]} t={t.pks[1]} /> <Pil c="plain" t={t.jumlah} />
      </div>
      <div className="note">
        {t.info}{t.fasilitas && <><br />Fasilitas: {t.fasilitas}</>}
        <br />{t.monitor} {t.perluMonitor && <Pil c="warn" t="Perlu monitoring" />}
        {' · '}{t.koord ? <Pil c="plain" t="Koordinat terisi" /> : <Pil c="warn" t="Koordinat belum diisi: lokasi absen tidak bisa dicek" />}
        {!t.koord && t.bolehIsi && (
          <div className="row" style={{ gap: 6, marginTop: 6 }}>
            <input type="text" autoComplete="off" data-pkkoord={t.id} defaultValue={t.isi} style={{ flex: 1, minWidth: 0 }}
              placeholder="Tempel koordinat atau tautan Google Maps" aria-label={'Koordinat ' + t.nama} />
            <button type="button" className="btn small primary" data-act="pkl-koord-simpan" data-v={t.id}>Simpan</button>
          </div>
        )}
        {t.surat && <><br /><button type="button" className="btn small" data-act="pkl-surat-lihat" data-v={t.id}>Surat perjanjian (PDF)</button></>}
      </div>
      <div dangerouslySetInnerHTML={{ __html: t.aksi }} />
    </div>
  ))}</>;
}
