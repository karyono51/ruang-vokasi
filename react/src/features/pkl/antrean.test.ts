import { describe, expect, it } from 'vitest';
import { bukanMilik, idAbsenTetap, kemas, sekali, urai } from './antrean';

describe('antrean PKL', () => {
  it('kemas lalu urai mempertahankan isi', () => {
    const d = kemas('jurnal', { id: 'j1', sid: 's1', pm: 's1', d: 1, isi: 'a' }, 's1');
    expect(d.payload).not.toContain('pm');
    expect(urai({ ...d, $id: 'j1' })).toMatchObject({ id: 'j1', isi: 'a', r: 1, d: 0 });
  });
  it('milik dan ID tetap', () => {
    expect(bukanMilik({ pm: 's1' }, 's2', 'siswa')).toBe(true);
    expect(idAbsenTetap('absen', 'p_20261224ms1')).toBe(true);
  });
  it('permintaan kembar hanya sekali', async () => {
    let n = 0; const o = { id: 'a', ts: 1 }, f = async () => { n++; return true; };
    await Promise.all([sekali('absen', o, f), sekali('absen', o, f)]);
    expect(n).toBe(1);
  });
});
