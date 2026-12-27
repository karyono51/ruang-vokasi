// Akses koleksi PKL (pola Repository). Semua layanan disuntikkan lewat Lingkungan, jadi tidak membaca data global.
// Dibangun ke js/pkl-inti.js; js/pkl-repo.js tinggal menyediakan lingkungannya.

type Data = Record<string, unknown>;
type Galat = { code?: number; status?: number; message?: string };
type Izin = (peran: string) => string;

export type Lingkungan = {
  db: string;
  staf: () => unknown;
  norm: (sekolah: unknown) => string;
  cloud: {
    authId?: string;
    db: { createDocument(db: string, col: string, id: string, data: Data, izin?: string[]): Promise<unknown> };
    remove(col: string, id: string): Promise<unknown>;
  };
  appwrite: () => {
    Permission: { read: Izin; update: Izin; delete: Izin };
    Role: { label(l: string): string; user?: (id: string) => string };
  };
  server?: (p: Data) => Promise<unknown>;
  timpa: (col: string, id: string, data: Data) => Promise<unknown>;
};

export const PKL_KOLEKSI = ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'];

type Kueri = { greaterThan(a: string, v: string): string; equal(a: string, v: unknown[]): string };

/** Daftar [koleksi, kueri] sekali muat. Staf: semua koleksi, hanya yang berubah bila sejak diisi. Siswa: miliknya saja. */
export function repoKueri(Q: Kueri, staf: unknown, me: string, sejak?: Record<string, string> | null): [string, string[]][] {
  if (staf) return PKL_KOLEKSI.map((c): [string, string[]] => [c,
    sejak && sejak[c] ? [Q.greaterThan('$updatedAt', new Date(Date.parse(sejak[c]) - 15000).toISOString())] : []]);
  return [
    ['pkl', [Q.equal('jenis', ['tempat', 'setelan'])]],
    ['pkl', [Q.equal('sid', [me])]],
    ['pkl_tugas', [Q.equal('sid', [me])]],
    ['pkl_catat', [Q.equal('sid', [me]), Q.equal('jenis', ['absen', 'jurnal', 'koreksi'])]],
  ];
}

const LABEL: Record<string, string> = { MEDINA: 'medina', DF: 'darulfatwa' };

export async function repoBuat(L: Lingkungan, col: string, id: string, data: Data): Promise<unknown> {
  const st = (col === 'pkl_catat' || col === 'pkl_nilai') && L.staf();
  const l = st ? LABEL[L.norm(data.sekolah)] : undefined;
  if (st) {
    const { Permission: P, Role: R } = L.appwrite();
    let sek: string[] = [], diri: string[] = [];
    if (l) { const r = R.label(l); sek = [P.read(r), P.update(r), P.delete(r)]; }
    if (L.cloud.authId && R.user) { const u = R.user(L.cloud.authId); diri = [P.read(u), P.update(u), P.delete(u)]; }
    if (sek.length || diri.length) {
      // 401 = login staf belum berlabel sekolah: coba izin pembuat saja, lalu simpan seperti biasa; alat izin-sekolah melengkapinya
      try { return await L.cloud.db.createDocument(L.db, col, id, data, sek.concat(diri)); }
      catch (e) { if (!e || (e as Galat).code !== 401) throw e; }
      if (sek.length && diri.length) {
        try { return await L.cloud.db.createDocument(L.db, col, id, data, diri); }
        catch (e) { if (!e || (e as Galat).code !== 401) throw e; }
      }
    }
  }
  return L.cloud.db.createDocument(L.db, col, id, data);
}

export async function repoLewatServer(L: Lingkungan, p: Data): Promise<boolean> {
  if (L.staf() || !L.server) return false;
  try { await L.server(p); return true; }
  catch (e) {
    const g = e as Galat;
    if (/Aksi tidak dikenal|could not be found/.test(g.message || '')) return false;
    if (g.status === 409) g.code = 409;
    throw e;
  }
}

const lewat = async (L: Lingkungan, col: string, p: Data) => col === 'pkl_catat' && await repoLewatServer(L, p);

/* koreksi ditulis server supaya siswa pemiliknya mendapat izin baca; tanpa jalur cadangan */
const simpanKoreksi = async (L: Lingkungan, id: string, data: Data) => {
  if (data.jenis !== 'koreksi') return false;
  if (!L.server) throw new Error('Server belum tersedia.');
  await L.server({ action: 'koreksi', id, data });
  return true;
};

/* nilai, kunjungan, kelengkapan ditulis server agar izinnya langsung per pembimbing; false = Function lama, pakai jalur langsung */
const simpanNilai = async (L: Lingkungan, col: string, id: string, data: Data) => {
  if (col !== 'pkl_nilai' || !['nilai', 'kunjungan', 'cek'].includes(String(data.jenis)) || !L.staf() || !L.server) return false;
  try { await L.server({ action: 'pkl-nilai', id, data }); return true; }
  catch (e) {
    if (/Aksi tidak dikenal|could not be found/.test((e as Galat).message || '')) return false;
    throw e;
  }
};

/* penempatan tersimpan: minta server memasang label pembimbing. Tidak menahan atau menggagalkan simpan;
   bila gagal dicoba lagi pada simpan berikutnya (cadangan: tools/label-sekolah.mjs). */
const sudahLabel = new Set<string>();
const labelGuru = (L: Lingkungan, col: string, data: Data) => {
  if (col !== 'pkl_tugas' || data.jenis !== 'tugas' || !L.staf() || !L.server) return;
  let id = '';
  try { id = String((JSON.parse(String(data.payload || '{}')) as Data).guruId || ''); } catch { return; }
  if (!id || sudahLabel.has(id)) return;
  sudahLabel.add(id);
  L.server({ action: 'label-pembimbing', guruIds: [id] }).catch((e: unknown) => {
    sudahLabel.delete(id);
    console.warn('Label pembimbing belum terpasang:', (e as Galat).message);
  });
};

export async function repoBaru(L: Lingkungan, col: string, id: string, data: Data): Promise<void> {
  if (await simpanKoreksi(L, id, data) || await simpanNilai(L, col, id, data)) return;
  if (!await lewat(L, col, { action: 'catat', id, data })) await repoBuat(L, col, id, data);
  labelGuru(L, col, data);
}
export async function repoUbah(L: Lingkungan, col: string, id: string, data: Data): Promise<void> {
  if (await simpanKoreksi(L, id, data) || await simpanNilai(L, col, id, data)) return;
  if (!await lewat(L, col, { action: 'catat', id, data })) await L.timpa(col, id, data);
  labelGuru(L, col, data);
}
export async function repoHapus(L: Lingkungan, col: string, id: string): Promise<unknown> {
  return await lewat(L, col, { action: 'catat', id, hapus: 1 }) || await L.cloud.remove(col, id);
}

export type LingkunganFoto = {
  aktif: () => unknown;
  kirim: (p: Data) => Promise<unknown>;
  pengguna: (sid: unknown) => { kelas?: unknown; nama?: unknown };
  slug: (x: unknown, n: number) => string;
  jam: (ts: unknown) => string;
  simpan: (fileId: string, foto: string) => void;
  matikan: () => void;
};

/** Unggah foto data: ke Drive, lalu ganti isinya dengan rujukan drive:<id>. Fungsi server yang belum ada mematikan Drive. */
export async function repoUnggahFoto(L: LingkunganFoto, o: Data): Promise<void> {
  const foto = o.foto;
  if (!L.aktif() || typeof foto !== 'string' || !foto.startsWith('data:')) return;
  const u = L.pengguna(o.sid);
  const waktu = String(o.tanggal || '').replace(/-/g, '') + '-' + String(o.jam || L.jam(o.ts)).replace(':', '');
  const nama = [o.rb ? 'ABSEN' : 'PKL', L.slug(o.kelas || u.kelas, 8), L.slug(o.nama || u.nama, 30), o.tipe || 'jurnal',
    waktu, L.slug(String(o.id).slice(-4), 4)].filter(Boolean).join('_');
  try {
    const r = await L.kirim({ action: 'upload', data: foto, nama }) as { fileId: string };
    L.simpan(r.fileId, foto);
    o.foto = 'drive:' + r.fileId;
  } catch (e) {
    const g = e as Galat | null;
    if (g && (g.code === 404 || /could not be found|not found/i.test(g.message || '')) && !g.status) { L.matikan(); return; }
    throw e;
  }
}

type Dok = { db: { getDocument: (db: string, col: string, id: string) => unknown; updateDocument: (db: string, col: string, id: string, data: object) => unknown } };
/** Baca dan timpa satu dokumen. */
export const repoAmbil = (db: string, cloud: Dok, col: string, id: string) => cloud.db.getDocument(db, col, id);
export const repoTimpa = (db: string, cloud: Dok, col: string, id: string, data: object) => cloud.db.updateDocument(db, col, id, data);
