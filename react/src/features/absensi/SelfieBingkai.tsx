import Lipatan from './Lipatan';
import { KartuArsip, KartuGanda, type DataArsip, type DataGanda } from './SelfieKartu';

export type DataBingkaiSelfie = {
  segar: boolean;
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

export function SelfieBingkai({ segar, info, isi, atur, link, ganda, arsip }: DataBingkaiSelfie) {
  return (
    <>
      <div className="aks-badan">
        <div className="note ab-sf" role="status">
          {info} <button type="button" className="link aks-lnk" data-act="aks-segar" disabled={segar}>{segar ? 'Memuat…' : 'Segarkan'}</button>
        </div>
        {isi === 'tanpaRombel' && <div className="card"><p className="muted">Belum ada rombel. Buat rombel dan anggotanya di Administrasi Akademik (menu Kelas) terlebih dahulu.</p></div>}
        {isi === 'belumAktif' && <div className="card"><div className="row sb"><b>Pengaturan</b><span className="pill plain">Belum aktif</span></div>{slot('aks-pg')}</div>}
        {isi === 'aktif' && (
          <>
            {slot('aks-pr')}
            <Lipatan k="harian" judul="Absen harian" awal>{slot('aks-kh')}<div className="abl" id="aks-hr" /></Lipatan>
            <Lipatan k="bulanan" judul="Rekap bulanan">{slot('aks-kb')}<div className="abl" id="aks-rk" /></Lipatan>
            {ganda && <KartuGanda {...ganda} />}
            {arsip && <KartuArsip {...arsip} />}
            <Lipat kunci="set" judul="Pengaturan" ringkas={atur.ringkas} buka={atur.buka} id="aks-pg" />
            <Lipat kunci="link" judul="Link report orangtua/wali" ringkas={link.jumlah + ' link'} buka={link.buka} id="aks-lk" />
          </>
        )}
      </div>
    </>
  );
}
