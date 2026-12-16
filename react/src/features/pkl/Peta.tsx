import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { Circle, CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import type { Bengkel, DataPeta, Status } from '../../types/tipe';

const WARNA: Record<Status, string> = { hadir: '#0B6B3A', luar: '#C4121F', izin: '#1D5FA8', sakit: '#7A3E9D', belum: '#A85A00', libur: '#8A968F' };
const LABEL: Record<Status, string> = { hadir: 'Hadir', luar: 'Di luar lokasi', izin: 'Izin', sakit: 'Sakit', belum: 'Belum absen', libur: 'Libur' };
type Titik = [number, number];
const titik = (o: { lat: number | null; lng: number | null }): Titik | null => (o.lat != null && o.lng != null ? [o.lat, o.lng] : null);
const warnaBengkel = (b: Bengkel) => !b.siswa.length ? '#8A968F' : WARNA[b.siswa.some(s => s.status === 'luar') ? 'luar' : b.siswa.some(s => s.status === 'belum') ? 'belum' : 'hadir'];

function Kamera({ semua, fokus, ulang }: { semua: Bengkel[]; fokus?: Bengkel; ulang: number }) {
  const map = useMap();
  const kunci = semua.map(b => b.id).join() + '|' + (fokus?.id ?? '') + '|' + ulang;
  // Isi terbaru dibaca lewat event efek; kamera hanya dipindah saat `kunci` berubah.
  const pas = useEffectEvent(() => {
    map.invalidateSize();
    const p = (fokus ? [fokus] : semua).map(titik).filter((x): x is Titik => !!x);
    if (p.length === 1) map.setView(p[0], 16, { animate: false });
    else if (p.length) map.fitBounds(p, { padding: [32, 32], maxZoom: 16, animate: false });
  });
  useEffect(() => {
    pas();
    const nanti = setTimeout(pas, 300); // tunggu tata letak aplikasi selesai
    // peta dilepas-pasang saat aplikasi menggambar ulang layar
    let lebar = map.getContainer().clientWidth;
    const ro = new ResizeObserver(() => {
      const w = map.getContainer().clientWidth;
      if (w && !lebar) pas(); else map.invalidateSize();
      lebar = w;
    });
    ro.observe(map.getContainer());
    return () => { clearTimeout(nanti); ro.disconnect(); };
  }, [map, kunci]);
  return null;
}

export default function Peta({ tanggal, bengkel }: DataPeta) {
  const [kelas, setKelas] = useState('');
  const [guru, setGuru] = useState('');
  const [pilih, setPilih] = useState('');
  const [saring, setSaring] = useState<Status | ''>('');
  const [kosong, setKosong] = useState(false);
  const [ulang, setUlang] = useState(0);
  const unik = (a: string[]) => [...new Set(a.filter(Boolean))].sort();
  const daftarKelas = unik(bengkel.flatMap(b => b.siswa.map(s => s.kelas)));
  const daftarGuru = unik(bengkel.flatMap(b => b.pembimbing.split(', ')));

  const dasar = useMemo(() => bengkel
    .filter(b => !guru || b.pembimbing.split(', ').includes(guru))
    .map(b => ({ ...b, siswa: b.siswa.filter(s => !kelas || s.kelas === kelas) }))
    .filter(b => !kelas || b.siswa.length), [bengkel, kelas, guru]);
  const tampil = saring ? dasar.map(b => ({ ...b, siswa: b.siswa.filter(s => s.status === saring) })).filter(b => b.siswa.length) : dasar.filter(b => kosong || b.siswa.length);
  const nKosong = dasar.filter(b => !b.siswa.length).length;
  const fokus = tampil.find(b => b.id === pilih);
  const hitung = (s: Status) => dasar.reduce((n, b) => n + b.siswa.filter(x => x.status === s).length, 0);
  const tanpaTitik = tampil.filter(b => !titik(b)).length;

  return (
    <div className="pp">
      <div className="pp-saring">
        {daftarKelas.length > 1 && <select aria-label="Rombel" value={kelas} onChange={e => setKelas(e.target.value)}>
          <option value="">Semua rombel</option>{daftarKelas.map(k => <option key={k}>{k}</option>)}</select>}
        {daftarGuru.length > 1 && <select aria-label="Pembimbing" value={guru} onChange={e => setGuru(e.target.value)}>
          <option value="">Semua pembimbing</option>{daftarGuru.map(g => <option key={g}>{g}</option>)}</select>}
      </div>
      <div className="pp-status" role="group" aria-label="Saring status">
        {(Object.keys(LABEL) as Status[]).map(s => (
          <button key={s} type="button" aria-pressed={saring === s} onClick={() => setSaring(saring === s ? '' : s)}>
            <i style={{ background: WARNA[s] }} />{LABEL[s]} <b>{hitung(s)}</b>
          </button>))}
      </div>
      <MapContainer className="pp-map" center={[-6.9175, 107.6191]} zoom={12} scrollWheelZoom={false}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
        <Kamera semua={tampil} fokus={fokus} ulang={ulang} />
        {tampil.map(b => titik(b) && (
          <Circle key={b.id} center={titik(b)!} radius={b.radius} pathOptions={{ color: warnaBengkel(b), weight: 3 }}
            eventHandlers={{ click: () => setPilih(b.id) }}>
            <Tooltip>{b.nama}</Tooltip>
          </Circle>))}
        {tampil.map(b => titik(b) && <CircleMarker key={'p' + b.id} center={titik(b)!} radius={7}
          pathOptions={{ color: '#fff', weight: 2, fillColor: warnaBengkel(b), fillOpacity: 1 }} eventHandlers={{ click: () => setPilih(b.id) }} />)}
        {tampil.flatMap(b => b.siswa.map(s => titik(s) && (
          <CircleMarker key={s.id} center={titik(s)!} radius={5} pathOptions={{ color: WARNA[s.status], fillOpacity: 0.9 }}>
            <Tooltip>{s.nama} {s.masuk}</Tooltip>
          </CircleMarker>)))}
      </MapContainer>
      <div className="pp-status"><button type="button" onClick={() => setUlang(ulang + 1)}>Pusatkan ke bengkel</button></div>
      {tanpaTitik > 0 && <p className="note">{tanpaTitik} bengkel belum punya koordinat, jadi hanya tampil di daftar.</p>}
      {tampil.length === 0 && <p className="note">Tidak ada penempatan yang cocok pada {tanggal}.</p>}
      {tampil.map(b => (
        <details key={b.id} open={pilih === b.id}>
          <summary onClick={e => { e.preventDefault(); setPilih(pilih === b.id ? '' : b.id); }}>
            <i style={{ background: warnaBengkel(b) }} /><span>{b.nama}{!titik(b) && <small> (belum ada titik)</small>}</span><b>{b.siswa.filter(s => s.status === 'hadir').length}/{b.siswa.length}</b>
          </summary>
          {b.siswa.map(s => (
            <div key={s.id} className="pp-siswa">
              <span>{s.nama} <small>{s.kelas}</small></span>
              <span style={{ color: 'var(--ink)' }}><i style={{ background: WARNA[s.status] }} />{LABEL[s.status]} {s.masuk}{s.pulang && ' – ' + s.pulang}</span>
            </div>))}
        </details>))}
      {!saring && nKosong > 0 && <div className="pp-status"><button type="button" onClick={() => setKosong(!kosong)}>
        {kosong ? 'Sembunyikan' : 'Tampilkan'} {nKosong} bengkel tanpa siswa</button></div>}
    </div>
  );
}
