import { describe, expect, it } from 'vitest';
import { saring, type AlatSaring } from './saring';

const A: AlatSaring = {
  kelas: (o) => String(o.kelas || ''), namaSiswa: (o) => String(o.nama), namaTempat: (id) => 'Bengkel ' + id,
  guru: () => null, berkoordinat: (o) => o.lat, statusPks: () => ['ok', 'Berlaku'],
  kunjunganAkhir: () => null, hariSejak: () => null, terisiJalan: () => 0,
};
const aturan = { atribut: ['tempat'], label: { tempat: ['Tempat PKL', 'Semua tempat'] }, tetap: {}, satuan: 'jurnal' };

describe('saring daftar PKL', () => {
  const data = [{ tempatId: 'b' }, { tempatId: 'a' }, { tempatId: 'b' }];
  it('mengurutkan pilihan, memberi jumlah, dan menyaring', () => {
    const h = saring(A, aturan, { tempat: 'b' }, data);
    expect(h.list).toHaveLength(2);
    expect(h.aktif).toBe(1);
    expect(h.item[0].opsi.map((o) => o.l + '|' + o.ket)).toEqual(['Semua tempat|', 'Bengkel a|1 jurnal', 'Bengkel b|2 jurnal']);
  });
  it('mengosongkan pilihan yang nilainya sudah tidak ada', () => {
    const pilihan = { tempat: 'z' };
    expect(saring(A, aturan, pilihan, data).list).toHaveLength(3);
    expect(pilihan.tempat).toBe('');
  });
  it('tanpa data tidak membuat saringan', () => {
    expect(saring(A, aturan, {}, []).item).toEqual([]);
  });
});
