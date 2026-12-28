export type SiswaHarian = { id: string; nama: string; info: string; tanda: string; foto: { id: string; src: string }[] };
export type SiswaRekap = { id: string; nis: string; nama: string; kelas: string; H: number; T: number; I: number; S: number; A: number; link: string };

// Tombol tetap memakai data-act dan foto data-aksimg: ditangani js/absen-selfie.js.
export function SelfieHarian({ baris }: { baris: SiswaHarian[] }) {
  return <>{baris.map(o => (
    <div className="aks-row" key={o.id}>
      <div className="grow">
        <b>{o.nama}</b><div className="note">{o.info}</div>
        {o.tanda && <div dangerouslySetInnerHTML={{ __html: o.tanda }} />}
      </div>
      {o.foto.map(f => <img key={f.id} className="aks-th" data-aksimg={f.id} data-act="aks-zoom" data-v={f.id} src={f.src || undefined} alt={`Selfie ${o.nama}`} />)}
    </div>
  ))}</>;
}

export function SelfieRekap({ baris }: { baris: SiswaRekap[] }) {
  return (
    <table>
      <thead><tr><th>No</th><th>NIS</th><th>Nama Lengkap</th><th>Kelas</th><th>H</th><th>T</th><th>I</th><th>S</th><th>A</th><th></th></tr></thead>
      <tbody>{baris.map((o, i) => (
        <tr key={o.id}>
          <td>{i + 1}</td><td>{o.nis}</td><td>{o.nama}</td><td>{o.kelas}</td><td>{o.H}</td><td>{o.T}</td><td>{o.I}</td><td>{o.S}</td><td>{o.A}</td>
          <td>{o.link
            ? <><button type="button" className="link" data-act="aks-salin" data-v={o.link}>Salin</button>{' '}<button type="button" className="link" data-act="aks-wa" data-v={o.link}>WA</button></>
            : <button type="button" className="link" data-act="aks-link" data-v={o.id} title="Buat link ortu" aria-label={`Buat link ortu untuk ${o.nama}`}>Link</button>}</td>
        </tr>
      ))}</tbody>
    </table>
  );
}

export type StatusHari = { id: string; nis: string; nama: string; kelas: string; status: string; masuk: string; pulang: string };

export function SelfieStatus({ baris }: { baris: StatusHari[] }) {
  return (
    <table>
      <thead><tr><th>No</th><th>NIS</th><th>Nama Lengkap</th><th>Kelas</th><th>Status</th><th>Masuk</th><th>Pulang</th></tr></thead>
      <tbody>{baris.map((o, i) => (
        <tr key={o.id}><td>{i + 1}</td><td>{o.nis}</td><td>{o.nama}</td><td>{o.kelas}</td><td>{o.status}</td><td>{o.masuk}</td><td>{o.pulang}</td></tr>
      ))}</tbody>
    </table>
  );
}

export type LinkReport = { id: string; kelas: boolean; judul: string; dibuat: string; sampai: string; mati: boolean };
export type DataLink = { durasi: number; pesan: string; kosong: string; baris: LinkReport[] };

export function SelfieLink({ durasi, pesan, kosong, baris }: DataLink) {
  const tombol = (aksi: string, v: string, label: string) => <button type="button" className="btn small" data-act={aksi} data-v={v}>{label}</button>;
  return (
    <>
      <div className="note">Halaman laporan (rekap kehadiran + foto selfie) bisa dibuka tanpa login oleh siapa pun yang memegang link. Link kelas menampilkan <b>semua siswa</b> rombel ini; untuk privasi, kirim <b>Link ortu</b> per siswa (di tabel rekap) ke orangtua yang bersangkutan. Link bisa dicabut kapan saja.</div>
      <div className="aks-two">
        <label className="f">Berlaku<select data-aksf="durasi" defaultValue={durasi}>{[30, 90, 180].map(d => <option key={d} value={d}>{d} hari</option>)}</select></label>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}><button type="button" className="btn primary" data-act="aks-link" data-v="">Buat link kelas</button></div>
      </div>
      {pesan && <div className="note aks-err" role="alert">{pesan}</div>}
      {baris.length === 0 ? <p className="muted">{kosong}</p> : baris.map(x => (
        <div className="aks-row" key={x.id}>
          <div className="grow">
            <b>{x.judul}</b>
            <div className="note">Dibuat {x.dibuat} · {x.mati ? <span className="aks-err">kedaluwarsa</span> : `berlaku s.d. ${x.sampai}`}</div>
          </div>
          <div className="aks-act">
            {tombol('aks-salin', x.id, 'Salin')}{tombol('aks-wa', x.id, 'WhatsApp')}{x.kelas && tombol('aks-grup', x.id, 'Bagikan ke grup')}{tombol('aks-cabut', x.id, 'Cabut')}
          </div>
        </div>
      ))}
    </>
  );
}

export type DataKepalaHari = { tgl: string; sudah: number; wajib: number; pkl: number; contoh: boolean; cek: number };

export function SelfieKepalaHari({ tgl, sudah, wajib, pkl, contoh, cek }: DataKepalaHari) {
  return (
    <>
      <div className="row sb"><b>Selfie harian</b><input type="date" data-aksf="tgl" defaultValue={tgl} aria-label="Tanggal" /></div>
      <div className="note">
        {sudah} dari {wajib} siswa sudah absen.
        {pkl > 0 && ` ${pkl} siswa sedang PKL (absen lewat Selfie PKL).`}
        {contoh && ' Termasuk siswa contoh (hanya terlihat oleh admin).'}
        {cek > 0 && <> <b className="aks-err">{cek} perlu dicek (jam/tanggal tidak cocok dengan server).</b></>}
      </div>
    </>
  );
}

export function SelfieBelum({ nama, buka }: { nama: string[]; buka: boolean }) {
  if (!nama.length) return null;
  return (
    <>
      <button type="button" className="aks-lh aks-blm" data-act="aks-lipat" data-v="belum" aria-expanded={buka}>
        <span>Belum absen ({nama.length})</span><span className="aks-ch" aria-hidden="true">{buka ? '▴' : '▾'}</span>
      </button>
      {buka && <div className="note aks-lb">{nama.join(', ')}</div>}
    </>
  );
}

export function SelfieKepalaBulan({ bulan, hari }: { bulan: string; hari: number }) {
  return (
    <>
      <div className="row sb"><b>Rekap bulanan</b><input type="month" data-aksf="bulan" defaultValue={bulan} aria-label="Bulan" /></div>
      <div className="note">{hari} hari kelas (ada siswa masuk). H hadir, T terlambat, I izin, S sakit, A tanpa keterangan.</div>
    </>
  );
}

export type DataPeriksa = { tersimpan: number; anggota: number; baru: number; keluar: number; luar: string[]; jumlahLuar: number };

export function SelfiePeriksa({ tersimpan, anggota, baru, keluar, luar, jumlahLuar }: DataPeriksa) {
  const beda = baru > 0 || keluar > 0;
  if (!beda && !jumlahLuar) return null;
  return (
    <div className="card">
      <b className="aks-err">Perlu diperiksa</b>
      {beda && <div className="note">Daftar siswa tersimpan ({tersimpan}) berbeda dari anggota rombel saat ini ({anggota}): {baru} siswa baru, {keluar} tidak lagi di rombel.</div>}
      {jumlahLuar > 0 && <div className="note">{jumlahLuar} siswa absen pada tanggal ini tetapi tidak ada di daftar sehingga tidak terhitung: {luar.join(', ')}{jumlahLuar > 6 ? ', dll.' : ''}.</div>}
      <button type="button" className="btn small" data-act="aks-simpan">Perbarui daftar siswa</button>
    </div>
  );
}

export type DataAtur = {
  rombel: { key: string; nama: string }[]; rb: string; jamMasuk: string; radius: string; lat: string; lng: string;
  tolak: 'tandai' | 'tolak'; pesan: string; jumlah: number; ada: boolean; aktif: boolean;
};

// Nilai diisi sekali (defaultValue): perubahan dibaca js/absen-selfie.js lewat data-aksf.
export function SelfieAtur({ rombel, rb, jamMasuk, radius, lat, lng, tolak, pesan, jumlah, ada, aktif }: DataAtur) {
  const tombol = (aksi: string, label: string, kelas = 'btn small') => <button type="button" className={kelas} data-act={aksi}>{label}</button>;
  return (
    <>
      <label className="f">Rombel<select data-aksf="rb" defaultValue={rb}>{rombel.map(x => <option key={x.key} value={x.key}>{x.nama}</option>)}</select></label>
      <div className="aks-two">
        <label className="f">Batas jam masuk<input type="time" data-aksf="jamMasuk" defaultValue={jamMasuk} /></label>
        <label className="f">Radius (m)<input type="number" min={30} max={1000} data-aksf="radius" defaultValue={radius} /></label>
      </div>
      <div className="aks-two">
        <label className="f">Lintang sekolah<input data-aksf="lat" inputMode="decimal" defaultValue={lat} placeholder="-6.9175" /></label>
        <label className="f">Bujur sekolah<input data-aksf="lng" inputMode="decimal" defaultValue={lng} placeholder="107.6191" /></label>
      </div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        {tombol('aks-peta', 'Pilih di peta')}
        {tombol('aks-lokasi', 'Pakai lokasi saya sebagai titik sekolah')}
        {(lat.trim() !== '' || lng.trim() !== '') && tombol('aks-lokhapus', 'Hapus titik')}
      </div>
      <div className="note" data-aks-lokmsg="">{pesan || 'Ketuk Pilih di peta untuk menandai sekolah, atau tempel koordinat dari Google Maps (mis. -6.9175, 107.6191) ke kolom Lintang.'}</div>
      <label className="f">Absen di luar zona
        <select data-aksf="tolak" defaultValue={tolak}><option value="tandai">Terima, tandai &quot;Di luar lokasi&quot;</option><option value="tolak">Tolak (siswa tidak bisa mengirim)</option></select>
      </label>
      <div className="note">Zona hanya dicek bila titik sekolah diisi. Batas jam masuk menandai absen masuk setelahnya sebagai terlambat. Menyimpan juga memperbarui daftar siswa dari anggota rombel saat ini ({jumlah} siswa).</div>
      <div className="aks-two">
        {tombol('aks-simpan', ada ? 'Simpan pengaturan' : 'Aktifkan untuk rombel ini', 'btn primary')}
        {ada && tombol('aks-nonaktif', aktif ? 'Nonaktifkan' : 'Aktifkan lagi', 'btn')}
      </div>
    </>
  );
}
