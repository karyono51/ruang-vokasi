// Tahap B: ID catatan, pemilihan foto, dan buka lembar selfie siswa. Dipakai lewat PklInti.layarSiswa.
import { fotoTerlaluLama } from './perangkat';

/** ID tetap per siswa, tanggal, dan jenis agar kiriman ulang menimpa, bukan menggandakan. */
export function idAbsen(sid: unknown, tgl: string, tipe: string, acak: () => string): string {
  const c = ({ masuk: 'm', pulang: 'p', izin: 'i', sakit: 's' } as Record<string, string>)[tipe];
  const x = String(sid || '');
  return c && /^[A-Za-z0-9_-]{1,25}$/.test(x) && /^\d{4}-\d{2}-\d{2}$/.test(String(tgl))
    ? `k_${String(tgl).replace(/-/g, '')}${c}${x}` : acak();
}

type Isian = { tipe?: string; foto?: string; fotoTgl?: string; fotoLangsung?: boolean };
export function pilihFoto(st: { f?: Isian | null; msg?: string }, inp: { files?: ArrayLike<{ lastModified: number }> | null; value: string }, o: {
  kini: () => number; hariIni: () => string; kompres: (f: unknown, selesai: (u: string) => void) => void; gambar: () => void;
}) {
  const f = st.f, file = inp.files && inp.files[0];
  if (!file || !f) return;
  const hadir = f.tipe === 'masuk' || f.tipe === 'pulang';
  if (fotoTerlaluLama(String(f.tipe), file.lastModified, o.kini())) {
    f.foto = ''; st.msg = 'Foto lama tidak bisa dipakai. Ambil selfie langsung dari kamera.'; inp.value = ''; o.gambar(); return;
  }
  o.kompres(file, (u) => {
    if (!u) { f.foto = ''; st.msg = 'Foto tidak terbaca. Coba lagi.'; }
    else { f.foto = u; f.fotoTgl = o.hariIni(); f.fotoLangsung = hadir; st.msg = ''; }
    o.gambar();
  });
}

export function bukaSiswa(st: { mode?: string; msg?: string; f?: unknown }, o: {
  pkl: boolean; aktif: boolean; tercatat: string[]; awal: (t: string[]) => unknown; gps: () => void; gambar: () => void; toast: (m: string) => void;
}) {
  if (o.pkl) return o.toast('Anda sedang PKL. Absen lewat Selfie PKL.');
  if (!o.aktif) return o.toast('Absen selfie belum diaktifkan untuk kelas Anda.');
  st.mode = 'siswa'; st.msg = ''; st.f = o.awal(o.tercatat);
  o.gps(); o.gambar();
}

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Muat data siswa: hemat kuota, salinan HP dulu, gambar ulang hanya bila ringkasannya berubah. */
export async function muatSiswa(st: D, paksa: boolean, o: D) {
  if (st.busy || st.kirim || !o.siswa()) return;
  if (!paksa && !o.perlu()) return;
  st.busy = 1;
  try {
    if (!st.local) { st.local = 1; o.muatLokal(); }
    if (o.daring()) { const t0 = Date.now(); await o.kirimAntre(); await o.baca(t0); o.simpanLokal(); }
  } catch { /* offline atau gagal baca: salinan HP tetap tampil */ } finally {
    st.busy = 0; st.t = Date.now(); st.hari = o.hariIni();
    const sig = JSON.stringify(o.ringkas());
    if (sig !== st.sig) { st.sig = sig; if (!(st.mode === 'siswa' && st.ov)) o.gambar(); }
  }
}

export function gps(st: D, geo: unknown, baca: (g: unknown, batas: number, selesai: (h: unknown) => void) => void, gambar: () => void) {
  st.gps = null;
  if (!geo) { st.gpsMsg = 'Perangkat tidak mendukung lokasi.'; return; }
  st.gpsMsg = 'Mengambil lokasi…';
  baca(geo, 30000, (g) => {
    if (g) { st.gps = g; st.gpsMsg = ''; } else st.gpsMsg = 'Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat.';
    gambar();
  });
}

/** Lembar layar penuh; dipakai ulang bila masih terpasang. */
export function lembar(st: D, dok: Document = document): HTMLElement {
  if (st.ov && dok.body.contains(st.ov) && st.ov.className === 'aks-ov') return st.ov;
  const o = dok.createElement('div');
  o.className = 'aks-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  dok.body.appendChild(o); st.ov = o;
  return o;
}
export function tutup(st: D) {
  if (st.ov) { st.ov.remove(); st.ov = null; }
  if (st.tm) { clearTimeout(st.tm); st.tm = 0; }
  st.form = null; st.dirty = 0; st.formSig = ''; st.mode = '';
}
/** Sisipkan kartu kehadiran sesudah bagian pertama Beranda. */
export function sisipKartu(html: string, kartu: string): string {
  const i = html.indexOf('</section>');
  return kartu && i > -1 ? html.slice(0, i + 10) + kartu + html.slice(i + 10) : html;
}
