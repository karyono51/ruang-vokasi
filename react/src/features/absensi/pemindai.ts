// Tahap E: pemindai barcode Absensi (deteksi, kamera, galeri, hasil pindai). Dipakai lewat PklInti.pemindaiAbsensi.
// Kamera ini juga dipakai menu lain lewat opt.kait (mis. Observasi UKK).
import { jam, STATUS } from './layar';

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Konteks = D; // AB, cam (abCam) dan fungsi penghubung; lihat abKontekPindai() di js/absensi.js
type Hasil = { ok: boolean; dup?: boolean; msg: string; selesai?: boolean };

const w = () => window as unknown as D;
export const native = () => typeof w().BarcodeDetector === 'function';
export const adaJsqr = () => typeof w().jsQR === 'function';
export const ada = () => native() || adaJsqr();

export function muat(): Promise<boolean> {
  return new Promise((ok) => {
    if (ada()) { ok(true); return; }
    const el = document.createElement('script');
    el.src = 'js/vendor/jsqr.js';
    el.onload = () => ok(adaJsqr());
    el.onerror = () => ok(false);
    document.head.appendChild(el);
  });
}

/** BarcodeDetector bawaan; tanpa itu (Safari iPhone) jsQR cadangan. */
export function buatDet(): { detect: (src: D, maks?: number) => Promise<{ rawValue: string }[]> } | null {
  if (native()) { try { return new (w().BarcodeDetector)({ formats: ['qr_code'] }); } catch { /* lanjut ke cadangan */ } }
  if (!adaJsqr()) return null;
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true })!;
  return {
    detect: async (src, maks) => {
      const lebar = src.videoWidth || src.naturalWidth || src.width, tinggi = src.videoHeight || src.naturalHeight || src.height;
      if (!lebar || !tinggi) return [];
      const k = Math.min(1, (maks || 800) / Math.max(lebar, tinggi));
      cv.width = Math.max(1, Math.round(lebar * k));
      cv.height = Math.max(1, Math.round(tinggi * k));
      g.drawImage(src as CanvasImageSource, 0, 0, cv.width, cv.height);
      const im = g.getImageData(0, 0, cv.width, cv.height);
      const r = w().jsQR(im.data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
      return r && r.data ? [{ rawValue: r.data }] : [];
    },
  };
}

/** Foto galeri menjadi sumber gambar (Safari lama tanpa createImageBitmap). */
function gambarDari(f: Blob): Promise<D> {
  if (w().createImageBitmap) return createImageBitmap(f);
  return new Promise((ok, gagal) => {
    const u = URL.createObjectURL(f), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); ok(im); };
    im.onerror = () => { URL.revokeObjectURL(u); gagal(new Error('gambar')); };
    im.src = u;
  });
}

let audio: AudioContext | null = null;
export function bip(ok: boolean): void {
  try {
    const A = w().AudioContext || w().webkitAudioContext;
    if (!A) return;
    const x: AudioContext = audio || (audio = new A() as AudioContext);
    const o = x.createOscillator(), g = x.createGain();
    o.frequency.value = ok ? 880 : 220;
    g.gain.value = 0.08;
    o.connect(g); g.connect(x.destination); o.start(); o.stop(x.currentTime + (ok ? 0.12 : 0.25));
  } catch { /* bunyi tidak wajib */ }
  try { navigator.vibrate?.(ok ? 60 : [80, 60, 80]); } catch { /* getar tidak wajib */ }
}

/** Satu kode: mencatat Hadir pada sesi yang sedang dibuka. */
export function proses(raw: unknown, k: Konteks): Hasil {
  const AB = k.AB;
  const sid = k.urai(raw);
  if (!sid) return { ok: false, msg: 'Bukan barcode siswa TBSM' };
  const u = k.user(sid);
  if (!u) return { ok: false, msg: 'Siswa tidak ada di daftar akun' };
  if (!k.siswaSekolah(u)) return { ok: false, msg: u.nama + ': bukan siswa sekolah ini' };
  if (u.aktif === false) return { ok: false, msg: u.nama + ': akun nonaktif' };
  if (!k.boleh(AB.rb, AB.j)) return { ok: false, msg: 'Absen kelas khusus wali kelas' };
  let L: { id: string }[] = k.siswa(AB.rb);
  // Rombel terpilih belum punya anggota: pindah otomatis ke rombel siswa yang dipindai.
  if (!L.length) {
    const rk = k.rombelSiswa(u);
    if (rk && rk !== AB.rb) {
      AB.rb = rk; L = k.siswa(AB.rb);
      if (k.cam.d) { k.cam.d.judul = `${k.namaJenis(AB.j)} · ${k.rombelNama(AB.rb)}`; gambarKamera(k); }
    }
  }
  if (!L.some((x) => x.id === sid)) {
    const rn = k.namaRombelSiswa(u);
    return { ok: false, msg: `${u.nama} bukan anggota ${k.rombelNama(AB.rb)}${rn ? ` (rombelnya ${rn})` : ''}` };
  }
  const cur = k.baris(AB.rb, AB.tgl, AB.j)[sid];
  if (cur && cur.s === 'H') return { ok: true, dup: true, msg: `${u.nama} sudah hadir ${cur.m === 'f' ? `(selfie ${cur.jam})` : jam(cur.t)}` };
  if (!k.set(AB.rb, AB.tgl, AB.j, sid, 'H', { m: 's' })) return { ok: false, msg: 'Gagal menyimpan' };
  return { ok: true, msg: u.nama + ' hadir' + (cur ? ` (sebelumnya ${STATUS[cur.s]?.[0]})` : '') };
}

export function catat(AB: D, h: Hasil): void { AB.log.unshift(h); AB.log = AB.log.slice(0, 12); }

export function tolak(k: Konteks): void {
  k.toast(/iPhone|iPad/.test(navigator.userAgent || '')
    ? 'Pemindai cadangan belum terpasang (js/vendor/jsqr.js). Tandai manual dengan tombol status.'
    : 'Pemindai belum didukung peramban ini. Pakai Chrome terbaru, atau tandai manual dengan tombol status.');
}

export function gambarKamera(k: Konteks): void {
  const o = document.getElementById('abscan');
  if (o && k.cam.d && w().AbsensiReact) w().AbsensiReact.kamera(o, k.cam.d);
}
function hitung(k: Konteks): void {
  const cam = k.cam, AB = k.AB;
  if (!cam.d) return;
  if (cam.kait) cam.d.hitung = String(cam.info || '');
  else {
    const R = k.baris(AB.rb, AB.tgl, AB.j), n: { id: string }[] = k.siswa(AB.rb);
    cam.d.hitung = `Hadir ${n.filter((u) => R[u.id] && R[u.id].s === 'H').length} dari ${n.length} siswa`;
  }
  gambarKamera(k);
}
function tampilPesan(h: Hasil, k: Konteks): void {
  const d = k.cam.d;
  if (!d) return;
  d.pesan = (h.ok ? (h.dup ? '• ' : '✓ ') : '✗ ') + h.msg;
  d.nada = h.ok ? (h.dup ? 'dup' : 'ok') : 'bad';
  d.catatan = k.cam.kait ? [] : (k.AB.log as Hasil[]).slice(0, 4).map((x) => ({ teks: String(x.msg), gagal: !x.ok }));
  hitung(k);
}

export function tutupKamera(k: Konteks): void {
  const cam = k.cam;
  cam.on = false; clearTimeout(cam.tm); cam.kait = null; cam.d = null;
  try { cam.stream?.getTracks().forEach((t: MediaStreamTrack) => t.stop()); } catch { /* sudah berhenti */ }
  cam.stream = null;
  document.getElementById('abscan')?.remove();
  k.selesai();
}

/** Sambungan untuk menu lain (Observasi UKK): `kait` menerima isi barcode mentah dan menentukan pesannya. */
export type HasilKait = { ok: boolean; msg: string; selesai?: boolean; dup?: boolean };
export type OpsiPindai = { judul?: string; sub?: string; pesan?: string; kait?: (raw: string) => HasilKait };

export async function kamera(opt: D, k: Konteks): Promise<void> {
  const cam = k.cam, AB = k.AB;
  if (!(await k.muat()) || !k.buatDet()) { tolak(k); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { k.toast('Kamera butuh sambungan aman (https)'); return; }
  if (!w().AbsensiReact) { try { await k.muatReact(); } catch { k.toast('Gagal memuat pemindai. Coba lagi.'); return; } }
  if (document.getElementById('abscan')) return;
  const ov = document.createElement('div');
  ov.id = 'abscan'; ov.className = 'ab-scan';
  cam.kait = opt.kait || null;
  cam.info = opt.info || '';
  cam.d = {
    judul: String(opt.judul || `${k.namaJenis(AB.j)} · ${k.rombelNama(AB.rb)}`), sub: String(opt.sub || k.tgl(AB.tgl)),
    pesan: String(opt.pesan || 'Arahkan kamera ke barcode siswa'), nada: '', hitung: '', catatan: [],
  };
  document.body.appendChild(ov);
  w().AbsensiReact.kamera(ov, cam.d);
  const vid = ov.querySelector('video')!;
  ov.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-ab3="x"]')) k.tutup(); });
  try {
    cam.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
    vid.srcObject = cam.stream; await vid.play();
  } catch (err) {
    k.tutup();
    k.toast((err as Error | null)?.name === 'NotAllowedError' ? 'Izin kamera ditolak. Aktifkan di pengaturan peramban.' : 'Kamera tidak bisa dibuka');
    return;
  }
  cam.det = k.buatDet(); cam.on = true; hitung(k);
  const tik = async () => {
    if (!cam.on) return;
    try {
      if (vid.readyState >= 2) {
        for (const c of await cam.det.detect(vid, 640)) {
          const raw: string = c.rawValue, kini = Date.now();
          if (AB._last[raw] && kini - AB._last[raw] < 2500) continue;
          AB._last[raw] = kini;
          const h: Hasil = cam.kait ? cam.kait(raw) : proses(raw, k);
          bip(h.ok && !h.dup);
          if (!cam.kait) catat(AB, h);
          tampilPesan(h, k);
          if (cam.kait && h.selesai) { cam.on = false; setTimeout(() => k.tutup(), 500); return; }
        }
      }
    } catch { /* bingkai video gagal dibaca: coba lagi */ }
    if (cam.on) cam.tm = setTimeout(tik, 200);
  };
  void tik();
}

/** Scan gambar dari galeri; satu gambar boleh memuat beberapa barcode. */
export async function galeri(files: File[] | null, k: Konteks): Promise<void> {
  if (!files || !files.length) return;
  const det = (await k.muat()) ? k.buatDet() : null;
  if (!det) { tolak(k); return; }
  let ok = 0, dup = 0, gagal = 0;
  k.toast(`Memindai ${files.length} gambar...`);
  for (const f of files) {
    let codes: { rawValue: string }[] = [];
    try { const bm = await gambarDari(f); codes = await det.detect(bm, 1400); bm.close?.(); } catch { codes = []; }
    if (!codes.length) { catat(k.AB, { ok: false, msg: 'Tidak ada barcode terbaca: ' + String(f.name || 'gambar').slice(0, 40) }); gagal++; continue; }
    for (const c of codes) {
      const h = proses(c.rawValue, k);
      catat(k.AB, h);
      if (!h.ok) gagal++; else if (h.dup) dup++; else ok++;
    }
  }
  bip(ok > 0);
  k.toast(`${ok} hadir${dup ? `, ${dup} sudah tercatat` : ''}${gagal ? `, ${gagal} gagal` : ''}`);
  k.selesai();
}
