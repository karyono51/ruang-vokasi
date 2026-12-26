import { describe, expect, it } from 'vitest';
import { pilih } from './isiForm';

const tugas = () => [{ tempatId: 'a', guruId: 'g1', status: 'aktif' }, { tempatId: 'b', guruId: 'g2', status: 'dibatalkan' }];
const ganti = (PK: { fk: string; f: Record<string, string> }, v: string) => pilih(PK, { dataset: { pkl: 'tempatId' }, value: v }, () => ({}), tugas, () => {}, () => {});

describe('pembimbing ikut bengkel', () => {
  it('terisi, kosong lagi bila bengkel tanpa pembimbing', () => {
    const PK = { fk: 'tugas', f: {} as Record<string, string> };
    ganti(PK, 'a'); expect(PK.f.guruId).toBe('g1');
    ganti(PK, 'b'); expect(PK.f.guruId).toBe('');
  });
  it('pilihan sendiri tidak ditimpa', () => {
    const PK = { fk: 'tugas', f: { guruId: 'g9' } as Record<string, string> };
    ganti(PK, 'a'); expect(PK.f.guruId).toBe('g9');
  });
});
