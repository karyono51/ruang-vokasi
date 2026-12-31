export type DataGanda = {
  buka: boolean;
  ringkas: string;
  kelompok: { key: string; nama: string; info: string; baris: { id: string; teks: string; foto: boolean; src: string; tetap: boolean }[] }[];
  lebih: number;
  jumlah: number; // catatan yang akan dihapus
  sibuk: boolean;
  hasil: string;
};
export type DataArsip = { buka: boolean; status: string };

function Kepala({ k, judul, ringkas, buka }: { k: string; judul: string; ringkas: string; buka: boolean }) {
  return (
    <button type="button" className="aks-lh" data-act="aks-lipat" data-v={k} aria-expanded={buka}>
      <b>{judul}</b><span className="note">{ringkas}</span><span className="aks-ch" aria-hidden="true">{buka ? '▴' : '▾'}</span>
    </button>
  );
}

export function KartuGanda(d: DataGanda) {
  return (
    <div className="card">
      <Kepala k="ganda" judul="Catatan ganda" ringkas={d.ringkas} buka={d.buka} />
      {d.buka && (
        <div className="aks-lb">
          <div className="note">Siswa, tanggal, dan jenis yang sama tercatat lebih dari sekali. Satu catatan dipertahankan per kelompok (bawaan: yang paling awal); ketuk <b>Pertahankan ini</b> untuk memilih yang lain. Foto selfie catatan yang dibuang ikut dihapus dari Drive.</div>
          {d.kelompok.map((g) => (
            <div className="aks-g" key={g.key}>
              <b>{g.nama}</b>
              <div className="note">{g.info}</div>
              {g.baris.map((x) => (
                <div className="aks-gr" key={x.id}>
                  {x.foto && <img className="aks-th" data-aksimg={x.id} data-act="aks-zoom" data-v={x.id} src={x.src || undefined} alt={'Selfie ' + g.nama} />}
                  <span className="grow">{x.teks}</span>
                  {x.tetap ? <span className="pill ok">Dipertahankan</span> : (
                    <>
                      <span className="pill bad">Akan dihapus</span>
                      <button type="button" className="btn small" data-act="aks-gkeep" data-v={x.id}>Pertahankan ini</button>
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}
          {d.lebih > 0 && <div className="note">Menampilkan 30 kelompok pertama; sisanya ikut terhapus bila diteruskan ({d.lebih} kelompok lagi).</div>}
          {d.kelompok.length > 0 && (
            <button type="button" className="btn danger" data-act="aks-ghapus" disabled={d.sibuk}>{d.sibuk ? 'Menghapus…' : `Hapus ${d.jumlah} catatan ganda`}</button>
          )}
          {d.hasil && <div className="note" role="status">{d.hasil}</div>}
        </div>
      )}
    </div>
  );
}

export function KartuArsip(d: DataArsip) {
  return (
    <div className="card">
      <Kepala k="arsip" judul="Arsip mingguan" ringkas="dipindah ke Backup dan arsip" buka={d.buka} />
      {d.buka && (
        <div className="aks-lb">
          <div className="note">Arsip dan hapus Appwrite untuk selfie, PKL, dan absensi guru kini satu tempat: tutup lembar ini, lalu buka Menu &gt; Sistem dan acuan &gt; Backup dan arsip (admin).</div>
          <div className="note" role="status">{d.status}</div>
          <button type="button" className="btn small" data-act="aks-arsegar">Segarkan arsip</button>
        </div>
      )}
    </div>
  );
}
