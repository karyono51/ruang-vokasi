/* Isian formulir PKL: pilihan yang memicu isian lain, ketikan, foto jurnal, teks nilai akhir, dan draf.
   Padanan PK_HOOK, pkField, pkNilaiTeks, pkDrafData, pkDrafLanjut, dan penangan input/change formulir di js/pkl.js. */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Data = any;

/** Pilihan yang memicu perubahan isian lain. true = formulir perlu digambar ulang. */
const guruOtomatis = new WeakMap<object, string>();

/** Pembimbing terakhir di bengkel: penempatan aktif lebih dulu, lalu tanggal mulai terbaru. */
export function pembimbingTempat(tempatId: string, tugas: Data[]): string {
  const nilai = (x: Data) => (x.status === 'aktif' ? '1' : '0') + (x.mulai || '');
  const ada = tugas.filter((x) => x.tempatId === tempatId && x.guruId && x.status !== 'dibatalkan');
  return ada.sort((a, b) => nilai(b).localeCompare(nilai(a)))[0]?.guruId || '';
}

function kait(fk: string, k: string, f: Data, v: string, tempat: (id: string) => Data, tugas: () => Data[]): boolean {
  if (k !== 'tempatId') return false;
  if (fk === 'tugas') {
    const tp = tempat(v);
    if (tp && !f.instruktur) f.instruktur = tp.instruktur || '';
    // pembimbing ikut bengkel; pilihan yang dibuat sendiri tidak ditimpa
    if (!f.guruId || guruOtomatis.get(f) === f.guruId) {
      const g = pembimbingTempat(v, tugas());
      if (g || f.guruId) f.guruId = g;
      guruOtomatis.set(f, g);
    }
    return true;
  }
  if (fk !== 'kunjungan' || f.guruId) return false;
  const g = tugas().filter((x) => x.tempatId === v && x.status === 'aktif' && x.guruId)[0];
  if (!g) return false;
  f.guruId = g.guruId;
  return true;
}

/** Keterangan di bawah daftar pilihan mengikuti pilihan yang aktif. */
function keterangan(t: Data) {
  try {
    const op = t.options && t.options[t.selectedIndex], el = t.parentNode?.querySelector?.('[data-pkket]');
    if (!el) return;
    const k = op?.getAttribute?.('data-ket') || '';
    el.textContent = k; el.hidden = !k;
  } catch { /* keterangan hanya pemanis */ }
}

export function pilih(PK: Data, t: Data, tempat: (id: string) => Data, tugas: () => Data[], tunda: () => void, gambar: () => void) {
  const k: string = t.dataset.pkl;
  PK.f[k] = t.value;
  if (PK.mode === 'form') tunda();
  if (kait(PK.fk, k, PK.f, t.value, tempat, tugas)) gambar(); else keterangan(t);
}

/** Ketikan di formulir. Koordinat Google Maps di kolom Lintang dipecah ke Lintang dan Bujur. */
export function ketik(PK: Data, t: Data, baca: (v: string) => number[] | null, isi: (a: number, b: number, m: string) => void, tunda: () => void, nilai: () => string) {
  const k: string = t.dataset.pkl;
  if (k === 'lat' && PK.fk === 'tempat' && PK.f) {
    const p = baca(t.value);
    if (p) { isi(p[0], p[1], 'Koordinat dari Google Maps terbaca.'); return; }
  }
  if (!k || !PK.f) return;
  PK.f[k] = t.value;
  if (PK.mode === 'form') tunda();
  if (PK.fk === 'nilai' && /^tp[1-4]$/.test(k)) {
    const el = document.getElementById('pk-na');
    if (el) el.innerHTML = nilai();
  }
}

/** Kolom foto kegiatan pada jurnal. */
export function foto(label: string, v: unknown, wajib: unknown, src: string, ikon: string, esc: (s: string) => string): string {
  return '<div class="f">' + esc(label) + (wajib ? ' *' : ' (opsional)') + '<div class="pk-row">' +
    (src ? '<img class="pk-pv" src="' + src + '" alt="Foto kegiatan">' : '<div class="pk-pv pk-kosong">' + (v ? 'Foto tersimpan' : wajib ? 'Foto wajib' : 'Belum ada foto') + '</div>') +
    '<div style="display:grid;gap:8px"><button type="button" class="btn primary" data-act="pkl-fotoj">' + ikon + ' ' + (v ? 'Ganti foto' : 'Ambil / pilih foto') + '</button>' +
    (v ? '<button type="button" class="btn small danger" data-act="pkl-fotoj-hapus">Hapus foto</button>' : '') +
    '<input type="file" accept="image/*" data-pklfotoj hidden></div></div></div>';
}

export const nilaiTeks = (v: number | null, predikat: (v: number) => string): string =>
  v == null ? 'Nilai akhir: isi minimal satu TP (rata-rata keempat TP).' : 'Nilai akhir (rata-rata TP yang terisi): <b>' + v + '</b> · ' + predikat(v);

/** Kartu draf yang tersimpan di perangkat. */
export function draf(d: Data, nama: Record<string, string>) {
  if (!d) return null;
  const w = new Date(d.ts);
  return { nama: nama[d.k] || d.k, jam: isNaN(w.getTime()) ? '' : w.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) };
}

export function lanjutDraf(PK: Data, d: Data, buka: (k: string, id?: string) => void, gambar: () => void) {
  if (!d) return;
  buka(d.k, d.id || undefined);
  Object.assign(PK.f, d.f);
  PK.fno = (PK.fno || 0) + 1; PK.drafKotor = 1;
  gambar();
}
