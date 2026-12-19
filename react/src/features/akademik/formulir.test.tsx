import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IsianProfil, IsianRombel, PanelTugas, STATUS_PEGAWAI } from './Formulir';
import * as I from './inti';
import { lama } from './lama';

// Perbandingan regresi E3: isian yang digambar React harus sama dengan HTML lama (akFormHtml, akTugasHtml di js/akademik.js).
const teksDari = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();
const lepas = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const atribut = (tag: string): Record<string, string> => {
  const o: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-zA-Z-]+)(?:="([^"]*)")?/g)) if (m[1] !== 'input' && m[1] !== 'select') o[m[1].toLowerCase()] = lepas(m[2] ?? '');
  return o;
};
/** Daftar kontrol berurutan: input (nama, tipe, nilai, placeholder) dan select (nama, opsi, opsi terpilih). */
const kontrol = (h: string) => [...h.matchAll(/<input\b[^>]*>|<select\b[^>]*>[\s\S]*?<\/select>/g)].map((m) => {
  const s = m[0];
  if (s.startsWith('<input')) {
    const a = atribut(s.replace(/\/?>$/, ''));
    return { k: 'input', nama: a['data-akf'] || a['data-aktg'], tipe: a.type, nilai: a.value ?? '', ph: a.placeholder ?? '', min: a.min, max: a.max };
  }
  const buka = (s.match(/<select\b[^>]*>/) as RegExpMatchArray)[0];
  const a = atribut(buka.replace(/>$/, ''));
  const opsi = [...s.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((o) => ({ v: atribut(o[1]).value, t: lepas(o[2]), pilih: /\bselected\b/.test(o[1]) }));
  // Peramban menampilkan opsi pertama bila tidak ada yang bertanda selected: samakan agar yang dibandingkan adalah tampilan akhir.
  if (opsi.length && !opsi.some((x) => x.pilih)) opsi[0].pilih = true;
  return { k: 'select', nama: a['data-akf'] || a['data-aktg'], opsi };
});
/** Isi pembungkus #akd-isian pada HTML lama: dari pembukanya sampai sebelum baris tombol Simpan. */
const isian = (h: string) => {
  const a = h.indexOf('id="akd-isian">') + 'id="akd-isian">'.length, b = h.lastIndexOf('</div><div class="row"><button');
  return a > 14 && b > a ? h.slice(a, b) : '';
};

const users = [
  { id: 'g1', nama: 'Karyono, S.T.', roles: ['guru', 'admin'], sekolah: 'ALL', aktif: true, username: 'k' },
  { id: 'g2', nama: 'Darma <Kom>', roles: ['guru'], sekolah: 'DF', aktif: true, username: 'd' },
];
const hasRole = (u: { roles?: string[] }, r: string) => (u.roles || []).indexOf(r) > -1;
const R = (o: I.Rekaman): I.Rekaman => o;
const data: I.Data = {
  tahun: [R({ id: 'th', nama: '2026/2027', semester: 'Ganjil', aktif: true }), R({ id: 'th2', nama: '2025/2026', semester: 'Genap' })],
  kelas: [
    R({ id: 'k1', nama: 'X TSM-1', tingkat: 'X', sekolah: 'MEDINA', tahunId: 'th', waliId: 'g1', anggota: [] }),
    R({ id: 'k2', nama: 'XI "TSM" 2', tingkat: 'XI', sekolah: '', tahunId: 'th', anggota: [] }),
    R({ id: 'k3', nama: 'X TKR-1', tingkat: 'X', sekolah: 'DF', tahunId: 'th', aktif: false, anggota: [] }),
  ],
  mapel: [R({ id: 'm1', nama: 'Pengelolaan <Bengkel>', produktif: true }), R({ id: 'm2', nama: 'Matematika' })],
  tugas: [
    R({ id: 't1', guruId: 'g1', mapelId: 'm1', kelasId: 'k1', jp: 3 }),
    R({ id: 't2', guruId: 'g1', mapelId: 'mx', kelasId: 'kx', jp: '2' }),
    R({ id: 't3', guruId: 'g1', mapelId: 'm1', kelasId: 'k3', jp: 1 }),
  ],
  guru: [],
};
const buat = (peran = 'admin') => {
  const L = lama({
    S: { tab: 'akd-guru', user: { id: 'g1', role: peran }, users }, hasRole, akunTampil: () => true, actRole: () => peran,
    SCH_LIST: { DF: { pendek: 'Darul Fatwa', nama: 'SMK Darul Fatwa' }, MEDINA: { pendek: 'Medina', nama: 'SMK Medina' } }, SCH_URUT: ['DF', 'MEDINA'],
    can: () => true, schAkunOk: () => true,
  });
  L.AKD.D = JSON.parse(JSON.stringify(data));
  return L;
};
const sekolahOps: readonly (readonly [string, string])[] = [['DF', 'SMK Darul Fatwa'], ['MEDINA', 'SMK Medina']];

describe('E3 isian Rombel: React sama dengan akFormHtml', () => {
  for (const o of [
    { id: 'k9', nama: '', tingkat: 'X', sekolah: 'MEDINA', tahunId: 'th', waliId: '', anggota: [], catatan: '', aktif: true },
    { id: 'k1', nama: 'X "TSM" <1> & 2', tingkat: 'XII', sekolah: 'DF', tahunId: 'th2', waliId: 'g2', catatan: "Catatan 'a' & <b>" },
    { id: 'k8', nama: 'Tanpa nilai', tingkat: 'XI', sekolah: 'XYZ', tahunId: 'tak-ada', waliId: 'tak-ada' },
  ]) {
    it('rombel ' + o.nama, () => {
      const L = buat();
      L.AKD.form = { k: 'kelas', o: JSON.parse(JSON.stringify(o)), judul: 'Rombel' };
      const lamaH = isian(L.akFormHtml());
      expect(lamaH.length).toBeGreaterThan(50);
      const baru = html(<IsianRombel o={L.AKD.form.o} tingkat={L.AKTK} sekolah={sekolahOps} tahun={L.AKD.D.tahun}
        guru={L.akGuruListAll().map((u: { id: string; nama: string }) => ({ id: u.id, nama: u.nama }))} />);
      expect(teksDari(baru)).toBe(teksDari(lamaH));
      expect(kontrol(baru)).toEqual(kontrol(lamaH));
      expect(kontrol(baru).filter((x) => x.k === 'select').length).toBe(4);
    });
  }
});

describe('E3 isian Profil guru: React sama dengan akFormHtml', () => {
  for (const o of [
    { id: 'p1', akunId: 'g1', nama: 'Karyono, S.T.', nip: '', nuptk: '', status: '', pendidikan: '', bidang: '', sertifikasi: '', tugasTambahan: '', catatan: '' },
    { id: 'p2', akunId: 'g2', nama: 'Darma <Kom> & "Ko"', nip: '1999', nuptk: '2888', status: 'GTY', pendidikan: 'S2', bidang: 'Otomotif', sertifikasi: "Asesor 'SKKNI'", tugasTambahan: 'Kaprodi <TSM>', catatan: 'x' },
  ]) {
    it('profil ' + o.nama, () => {
      const L = buat();
      L.AKD.form = { k: 'guru', o: JSON.parse(JSON.stringify(o)), judul: 'Profil guru' };
      const lamaH = isian(L.akFormHtml()), baru = html(<IsianProfil o={L.AKD.form.o} />);
      expect(teksDari(baru)).toBe(teksDari(lamaH));
      expect(kontrol(baru)).toEqual(kontrol(lamaH));
      expect(kontrol(baru).length).toBe(8);
    });
  }
  it('daftar status kepegawaian sama dengan HTML lama', () => {
    const L = buat();
    L.AKD.form = { k: 'guru', o: { id: 'p', nama: 'A', status: 'ASN' }, judul: 'x' };
    const s = kontrol(isian(L.akFormHtml())).find((x) => x.nama === 'status');
    expect(s && s.opsi && s.opsi.map((x) => [x.v, x.t])).toEqual(STATUS_PEGAWAI.map((x) => [x[0], x[1]]));
  });
});

describe('E3 panel Tugas mengajar: React sama dengan akTugasHtml', () => {
  const aksi = (h: string) => [...h.matchAll(/data-akd="([^"]+)"(?: data-id="([^"]*)")?/g)].map((m) => m.slice(1).join('|'));
  for (const peran of ['admin', 'guru']) {
    for (const f of [{}, { mapelId: 'm1', kelasId: 'k2', jp: 4 }]) {
      it('tugas, peran ' + peran + ' ' + JSON.stringify(f), () => {
        const L = buat(peran);
        L.AKD.tg = 'g1'; L.AKD.tgf = JSON.parse(JSON.stringify(f));
        const lamaH = L.akTugasHtml('g1'), ed = peran === 'admin';
        const mapel = ed ? L.akAktif(L.akMapelAll()).filter(L.akLeaf).filter(L.akProduktif).map((m: I.Rekaman) => ({ id: m.id, nama: m.nama as string })) : [];
        const baru = html(<PanelTugas nama="Karyono, S.T." d={L.AKD.D} tugas={L.akTugasGuru('g1')} edit={ed} mapel={mapel}
          rombel={ed ? L.akAktif(L.akKelasAll()) : []} f={L.AKD.tgf} sek={L.akPetaSek()} />);
        expect(teksDari(baru)).toBe(teksDari(lamaH));
        expect(aksi(baru)).toEqual(aksi(lamaH));
        expect(kontrol(baru)).toEqual(kontrol(lamaH));
        expect(/tidak berlaku/.test(baru)).toBe(true); // t3 pada rombel arsip dan t2 pada rombel hilang
        expect(/\(mapel dihapus\)/.test(baru) && /\(rombel dihapus\)/.test(baru)).toBe(true);
        expect(kontrol(baru).length).toBe(ed ? 3 : 0);
      });
    }
  }
});
