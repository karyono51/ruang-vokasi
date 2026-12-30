// Layar dan susunan catatan absen selfie siswa. Dipakai js/absen-selfie.js lewat PklInti.selfieSiswa.
type Catat = { tipe: string; jam?: string | null };
type Gps = { lat: number; lng: number; acc: number } | null;
const hadir = (t: string) => t === 'masuk' || t === 'pulang';

export function awal(tercatat: string[]) {
  const tipe = tercatat.includes('masuk') && !tercatat.includes('pulang') ? 'pulang' : 'masuk';
  return { tipe, cat: '', foto: '', fotoTgl: '' };
}

/** Selfie hadir wajib baru tiap jenis; Izin dan Sakit boleh berbagi foto surat. */
export function fotoSetelahGanti(lama: string, baru: string, foto: string) {
  return lama !== baru && (hadir(lama) || hadir(baru)) ? '' : foto;
}

export function layar(x: {
  label: Record<string, string>; rn: string; tanggal: string; jam: string; jamMasuk?: string; tercatat: Catat[];
  f: { tipe?: string; cat?: string; foto?: string }; kirim: boolean; gps: string; pesan: string; ikon: string;
}) {
  const tipe = String(x.f.tipe);
  const ada = (k: string) => x.tercatat.find(a => a.tipe === k);
  return {
    judul: 'Absen selfie · ' + x.rn,
    waktu: x.tanggal + ' · ' + x.jam + (x.jamMasuk ? ' · batas masuk ' + x.jamMasuk : ''),
    ringkas: x.tercatat.length ? 'Tercatat hari ini: ' + x.tercatat.map(a => (x.label[a.tipe] || a.tipe) + ' ' + (a.jam || '')).join(' · ') : '',
    jenis: Object.keys(x.label).filter(k => k !== 'alpa').map(k => { const a = ada(k); return { k, label: x.label[k]!, jam: a ? String(a.jam || '') : null }; }),
    tipe, label: String(x.label[tipe]), hadir: hadir(tipe), cat: String(x.f.cat || ''), foto: String(x.f.foto || ''),
    kirim: x.kirim, sudah: !!ada(tipe), gps: x.gps, pesan: x.pesan, ikon: x.ikon,
  };
}

export function catatan(x: {
  id: string; me: { id: string; nama: string; kelas?: string }; st: { rb: string; rn?: string };
  tanggal: string; jam: string; tipe: string; f: { cat?: string; foto?: string }; gps: Gps;
  jarak: number | null; lokasi: string; telat: boolean;
}) {
  const g = x.gps;
  return {
    id: x.id, sid: x.me.id, nama: x.me.nama, kelas: x.me.kelas || '', rb: x.st.rb, rn: x.st.rn || '',
    tanggal: x.tanggal, jam: x.jam, tipe: x.tipe, foto: x.f.foto || '', cat: String(x.f.cat || '').trim(), lokasi: x.lokasi,
    lat: g ? +g.lat.toFixed(5) : null, lng: g ? +g.lng.toFixed(5) : null, acc: g ? g.acc : null, jarak: x.jarak, telat: x.telat,
  };
}

export function pesanHasil(label: string, o: { tipe: string; telat: boolean; lokasi: string; dup?: boolean }, terkirim: boolean) {
  const jenis = label.toLowerCase();
  if (o.dup) return `Absen ${jenis} hari ini sudah tercatat dari perangkat lain.`;
  const tanda = (o.telat ? ' Kamu tercatat terlambat.' : '') + (hadir(o.tipe) && o.lokasi === 'tidak' ? ' Lokasi di luar zona sekolah, absen ditandai.' : '');
  return (terkirim ? `Absen ${jenis} tercatat.` : 'Absen tersimpan di perangkat, akan dikirim saat online.') + tanda;
}

export type AlatSiswa = {
  buka(): void; kePkl(): void; jurnal(): void; tutup(): void; gambar(): void; gps(): void; kirim(): void;
  kamera(hadap: 'user' | 'environment'): boolean; pilihBerkas(): void; zoom(id: string): void;
};

/** Ketukan tombol siswa (data-act). Mengembalikan false bila bukan tombol siswa. */
export function aksi(a: string, v: string, s: { f?: { tipe: string; foto: string } | null; msg: string }, d: AlatSiswa) {
  const f = s.f;
  switch (a) {
    case 'aks-buka': d.buka(); break;
    case 'aks-ke-pkl': d.kePkl(); break;
    case 'aks-jurnal': d.jurnal(); break;
    case 'aks-tutup': d.tutup(); break;
    case 'aks-ulang': d.gambar(); break;
    case 'aks-gps': d.gps(); d.gambar(); break;
    case 'aks-kirim': d.kirim(); break;
    case 'aks-tipe':
      if (f) { f.foto = fotoSetelahGanti(f.tipe, v, f.foto); f.tipe = v; s.msg = ''; d.gambar(); }
      break;
    case 'aks-foto': case 'aks-galeri':
      // kamera di dalam aplikasi bila ada; selain itu pemilih berkas
      if (!(a === 'aks-foto' && d.kamera(f && hadir(f.tipe) ? 'user' : 'environment'))) d.pilihBerkas();
      break;
    case 'aks-zoom': d.zoom(v); break;
    default: return false;
  }
  return true;
}

type Sesi = { tanggal: string; status: string; mapel: string; guru: string };
type Selfie = { sid: string; tanggal: string; tipe: string; jam?: string | null };

/** Rekap mingguan siswa: absen selfie miliknya digabung; isian guru (mapel Kehadiran) tetap diutamakan dalam hitungan. */
export function rekap(sesi: Sesi[], selfie: Selfie[], sid: string, awalMg: string, akhirMg: string): Sesi[] {
  const milik = selfie.filter(x => x.sid === sid && x.tanggal >= awalMg && x.tanggal <= akhirMg);
  const tambah = [...new Set(milik.map(x => x.tanggal))].map(tanggal => {
    const hari = milik.filter(x => x.tanggal === tanggal);
    const ada = (t: string) => hari.some(x => x.tipe === t);
    const manual = sesi.some(s => s.tanggal === tanggal && s.mapel === 'Kehadiran');
    const status = manual ? 'Selfie' : ada('masuk') ? 'H' : ada('izin') ? 'I' : ada('sakit') ? 'S' : 'Selfie';
    const nama: Record<string, string> = { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' };
    return { tanggal, status, mapel: 'Absen selfie', guru: hari.map(x => `${nama[x.tipe] || x.tipe} ${x.jam || ''}`.trim()).sort().join(', ') };
  });
  return [...sesi, ...tambah].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

type Foto = { id: string; tipe: string; jam?: string | null; foto?: string; fotoAda?: boolean };
const aman = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Foto absen milik siswa sebagai bukti sudah terlampir; gambar diisi js lewat data-aksimg. */
export function fotoMini(catat: Foto[], src: (x: Foto) => string | null | undefined) {
  const isi = catat.filter(x => x.foto || x.fotoAda).map(x => {
    const ket = aman(`${x.tipe.charAt(0).toUpperCase()}${x.tipe.slice(1)} ${x.jam || ''}`.trim()), s = src(x);
    return `<figure class="aks-bukti"><img class="aks-th" data-aksimg="${aman(x.id)}" data-act="aks-zoom" data-v="${aman(x.id)}"${s ? ` src="${aman(s)}"` : ''} alt="Foto ${ket}"><figcaption>✓ ${ket}</figcaption></figure>`;
  }).join('');
  return isi ? `<div class="note">Foto absen terlampir (ketuk untuk memperbesar)</div><div class="aks-bukti-baris">${isi}</div>` : '';
}

/** Catatan PKL hari ini untuk kartu beranda: jam masuk dan pulang, atau izin/sakit. */
export function hariPkl<T extends { tipe: string }>(catatan: T[]) {
  const cari = (t: string) => catatan.find((x) => x.tipe === t);
  return { masuk: cari('masuk'), pulang: cari('pulang'), izin: cari('izin') || cari('sakit') };
}
