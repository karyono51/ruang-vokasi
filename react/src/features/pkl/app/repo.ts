import { pkJam, pkSlug, pkUser } from './dataOrang';
/* Akses koleksi PKL (pola Repository). Aturan izin, server, dan kueri ada di ../repo.ts (bundel pkl-inti). */
export const PKC: Record<string, string> = { tempat: 'pkl', tugas: 'pkl_tugas', absen: 'pkl_catat', jurnal: 'pkl_catat', kunjungan: 'pkl_nilai', nilai: 'pkl_nilai', cek: 'pkl_nilai', koreksi: 'pkl_nilai', koreksisiswa: 'pkl', setelan: 'pkl', info: 'pkl' };
export const PK_KOLEKSI = ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'];

export function pkRepoEnv() {
  return { db: CFG.DB, staf: () => isStaff(), norm: (s: unknown) => schNorm(s), cloud: Cloud, appwrite: () => Appwrite,
    server: typeof ldCall === 'function' ? ldCall : undefined, timpa: pkRepoTimpa };
}
export function pkRepoKueri(staf: unknown, me: string, sejak?: Record<string, string> | null) { return PklInti.repoKueri(Appwrite.Query, staf, me, sejak); }
export function pkBuat(col: string, id: string, data: Dok) { return PklInti.repoBuat(pkRepoEnv(), col, id, data); }
export function pkLewatServer(p: Dok) { return PklInti.repoLewatServer(pkRepoEnv(), p); }
/* Operasi per dokumen. pkl_catat lewat fungsi server bila tersedia (siswa); galat diteruskan ke pemanggil. */
export function pkRepoAmbil(col: string, id: string) { return PklInti.repoAmbil(CFG.DB, Cloud, col, id); }
export function pkRepoTimpa(col: string, id: string, data: Dok): Promise<unknown> { return PklInti.repoTimpa(CFG.DB, Cloud, col, id, data) as Promise<unknown>; }
export function pkRepoBaru(col: string, id: string, data: Dok) { return PklInti.repoBaru(pkRepoEnv(), col, id, data); }
export function pkRepoUbah(col: string, id: string, data: Dok) { return PklInti.repoUbah(pkRepoEnv(), col, id, data); }
export function pkRepoHapus(col: string, id: string) { return PklInti.repoHapus(pkRepoEnv(), col, id); }
/* Server Drive (foto, PKS, tautan peta) dan daftar dokumen: satu-satunya pintu dari modul PKL. */
export function pkRepoDrive(p: Dok) { return ldCall!(p); }
export function pkRepoDaftar(col: string, q: Dok) { return Cloud.list(col, q); }
export async function pkUploadFoto(o: Dok) {
  await PklInti.repoUnggahFoto({ aktif: () => Cloud.on && !PKD.off && typeof ldCall === 'function', kirim: pkRepoDrive,
    pengguna: (sid: Dok) => pkUser(sid) || S.user || {}, slug: pkSlug as Dok, jam: pkJam as Dok,
    simpan: (id: string, foto: unknown) => { PKD.cache[id] = foto; }, matikan: () => { PKD.off = true; } }, o);
}
