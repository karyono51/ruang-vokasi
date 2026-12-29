import { KartuArsip, KartuGanda, type DataArsip, type DataGanda } from './SelfieKartu';

export type DataBingkaiSelfie = {
  segar: boolean;
  tab: boolean;
  info: string;
  isi: 'tanpaRombel' | 'belumAktif' | 'aktif';
  atur: { ringkas: string; buka: boolean };
  link: { jumlah: number; buka: boolean };
  ganda: DataGanda | null;
  arsip: DataArsip | null;
};

function Lipat({ kunci, judul, ringkas, buka, id }: { kunci: string; judul: string; ringkas: string; buka: boolean; id: string }) {
  return (
    <div className="card">
      <button type="button" className="aks-lh" data-act="aks-lipat" data-v={kunci} aria-expanded={buka}>
        <b>{judul}</b><span className="note">{ringkas}</span><span className="aks-ch" aria-hidden="true">{buka ? '▴' : '▾'}</span>
      </button>
      {buka && <div className="aks-lb"><div id={id} style={{ display: 'contents' }} /></div>}
    </div>
  );
}

const slot = (id: string) => <div id={id} style={{ display: 'contents' }} />;

export function SelfieBingkai({ segar, tab, info, isi, atur, link, ganda, arsip }: DataBingkaiSelfie) {
  return (
    <>
      <div className="aks-bar">
        <b>Absen selfie kelas</b>
        <span className="aks-bt">
          <button type="button" className="btn small" data-act="aks-segar" disabled={segar}>{segar ? 'Memuat…' : 'Segarkan'}</button>
          <button type="button" className="btn small" data-act="aks-tutup">Tutup</button>
        </span>
      </div>
      {tab && (
        <div className="aks-tabw">
          <nav className="abtab" aria-label="Bagian Absensi">
            <button type="button" data-act="abback">Isi absen</button>
            <button type="button" data-act="abrekap">Rekap</button>
            <button type="button" data-act="aks-staf" aria-current="page">Selfie</button>
          </nav>
        </div>
      )}
      <div className="aks-body">
        <div className="note" role="status">{info}</div>
        {isi === 'tanpaRombel' && <div className="card"><p className="muted">Belum ada rombel. Buat rombel dan anggotanya di Administrasi Akademik (menu Kelas) terlebih dahulu.</p></div>}
        {isi === 'belumAktif' && <div className="card"><div className="row sb"><b>Pengaturan</b><span className="pill plain">Belum aktif</span></div>{slot('aks-pg')}</div>}
        {isi === 'aktif' && (
          <>
            <Lipat kunci="set" judul="Pengaturan" ringkas={atur.ringkas} buka={atur.buka} id="aks-pg" />
            {slot('aks-pr')}
            <div className="card">{slot('aks-kh')}<div className="aks-tab" id="aks-st" />{slot('aks-hr')}{slot('aks-bl')}</div>
            <div className="card">{slot('aks-kb')}<div className="aks-tab" id="aks-rk" /></div>
            {ganda && <KartuGanda {...ganda} />}
            {arsip && <KartuArsip {...arsip} />}
            <Lipat kunci="link" judul="Link report orangtua/wali" ringkas={link.jumlah + ' link'} buka={link.buka} id="aks-lk" />
          </>
        )}
      </div>
    </>
  );
}
