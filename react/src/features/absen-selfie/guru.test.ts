import { describe, expect, it } from 'vitest';
import { barisLink, gabungHari, kelompokGanda, kepalaHari, linkSiswa, periksaWaktu, ringkasCatatan, selisihDaftar, statusHari } from './guru';

const c = (id: string, tipe: string, jam: string, extra = {}) => ({ id, sid: 's1', tanggal: '2026-12-03', tipe, jam, ...extra });

describe('data guru absen selfie', () => {
  it('status harian dan keterangan ganda', () => {
    expect(statusHari([c('a', 'masuk', '07:10', { telat: true }), c('b', 'pulang', '14:00')], false)).toEqual({ status: 'Terlambat', masuk: '07:10', pulang: '14:00' });
    expect(statusHari([], true).status).toBe('PKL');
    expect(ringkasCatatan([c('b', 'pulang', '14:01'), c('a', 'pulang', '14:00')])).toBe('Pulang 14:00 · Pulang 14:01 (ganda)');
  });
  it('tanda waktu memakai jam server WIB', () => {
    const dibuat = '2026-12-02T23:50:00Z';
    expect(periksaWaktu(c('a', 'masuk', '06:55', { dibuat }))).toBe('');
    expect(periksaWaktu(c('a', 'masuk', '06:30', { dibuat }))).toMatch(/^Periksa jam/);
  });
  it('angka kepala, selisih daftar, dan link', () => {
    expect(kepalaHari(['s1', 's2', 's3'], [c('a', 'masuk', '07:00')], (i) => i === 's2')).toEqual({ sudah: 1, pkl: 1, wajib: 2, cek: 0 });
    expect(selisihDaftar(['a', 'b'], ['b', 'c'])).toEqual({ baru: 1, keluar: 1 });
    const L = [{ id: 'l1', rb: 'r', sid: 's1', ts: 1, exp: 5 }, { id: 'l2', rb: 'r', sid: 's1', ts: 2 }];
    expect(linkSiswa(L, 'r', 's1', 10)?.id).toBe('l2');
    expect(barisLink(L, 'r', () => 'Ani', () => 't', 10).map((x) => [x.id, x.mati])).toEqual([['l2', false], ['l1', true]]);
  });
  it('catatan ganda dan gabung data server', () => {
    const G = kelompokGanda([c('b', 'pulang', '14:01'), c('a', 'pulang', '14:00'), c('m', 'masuk', '07:00')], () => true, {}, (s) => s);
    expect(G.map((g) => [g.keep, g.hapus.map((x) => x.id)])).toEqual([['a', ['b']]]);
    const lokal = [c('hapus', 'masuk', '1', { r: 1 }), c('antre', 'pulang', '2')];
    expect(gabungHari(lokal, [c('srv', 'masuk', '3', { r: 1 })], '2026-12-03').map((x) => x.id)).toEqual(['antre', 'srv']);
  });
});
