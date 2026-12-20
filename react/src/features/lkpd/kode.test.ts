import { describe, expect, it } from 'vitest';
import { daftarCp, daftarProdi, kodeBaru, kodeBerikut, kodeLama, kodeSama, kodeUrai, namaCp, namaProdi, normalisasiKode } from './kode';
import type { Konteks, Penyimpanan } from './kode';

const k: Konteks = {
  alias: { 'LKPD-X-05': 'LKPD-DDO-ALT-01', 'LKPD-X-06': 'LKPD-DDO-ALT-02', 'LKPD-XI-17': 'LKPD-TSM-PMT-02' },
  modulBawaan: [{ id: 'LKPD-TSM-PMT-05', alias: ['LKPD-XI-30'] }, { id: 'LKPD-TSM-PMT-06', alias: [] }, { id: 'LKPD-TSM-PMT-07' }],
  modul: [{ id: 'LKPD-TSM-PMT-05' }, { id: 'LKPD-TSM-PMT-09' }, { id: 'LKPD-TSM-PMT-ab' }, { id: null }],
  prodi: { DDO: 'Dasar-Dasar', TSM: 'Teknik Sepeda Motor' },
  cp: { TSM: { PMT: 'Pemeliharaan', ENG: 'Engine' } },
};

describe('kode LKPD', () => {
  it('kodeUrai: pola LKPD-<PRODI>-<CP>-<NN>, kode lama dan nilai aneh tidak lolos', () => {
    expect(kodeUrai('LKPD-TSM-PMT-03')).toEqual({ prodi: 'TSM', cp: 'PMT', nn: '03' });
    expect(kodeUrai('LKPD-X-06')).toBe(null);
    expect(kodeUrai('LKPD-TSM-PMT-3')).toBe(null);
    expect(kodeUrai(null)).toBe(null);
  });
  it('kodeBaru: peta alias, alias pada modul, dan id tidak dikenal apa adanya', () => {
    expect(kodeBaru(k, 'LKPD-X-06')).toBe('LKPD-DDO-ALT-02');
    expect(kodeBaru(k, 'LKPD-XI-30')).toBe('LKPD-TSM-PMT-05');
    expect(kodeBaru(k, 'X-1')).toBe('X-1');
    expect(kodeBaru(k, null)).toBe('');
    expect(kodeBaru(k, 'constructor')).toBe('constructor');
    expect(kodeBaru({}, 'LKPD-X-06')).toBe('LKPD-X-06');
  });
  it('kodeLama: balik dari kode baru; alias pertama modul; kosong bila tidak ada', () => {
    expect(kodeLama(k, 'LKPD-DDO-ALT-02')).toBe('LKPD-X-06');
    expect(kodeLama(k, 'LKPD-X-06')).toBe('LKPD-X-06');
    expect(kodeLama(k, 'LKPD-TSM-PMT-05')).toBe('LKPD-XI-30');
    expect(kodeLama(k, 'LKPD-TSM-PMT-06')).toBe('');
    expect(kodeLama(k, 'tidak-ada')).toBe('');
  });
  it('kodeSama: kode lama dan baru dianggap sama', () => {
    expect(kodeSama(k, 'LKPD-X-06', 'LKPD-DDO-ALT-02')).toBe(true);
    expect(kodeSama(k, 'LKPD-X-06', 'LKPD-X-05')).toBe(false);
  });
  it('nama dan daftar prodi/CP, dengan bawaan bila data tidak ada', () => {
    expect(namaProdi(k, 'TSM')).toBe('Teknik Sepeda Motor');
    expect(namaProdi(k, 'XXX')).toBe('XXX');
    expect(namaCp(k, 'TSM', 'PMT')).toBe('Pemeliharaan');
    expect(namaCp(k, 'TSM', 'ZZZ')).toBe('ZZZ');
    expect(daftarCp(k, 'TSM')).toEqual([['PMT', 'Pemeliharaan'], ['ENG', 'Engine']]);
    expect(daftarCp(k, 'DDO')).toEqual([]);
    expect(daftarProdi({})).toEqual([['DDO', 'DDO'], ['TSM', 'TSM'], ['TKR', 'TKR']]);
  });
  it('kodeBerikut: nomor terbesar dari peta dan modul, 09 menjadi 10, nomor bukan angka diabaikan', () => {
    expect(kodeBerikut(k, 'TSM', 'PMT')).toBe('LKPD-TSM-PMT-10');
    expect(kodeBerikut(k, 'DDO', 'ALT')).toBe('LKPD-DDO-ALT-03');
    expect(kodeBerikut(k, 'TKR', 'ENG')).toBe('LKPD-TKR-ENG-01');
    expect(kodeBerikut({}, 'TSM', 'PMT')).toBe('LKPD-TSM-PMT-01');
  });
  it('normalisasiKode: mengganti kode lama di tempat dan menghitung perubahan', () => {
    const s: Penyimpanan = { lkpd: [{ id: 'h1', moduleId: 'LKPD-X-06' }, null, { id: 'h2' }], lkpdBukti: [{ id: 'b1', moduleId: 'LKPD-X-05' }], lkpdModules: [{ id: 'LKPD-XI-17', moduleId: 'LKPD-XI-17' }, { id: '' }] };
    expect(normalisasiKode(k, s)).toBe(4);
    expect(s.lkpd?.[0]?.moduleId).toBe('LKPD-DDO-ALT-02');
    expect(s.lkpdBukti?.[0]?.moduleId).toBe('LKPD-DDO-ALT-01');
    expect(s.lkpdModules?.[0]).toEqual({ id: 'LKPD-TSM-PMT-02', moduleId: 'LKPD-TSM-PMT-02' });
    expect(normalisasiKode(k, s)).toBe(0);
    expect(normalisasiKode(k, {})).toBe(0);
  });
});
