import { Geser, Kosong, Kotak, Pilih, useSaring } from './Saringan';
import { cocok, geserBulan, hitungHarian, kotak, namaBulan } from './saring';
import { geser, hariIndo } from './layar';
import Matriks, { type DataMatriks } from './Matriks';

export type SiswaHarian = { id: string; nis: string; nama: string; kelas: string; status: string; info: string; tanda: string; foto: { id: string; src: string; ket?: string }[]; hapus?: { id: string; label: string }[] };
export type SiswaRekap = { id: string; nis: string; nama: string; kelas: string; H: number; T: number; I: number; S: number; A: number; link: string };

// [warna garis baris (sama dengan Isi absen), warna pil]
const NADA: Record<string, [string, string]> = { Hadir: ['ok', 'ok'], Terlambat: ['warn', 'warn'], Sakit: ['warn', 'warn'], Izin: ['info', 'plain'], Alpa: ['bad', 'bad'] };

// Satu daftar harian: status, jam, dan foto per siswa. Tombol memakai data-act dan foto data-aksimg (js/absen-selfie.js).
export function SelfieHarian({ baris, kunci }: { baris: SiswaHarian[]; kunci: string }) {
  const [f, pilih] = useSaring('harian', kunci);
  const semua = baris.map(o => hitungHarian(o.status));
  const tampil = baris.map((o, i) => ({ o, i })).filter(x => cocok(semua[x.i]!, f));
  return <>
    <div className="abf" role="group" aria-label="Saring daftar harian"><Kotak chip={kotak(semua, ['all', 'B', 'H', 'S', 'I', 'A'], f)} onPilih={pilih} /></div>
    {!tampil.length && <Kosong onSemua={() => pilih('all')} />}
    {tampil.map(({ o, i }) => {
      const [garis, pil] = NADA[o.status] ?? ['', 'plain'];
      return (
        <div className={'abrow' + (garis ? ' st-' + garis : '')} key={o.id}>
          <div className="abrow-h">
            <div className="abrow-n">
              <b>{i + 1}. {o.nama}</b>
              <div className="note">{o.nis} · {o.kelas}</div>
            </div>
            <span className={'pill ' + pil}>{o.status}</span>
          </div>
          {o.info && o.info.split(' · ').map(t => {
            const tanda = [...t.matchAll(/\((terlambat|di luar lokasi)\)/g)].map(m => m[1]!);
            return <div className="aks-catat" key={t}><span>{t.replace(/ \((terlambat|di luar lokasi)\)/g, '')}</span>{tanda.map(x => <em key={x}>{x}</em>)}</div>;
          })}
          {o.foto.length > 0 && <div className="aks-bukti-baris">{o.foto.map(f => <figure className="aks-bukti" key={f.id}><img className="aks-th" data-aksimg={f.id} data-act="aks-zoom" data-v={f.id} src={f.src || undefined} alt={`Selfie ${o.nama}`} /><figcaption>{f.ket}</figcaption></figure>)}</div>}
          {!!o.hapus?.length && <div className="aks-delbaris">{o.hapus.map(h => <button type="button" className="btn small danger" key={h.id} data-act="aks-delsatu" data-v={h.id} aria-label={`Hapus absen ${h.label} ${o.nama}`}>Hapus {h.label}</button>)}</div>}
          {o.tanda && <div dangerouslySetInnerHTML={{ __html: o.tanda }} />}
        </div>
      );
    })}
  </>;
}

export function SelfieRekap({ baris, matriks, kunci }: { baris: SiswaRekap[]; matriks?: DataMatriks; kunci: string }) {
  const [f, pilih] = useSaring('bulanan', kunci);
  const tampil = baris.map((o, i) => ({ o, i })).filter(x => cocok(x.o, f));
  const tombol = (aksi: string, v: string, label: string, nama: string) =>
    <button type="button" className="btn small" data-act={aksi} data-v={v} aria-label={`${label} ${nama}`}>{label}</button>;
  return <>
    <div className="abf" role="group" aria-label="Saring rekap"><Kotak chip={kotak(baris, ['all', 'H', 'T', 'S', 'I', 'A'], f)} onPilih={pilih} /></div>
    {!tampil.length && <Kosong onSemua={() => pilih('all')} />}
    {matriks && tampil.length > 0 && <Matriks {...matriks} baris={tampil.map(x => matriks.baris[x.i]!)} />}{tampil.map(({ o, i }) => (
    <div className="abrk" key={o.id}>
      <div className="abrk-n">
        <b>{i + 1}. {o.nama}</b>
        <div className="note">{o.nis} · {o.kelas}</div>
      </div>
      <div className="aks-act">
        {o.link
          ? <>{tombol('aks-salin', o.link, 'Salin', o.nama)}{tombol('aks-wa', o.link, 'WA', o.nama)}</>
          : tombol('aks-link', o.id, 'Link', o.nama)}
      </div>
      <div className="abrk-c">
        <span className="pill ok">H {o.H}</span><span className="pill warn">T {o.T}</span><span className="pill plain">I {o.I}</span><span className="pill warn">S {o.S}</span><span className="pill bad">A {o.A}</span>
      </div>
    </div>
  ))}</>;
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

type Rombel = { rombel: { k: string; nama: string }[]; rb: string; ubah: (k: string, v: string) => void };

export function SelfieKepalaHari({ tgl, sudah, wajib, pkl, contoh, cek, rombel, rb, ubah }: DataKepalaHari & Rombel) {
  return (
    <div className="abs-top">
      <b>Selfie harian</b>
      <Pilih rombel={rombel} rb={rb} onRombel={v => ubah('rb', v)} />
      <Geser tipe="date" nilai={tgl} teks={hariIndo(tgl, '')} onGeser={n => ubah('tgl', geser(tgl, n))} onPilih={v => ubah('tgl', v)} />
      <div className="note">
        {sudah} dari {wajib} siswa sudah absen.
        {pkl > 0 && ` ${pkl} siswa sedang PKL (absen lewat Selfie PKL).`}
        {contoh && ' Termasuk siswa contoh (hanya terlihat oleh admin).'}
        {cek > 0 && <> <b className="aks-err">{cek} perlu dicek (jam/tanggal tidak cocok dengan server).</b></>}
      </div>
    </div>
  );
}

export function SelfieKepalaBulan({ bulan, hari, ubah }: { bulan: string; hari: number; ubah: Rombel['ubah'] }) {
  return (
    <div className="abs-top">
      <b>Rekap bulanan</b>
      <Geser tipe="month" nilai={bulan} teks={namaBulan(bulan)} onGeser={n => ubah('bulan', geserBulan(bulan, n))} onPilih={v => ubah('bulan', v)} />
      <div className="note">{hari} hari kelas (ada siswa masuk). H hadir, T terlambat, I izin, S sakit, A tanpa keterangan.</div>
    </div>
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
