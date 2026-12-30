import Lipatan from './Lipatan';

export type DataHalaman = {
  tab: 'isi' | 'rekap' | 'selfie';
  selfie: boolean;
  tanpaWali: string;
  isi?: { log: boolean; saring: boolean; daftar: 'baris' | 'saringKosong' | 'pkl' | 'kosong'; rombel: string; selfie: { jumlah: number; memuat: boolean } | null; massal: boolean; bilah: boolean };
  rekap?: { ada: boolean; rombel: string; tanpaSesi: string };
};

// Bingkai halaman Isi absen dan Rekap. Isi tiap wadah ber-id digambar komponen lain lewat abReact.
export default function Halaman({ tab, selfie, tanpaWali, isi, rekap }: DataHalaman) {
  const tabs = [['isi', 'abback', 'Isi absen'], ['rekap', 'abrekap', 'Rekap']];
  if (selfie) tabs.push(['selfie', 'aks-staf', 'Selfie']);
  const act = tab === 'isi' ? 'abjenis' : 'abrj';
  return (
    <>
      <nav className="abtab" aria-label="Bagian Absensi">
        {tabs.map(([k, a, label]) => <button key={k} type="button" data-act={a} aria-current={k === tab ? 'page' : undefined}>{label}</button>)}
      </nav>
      {tanpaWali && (
        <>
          <div className="chips" role="group" aria-label="Jenis absensi">
            <button type="button" data-act={act} data-v="h" aria-pressed="true">Kehadiran</button>
            <button type="button" data-act={act} data-v="p" aria-pressed="false">Praktik</button>
          </div>
          <div className="card"><p className="muted">{tanpaWali}</p></div>
        </>
      )}
      {isi && (
        <>
          <div className="abs-top" id="ab-atas" />
          {isi.saring && <div className="abf" id="ab-saring" role="group" aria-label="Saring daftar" />}
          {isi.log && <div id="ab-log" style={{ display: 'contents' }} />}
          {isi.daftar === 'baris' && <div className="card abl" id="ab-isi" />}
          {isi.daftar === 'saringKosong' && (
            <div className="card abl"><div className="abkosong"><p className="muted">Tidak ada siswa dengan status ini.</p><button type="button" className="btn small" data-act="abf" data-v="all">Tampilkan semua</button></div></div>
          )}
          {isi.daftar === 'pkl' && <div className="card"><p className="muted">Tidak ada siswa PKL pada tanggal ini.</p></div>}
          {isi.daftar === 'kosong' && <div className="card"><p className="muted">Belum ada siswa di {isi.rombel}. Atur anggota rombel di Administrasi Akademik, atau scan barcode siswa untuk pindah ke rombelnya.</p></div>}
          {isi.selfie && (
            <div className="note ab-sf">
              {isi.selfie.jumlah ? `${isi.selfie.jumlah} siswa tercatat dari absen selfie. ` : 'Absen selfie ikut terhitung. '}
              <button type="button" className="link" data-act="absegar">{isi.selfie.memuat ? 'Memuat…' : 'Segarkan'}</button>
            </div>
          )}
          {isi.massal && <div className="row abs-bulk" id="ab-massal" />}
          <div id="ab-kaki" style={{ display: 'contents' }} />
          {isi.bilah && <div className="abbar" id="ab-bilah" role="region" aria-label="Pindai kehadiran" />}
        </>
      )}
      {tab === 'selfie' && <div id="ab-selfie" className="aks-hal" />}
      {rekap && (
        <>
          <div className="card" id="ab-rka" />
          {rekap.ada ? <Lipatan k="rekap-siswa" judul="Rekap per siswa" awal><div className="abl" id="ab-rk" /></Lipatan> : <div className="card"><p className="muted">Belum ada siswa di {rekap.rombel}.</p></div>}
          {rekap.tanpaSesi && <p className="note">Belum ada sesi {rekap.tanpaSesi} pada bulan ini.</p>}
        </>
      )}
      {!tanpaWali && <div id="ab-kelola" style={{ display: 'contents' }} />}
    </>
  );
}
