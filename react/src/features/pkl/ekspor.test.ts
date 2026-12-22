import { describe, expect, it } from 'vitest';
import { tabelEkspor, type Lingkungan } from './ekspor';

const E = { ft: '', pkoList: () => [], pkoSaringTeks: () => '', pkoKode: () => 'medina', pkToday: () => '2026-12-22', pkTP: () => ['a', 'b', 'c', 'd'] } as unknown as Lingkungan;

describe('tabel ekspor PKL', () => {
  it('tab tidak dikenal kosong', () => { expect(tabelEkspor(E, 'ngawur')).toMatchObject({ n: 0, x: [], p: null }); });
  it('monitoring: judul kolom dan nama berkas PDF', () => {
    const t = tabelEkspor(E, 'kunjungan');
    expect(t.x[0][1][0][0]).toBe('Tanggal');
    expect(t.p?.file).toBe('Monitoring-PKL-medina-2026-12-22');
  });
});
