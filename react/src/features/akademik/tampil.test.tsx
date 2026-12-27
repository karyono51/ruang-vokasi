import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DaftarGuru, DasborGuru } from './Guru';
import { DaftarRombel } from './Rombel';
import * as I from './inti';
import { lama } from './lama';

// Perbandingan regresi E2: HTML yang digambar React harus bermakna sama dengan HTML lama (js/akademik.js).
const teksDari = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const aksi = (h: string) => [...h.matchAll(/data-akd="([^"]+)"(?: data-id="([^"]*)")?(?: data-k="([^"]*)")?/g)].map((m) => m.slice(1).join('|'));

const SEK: Record<string, string> = { DF: 'Darul Fatwa', MEDINA: 'Medina' };
const users = [
  { id: 'g1', nama: 'Karyono, S.T.', email: '2603039008@uh.com', username: '2603039008', roles: ['guru', 'admin'], sekolah: 'ALL', aktif: true },
  { id: 'g2', nama: 'Darma Pramana, S.<Kom>', email: 'darma@smk.sch.id', username: 'darma', roles: ['guru'], sekolah: 'DF', aktif: true },
  { id: 'g3', nama: 'Siti', email: '', username: '19.99,01', roles: ['guru'], sekolah: '', aktif: true },
  { id: 'g4', nama: 'Rina', email: 'rina@x.id', username: 'rina', roles: ['guru'], sekolah: 'MEDINA', aktif: true },
  { id: 's1', nama: 'Siswa A', roles: ['siswa'], sekolah: 'MEDINA', kelas: 'X', aktif: true, username: '26271001' },
  { id: 's2', nama: 'Siswa B', roles: ['siswa'], sekolah: 'MEDINA', kelas: 'X', aktif: true, username: '26271002' },
];
const hasRole = (u: { roles?: string[] }, r: string) => (u.roles || []).indexOf(r) > -1;
const unAngka = (s: unknown) => { const t = String(s == null ? '' : s).trim(); return /\d/.test(t) && /^[\d.,\s]+$/.test(t) ? t.replace(/\D/g, '') : t; };
const R = (o: I.Rekaman): I.Rekaman => o;
const data: I.Data = {
  tahun: [R({ id: 'th', nama: '2026/2027', semester: 'Ganjil', aktif: true })],
  kelas: [
    R({ id: 'k1', nama: 'X TSM-1', tingkat: 'X', sekolah: 'MEDINA', tahunId: 'th', waliId: 'g1', anggota: ['s1', 's2'] }),
    R({ id: 'k2', nama: 'XI TSM-2', tingkat: 'XI', sekolah: '', tahunId: 'th', waliId: 'gx', anggota: [] }),
    R({ id: 'k3', nama: 'X TKR-1', tingkat: 'X', sekolah: 'DF', tahunId: 'th', aktif: false, anggota: [] }),
  ],
  mapel: ['A', 'B', 'C', 'D', 'E', 'F'].map((n, i) => R({ id: 'm' + i, nama: 'Mapel ' + n })),
  tugas: [
    ...['m0', 'm1', 'm2', 'm3', 'm4', 'm5'].map((m, i) => R({ id: 't' + i, guruId: 'g1', mapelId: m, kelasId: 'k1', jp: 2 })),
    R({ id: 'tz', guruId: 'g4', mapelId: 'm0', kelasId: 'k2', jp: '3' }), R({ id: 'tq', guruId: 'g2', mapelId: 'mHilang', kelasId: 'k1', jp: 1 }),
  ],
  guru: [R({ id: 'p1', akunId: 'g1', nip: '1999', nuptk: '2888', tugasTambahan: 'Kaprodi <TSM>' })],
};
// Tiruan schAkunOk (js/sekolah.js): rombel tanpa sekolah atau sekolah tak dikenal terlihat di semua; selain itu harus sama dengan sekolah dibuka.
const okSekolah = (dibuka: string) => (o: { sekolah?: unknown }): boolean => { const s = String(o.sekolah || '').toUpperCase(); return !dibuka || !SEK[s] || s === dibuka; };
const buat = (peran: string, sebagai = 'g1', dibuka = '') => {
  const L = lama({
    S: { tab: 'akd-guru', user: { id: sebagai, role: peran }, users }, hasRole, unAngka, akunTampil: () => true, akunHitung: () => true, actRole: () => peran,
    SCH_LIST: { DF: { pendek: 'Darul Fatwa' }, MEDINA: { pendek: 'Medina' } }, can: () => true,
    schAkunOk: okSekolah(dibuka),
  });
  L.AKD.D = JSON.parse(JSON.stringify(data));
  return L;
};
const akun = (L: ReturnType<typeof buat>): I.AkunGuru[] => L.akAkunGuru();
const profil = (): Record<string, I.ProfilSdm> => ({ g1: { nip: '1999', nuptk: '2888', tugasTambahan: 'Kaprodi <TSM>' } });

describe('E2 guru: React sama dengan js/akademik.js', () => {
  for (const peran of ['admin', 'guru']) {
    it('kartu guru, peran ' + peran, () => {
      const L = buat(peran);
      const lamaH = L.akGuruCards(), d = L.AKD.D as I.Data, ed = peran === 'admin';
      const baru = html(<DaftarGuru d={d} guru={akun(L)} q="" edit={ed} tambahAkun sek={SEK} profil={profil()} />);
      expect(teksDari(baru)).toBe(teksDari(lamaH));
      expect(aksi(baru)).toEqual(aksi(lamaH));
      expect((baru.match(/class="card"/g) || []).length).toBe((lamaH.match(/class="card"/g) || []).length);
    });
  }
  it('pencarian dan keadaan kosong', () => {
    const L = buat('admin'); const d = L.AKD.D as I.Data;
    for (const q of ['', 'darma', 'KARYONO', 'smk.sch', 'tidak-ada', 'x']) {
      L.AKD.q = q;
      const baru = html(<DaftarGuru d={d} guru={akun(L)} q={q} edit tambahAkun sek={SEK} profil={profil()} />);
      expect(teksDari(baru)).toBe(teksDari(L.akGuruCards()));
    }
    L.AKD.q = 'tidak-ada';
    expect(teksDari(html(<DaftarGuru d={d} guru={akun(L)} q="tidak-ada" edit={false} tambahAkun={false} sek={SEK} profil={{}} />))).toBe('Belum ada guru yang cocok. Akun guru dibuat oleh Admin.');
  });
  it('angka ringkasan', () => {
    const L = buat('admin'); const d = L.AKD.D as I.Data;
    const r = I.ringkasGuru(d, akun(L));
    expect(r.guru).toBe(L.akGuruList().length);
    expect(r.jp).toBe(akun(L).reduce((s, u) => s + L.akJp(u.id), 0));
    expect(r.bertugas).toBe(akun(L).filter((u) => L.akTugasGuruAktif(u.id).length).length);
    expect(r.jp).toBeGreaterThan(0);
    expect(teksDari(html(<DasborGuru d={d} guru={akun(L)} />))).toBe(`Guru ${r.guru} Sudah bertugas ${r.bertugas} Total JP/minggu ${r.jp}`);
  });
  it('label wali hanya dari rombel sekolah yang dibuka (tanpa akhiran sekolah)', () => {
    const g1 = (L: ReturnType<typeof buat>) => akun(L).find((u) => u.id === 'g1') as I.AkunGuru;
    // Sekolah dibuka = DF: rombel X TSM-1 milik MEDINA tidak boleh memberi label wali.
    const df = buat('admin', 'g1', 'DF'); const dDf = df.AKD.D as I.Data;
    const lamaDf = df.akGuruCards(), kelasDf = dDf.kelas.filter(okSekolah('DF'));
    expect(lamaDf).not.toMatch(/Wali X TSM-1/);
    expect(I.kartuGuru(dDf, g1(df), null, SEK, kelasDf).wali).toEqual([]);
    const baruDf = html(<DaftarGuru d={dDf} guru={akun(df)} q="" edit tambahAkun sek={SEK} profil={profil()} kelasWali={kelasDf} />);
    expect(teksDari(baruDf)).toBe(teksDari(lamaDf));
    // Sekolah dibuka = MEDINA: label muncul, tanpa akhiran.
    const md = buat('admin', 'g1', 'MEDINA'); const dMd = md.AKD.D as I.Data; const kelasMd = dMd.kelas.filter(okSekolah('MEDINA'));
    expect(md.akGuruCards()).toMatch(/Wali X TSM-1<\/span>/);
    expect(I.kartuGuru(dMd, g1(md), null, SEK, kelasMd).wali).toEqual(['Wali X TSM-1']);
    expect(teksDari(html(<DaftarGuru d={dMd} guru={akun(md)} q="" edit tambahAkun sek={SEK} profil={profil()} kelasWali={kelasMd} />))).toBe(teksDari(md.akGuruCards()));
    // Rombel tanpa sekolah terlihat di semua sekolah.
    expect(I.kartuGuru({ ...dDf, kelas: [{ ...dDf.kelas[1], waliId: 'g4' }] }, akun(md).find((u) => u.id === 'g4') as I.AkunGuru, null, SEK).wali).toEqual(['Wali XI TSM-2']);
  });
  it('teks bahaya di-escape (tidak jadi markup)', () => {
    const L = buat('admin'); const d = L.AKD.D as I.Data;
    const baru = html(<DaftarGuru d={d} guru={akun(L)} q="" edit tambahAkun sek={SEK} profil={profil()} />);
    expect(baru).not.toContain('<Kom>'); expect(baru).not.toContain('<TSM>'); expect(baru).toContain('&lt;Kom&gt;');
  });
});

describe('E2 rombel: React sama dengan js/akademik.js', () => {
  for (const peran of ['admin', 'guru']) for (const tf of ['ALL', 'X', 'XII']) {
    it(`kartu rombel, peran ${peran}, tingkat ${tf}`, () => {
      const L = buat(peran); L.AKD.tf = tf; const d = L.AKD.D as I.Data;
      const kl = L.akKelasTampil() as I.Rekaman[], jumlah: Record<string, number> = {}, nama: Record<string, string> = {};
      kl.forEach((k) => { jumlah[k.id] = L.akSiswaRombel(k).length; if (k.waliId) nama[k.waliId as string] = L.akNamaUser(k.waliId); I.tugasKelas(d.tugas, k.id).forEach((t) => { nama[t.guruId as string] = L.akNamaUser(t.guruId); }); });
      const baru = html(<DaftarRombel d={d} kelas={kl} jumlah={jumlah} nama={nama} edit={peran === 'admin'} sek={SEK} kosong={peran === 'admin' ? 'Belum ada rombel. Ketuk Sinkronkan dari akun untuk membuat rombel awal dari data siswa.' : 'Belum ada rombel. '} />);
      const lamaH = L.akRombelCards();
      expect(teksDari(baru)).toBe(teksDari(lamaH));
      expect(aksi(baru)).toEqual(aksi(lamaH));
    });
  }
});
