// Tab Info editor LKPD. Markup harus sama dengan lkeTabInfo (js/lkpd-editor.js); peristiwa tetap ditangani lewat data-lke.
export type Opsi = [nilai: string, label: string];
export interface DataSinkron {
  kode: string; grup: [string, Opsi[]][]; ringkas: string; adaModul: boolean; modul: boolean; cek: boolean; pesan: string; bisaGanti: boolean;
}
export interface DataInfo {
  sinkron: DataSinkron | null; title: string; unit: string; duration: string; fase: string; skkni: string;
  terbit: boolean; active: boolean; calc: string;
  kelasDiAtas: boolean; kelas: string; prodi: string; cp: string; elemen: string; sekolah: string;
  opsi: { kelas: Opsi[]; prodi: Opsi[] | null; cp: Opsi[]; elemen: Opsi[]; sekolah: Opsi[] };
}
function Pilih({ nama, nilai, opsi, ulang, mati }: { nama: string; nilai: string; opsi: Opsi[]; ulang?: boolean; mati?: boolean }) {
  return <select data-lke={nama} data-lke-r={ulang ? '1' : undefined} disabled={mati} defaultValue={nilai}>
    {opsi.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
}
function KodeLkpd({ k }: { k: DataSinkron }) {
  return <>
    <label className="f">Kode LKPD (dari Daftar LKPD berkode)<select data-sin="kode" defaultValue={k.kode}>
      <option value="">Tanpa kode, isi sendiri</option>
      {k.grup.map(([g, o]) => <optgroup key={g} label={g}>{o.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</optgroup>)}
    </select></label>
    {k.ringkas && <p className="note">{k.ringkas}</p>}
  </>;
}
function ModulLkpd({ k }: { k: DataSinkron }) {
  return <>
    {k.adaModul ? <label className="f">Modul ajar (opsional)<select data-sin="modul" defaultValue={k.modul ? '1' : ''}>
      <option value="">Tanpa modul</option><option value="1">{'Lampirkan Modul ajar ' + k.kode}</option></select></label>
      : <p className="note">{k.cek ? 'Memeriksa Modul ajar…' : 'Belum ada Modul ajar untuk kode ini. Buat di Peta LKPD, tombol Modul ajar.'}</p>}
    {k.pesan && <p className="note" role="status">{k.pesan}</p>}
    {k.bisaGanti && <button type="button" className="btn small" data-sin-ganti="1">Ganti dengan isi sumber</button>}
  </>;
}
export function InfoLkpd(d: DataInfo) {
  const isian = (nama: string, label: string, nilai: string, contoh: string) =>
    <label className="f">{label}<input data-lke={nama} defaultValue={nilai} placeholder={contoh} /></label>;
  return <section className="card">
    {!d.kelasDiAtas && <label className="f">Kelas<Pilih nama="kelas" nilai={d.kelas} opsi={d.opsi.kelas} ulang /></label>}
    {d.sinkron && <KodeLkpd k={d.sinkron} />}
    {d.opsi.prodi && !d.sinkron?.kode && <>
      <div className="two">
        <label className="f">Prodi<Pilih nama="prodi" nilai={d.prodi} opsi={d.opsi.prodi} ulang /></label>
        <label className="f">CP (singkatan kode)<Pilih nama="cp" nilai={d.cp} opsi={d.opsi.cp} ulang mati={!d.prodi} /></label>
      </div>
      <p className="note">Kode LKPD mengikuti Prodi dan CP. Kelas (tingkat) disimpan terpisah, jadi LKPD bisa dipindah naik atau turun tingkat tanpa mengubah kode.</p>
    </>}
    <label className="f">Elemen CP (LKPD bagian dari elemen ini)<Pilih nama="elemen" nilai={d.elemen} opsi={d.opsi.elemen} /></label>
    <label className="f">Sekolah<Pilih nama="sekolah" nilai={d.sekolah} opsi={d.opsi.sekolah} /></label>
    {isian('title', 'Judul LKPD', d.title, 'contoh: Pemeriksaan Busi dan Sistem Pengapian')}
    {d.sinkron?.kode && <ModulLkpd k={d.sinkron} />}
    {isian('unit', 'Unit/objek praktik', d.unit, 'contoh: Sepeda motor 4 langkah injeksi')}
    <div className="two">
      <label className="f">Alokasi waktu (menit)<input type="number" inputMode="numeric" min="1" max="600" data-lke="duration" defaultValue={d.duration} /></label>
      <label className="f">Fase<input data-lke="fase" defaultValue={d.fase} maxLength={8} /></label>
    </div>
    {isian('skkni', 'Kode standar kompetensi (opsional)', d.skkni, 'contoh: OTO.SM02.026.01')}
    <div><span className="label">Status</span><div className="seg" role="group" aria-label="Status LKPD">
      {([['draft', 'Draft', !d.terbit], ['published', 'Terbit', d.terbit]] as const).map(([v, l, on]) =>
        <button key={v} type="button" data-lke-a="set" data-p="status" data-v={v} aria-pressed={on}>{l}</button>)}
    </div></div>
    <label className="lk-check"><input type="checkbox" data-lke="active" defaultChecked={d.active} /><span><b>LKPD aktif</b><small>Siswa hanya melihat LKPD yang Terbit dan Aktif.</small></span></label>
    <div className="lke-calc" id="lke-calc" dangerouslySetInnerHTML={{ __html: d.calc }} />
  </section>;
}
